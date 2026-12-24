import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";

/** Uses allowed per user per hour. */
const HOURLY_LIMITS = {
  chat: 60,
  review: 30,
  insight: 30,
  "create-room": 20,
  "join-room": 60,
  "save-progress": 120,
};

export type LimitedAction = keyof typeof HOURLY_LIMITS;

/**
 * Count one use and report whether the user is over the hourly limit. Kept in
 * Postgres so it holds across serverless instances and parallel requests.
 */
export async function isOverLimit(
  userId: string,
  action: LimitedAction
): Promise<boolean> {
  try {
    const expired = sql`${aiUsage.windowStart} < now() - interval '1 hour'`;
    const [row] = await db
      .insert(aiUsage)
      .values({ userId, endpoint: action })
      .onConflictDoUpdate({
        target: [aiUsage.userId, aiUsage.endpoint],
        set: {
          count: sql`case when ${expired} then 1 else ${aiUsage.count} + 1 end`,
          windowStart: sql`case when ${expired} then now() else ${aiUsage.windowStart} end`,
        },
      })
      .returning({ count: aiUsage.count });
    return row !== undefined && row.count > HOURLY_LIMITS[action];
  } catch (error) {
    // Don't take the feature down if the counter is unavailable (for example
    // before the ai_usage migration has been applied).
    console.error("[Rate limit] check failed, allowing request:", error);
    return false;
  }
}
