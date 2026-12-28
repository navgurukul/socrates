"use server";

import { db } from "@/lib/db";
import { progress, userActivity } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/get-user";
import { sql } from "drizzle-orm";
import { isCodeMap, isKnownChallenge } from "@/lib/content/known";
import { isOverLimit } from "@/lib/rate-limit";

export async function submitSuccess(
  challengeId: string,
  code: Record<string, string>,
  attempts: number
) {
  // 1. Get Current User
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  // Server actions are callable with any arguments: only real battles count.
  if (!isKnownChallenge(challengeId)) return { error: "Unknown challenge" };
  if (!isCodeMap(code)) return { error: "Invalid code" };
  if (await isOverLimit(user.id, "save-progress")) {
    return { error: "Too many submissions. Please try again later." };
  }
  const safeAttempts = Number.isInteger(attempts)
    ? Math.min(Math.max(attempts, 1), 1000)
    : 1;

  try {
    const completedAt = new Date();

    // 2. Atomic upsert — relies on the unique (user_id, challenge_id) constraint.
    // Race-safe: concurrent submissions can no longer create duplicate rows.
    await db
      .insert(progress)
      .values({
        userId: user.id,
        challengeId,
        status: "completed",
        solutionCode: code,
        attempts: safeAttempts,
        completedAt,
      })
      .onConflictDoUpdate({
        target: [progress.userId, progress.challengeId],
        set: {
          status: "completed",
          solutionCode: code,
          attempts: sql`${progress.attempts} + ${safeAttempts}`,
          completedAt,
        },
      });

    // 3. Log activity for heatmap (append-only, never updates)
    // This ensures we capture every completion, even re-completions
    await db.insert(userActivity).values({
      userId: user.id,
      challengeId,
      source: "track",
      completedAt,
    });

    return { success: true };
  } catch (error) {
    console.error("Failed to save progress:", error);
    return { error: "Database error" };
  }
}
