import "server-only";

import { db } from "@/lib/db";
import { users, userStreaks, userVersusStats, progress } from "@/lib/db/schema";
import { desc, eq, gte, countDistinct } from "drizzle-orm";
import { streakCutoffDate } from "@/lib/streak";

export type LeaderboardEntry = {
  userId: string;
  username: string;
  avatarUrl: string | null;
  value: number;
  rank: number;
};

/**
 * Fetch Streak Leaderboard
 * Returns top users by current streak count
 */
export async function getStreakLeaderboard(
  limit = 50
): Promise<LeaderboardEntry[]> {
  const results = await db
    .select({
      userId: users.id,
      username: users.name,
      avatarUrl: users.avatarUrl,
      value: userStreaks.currentStreak,
    })
    .from(userStreaks)
    .innerJoin(users, eq(userStreaks.userId, users.id))
    // Streaks are only written on completion, so hide ones that have lapsed.
    .where(gte(userStreaks.lastCompletedDate, streakCutoffDate()))
    .orderBy(desc(userStreaks.currentStreak))
    .limit(limit);

  // Add rank based on position and handle null values
  return results.map((entry, index) => ({
    userId: entry.userId,
    username: entry.username || "Anonymous Hacker",
    avatarUrl: entry.avatarUrl,
    value: Number(entry.value ?? 0),
    rank: index + 1,
  }));
}

/**
 * Fetch "Most Solved" Leaderboard
 * Returns top users by number of completed challenges
 */
export async function getSolvedLeaderboard(
  limit = 50
): Promise<LeaderboardEntry[]> {
  const results = await db
    .select({
      userId: users.id,
      username: users.name,
      avatarUrl: users.avatarUrl,
      value: countDistinct(progress.challengeId).as("solvedCount"),
    })
    .from(progress)
    .innerJoin(users, eq(progress.userId, users.id))
    .where(eq(progress.status, "completed"))
    .groupBy(users.id)
    .orderBy(desc(countDistinct(progress.challengeId)))
    .limit(limit);

  // Add rank and ensure value is a number
  return results.map((entry, index) => ({
    userId: entry.userId,
    username: entry.username || "Anonymous Hacker",
    avatarUrl: entry.avatarUrl,
    value: Number(entry.value),
    rank: index + 1,
  }));
}

/** Fetch the versus leaderboard, by matches won or battles solved */
export async function getVersusLeaderboard(
  sortBy: "wins" | "challenges" = "wins",
  limit = 50
): Promise<LeaderboardEntry[]> {
  try {
    const orderColumn =
      sortBy === "wins"
        ? userVersusStats.totalWins
        : userVersusStats.totalChallengesSolved;

    const results = await db
      .select({
        userId: users.id,
        username: users.name,
        avatarUrl: users.avatarUrl,
        value: orderColumn,
      })
      .from(userVersusStats)
      .innerJoin(users, eq(userVersusStats.userId, users.id))
      .orderBy(desc(orderColumn))
      .limit(limit);

    return results.map((entry, index) => ({
      userId: entry.userId,
      username: entry.username || "Anonymous Hacker",
      avatarUrl: entry.avatarUrl,
      value: Number(entry.value ?? 0),
      rank: index + 1,
    }));
  } catch (error) {
    console.error("[Versus] leaderboard failed:", error);
    return [];
  }
}
