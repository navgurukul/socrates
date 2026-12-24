import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiUsage } from "@/lib/db/schema";

export type AiEndpoint = "chat" | "review" | "insight";

/** Requests allowed per user, per endpoint, per hour. */
const HOURLY_LIMITS: Record<AiEndpoint, number> = {
  chat: 60,
  review: 30,
  insight: 30,
};

/** Upper bound on a request body, so one call can't burn a huge token count. */
const MAX_BODY_CHARS = 200_000;

/**
 * Read a JSON body with a size cap. Returns an error Response when it is too
 * large or malformed.
 */
export async function readAiBody(
  req: Request
): Promise<{ body: Record<string, unknown> } | { response: Response }> {
  const tooLarge = () =>
    Response.json({ error: "Request too large" }, { status: 413 });

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_CHARS * 4) {
    return { response: tooLarge() };
  }
  const text = await req.text();
  if (text.length > MAX_BODY_CHARS) return { response: tooLarge() };

  try {
    const body: unknown = JSON.parse(text);
    if (typeof body === "object" && body !== null && !Array.isArray(body)) {
      return { body: body as Record<string, unknown> };
    }
  } catch {
    // fall through to the 400 below
  }
  return {
    response: Response.json({ error: "Invalid request body" }, { status: 400 }),
  };
}

/**
 * Count this request against the user's hourly quota. Stored in Postgres so the
 * limit holds across serverless instances. Returns a 429 Response when over.
 */
export async function enforceAiRateLimit(
  userId: string,
  endpoint: AiEndpoint
): Promise<Response | null> {
  try {
    const expired = sql`${aiUsage.windowStart} < now() - interval '1 hour'`;
    const [row] = await db
      .insert(aiUsage)
      .values({ userId, endpoint })
      .onConflictDoUpdate({
        target: [aiUsage.userId, aiUsage.endpoint],
        set: {
          count: sql`case when ${expired} then 1 else ${aiUsage.count} + 1 end`,
          windowStart: sql`case when ${expired} then now() else ${aiUsage.windowStart} end`,
        },
      })
      .returning({ count: aiUsage.count });

    if (row && row.count > HOURLY_LIMITS[endpoint]) {
      return Response.json(
        { error: "You've hit the hourly AI limit. Please try again later." },
        { status: 429 }
      );
    }
  } catch (error) {
    // Don't take the tutor down if the counter is unavailable (for example
    // before the ai_usage migration has been applied).
    console.error("[AI rate limit] check failed, allowing request:", error);
  }
  return null;
}
