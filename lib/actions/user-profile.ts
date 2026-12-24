import "server-only";

import { activeStreak } from "@/lib/streak";
import { db } from "@/lib/db";
import {
  users,
  userStreaks,
  userMemories,
  progress,
  userActivity,
} from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/get-user";
import { getAllBattlesMeta } from "@/lib/content/registry";
import { eq, and, sql, desc, gte, inArray } from "drizzle-orm";

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface UserProfileData {
  user: {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    joinedDate: Date;
  };
  streaks: {
    current: number;
    max: number;
    lastCompleted: string | null;
  };
  insights: Array<{
    id: string;
    topic: string | null;
    insight: string;
    category: "strength" | "weakness" | "pattern" | null;
    createdAt: Date | null;
  }>;
  activity: Array<{
    date: string; // YYYY-MM-DD
    battleCount: number;
  }>;
  stats: {
    totalBattles: number;
    completedBattles: number;
    completionRate: number; // percentage
  };
}

// ============================================
// MAIN PROFILE DATA FETCHER
// ============================================

/**
 * Fetch complete user profile data including streaks, insights, and activity
 */
export async function getUserProfile(): Promise<UserProfileData | null> {
  const authUser = await getCurrentUser();

  if (!authUser) {
    return null;
  }

  try {
    // Fetch all data in parallel for performance
    const [userRecord, streakData, insightsData, activityData, statsData] =
      await Promise.all([
        // 1. User basic info
        db.query.users.findFirst({
          where: eq(users.id, authUser.id),
        }),

        // 2. Streak data
        db.query.userStreaks.findFirst({
          where: eq(userStreaks.userId, authUser.id),
        }),

        // 3. Recent AI insights (limit 10, most recent first)
        db.query.userMemories.findMany({
          where: eq(userMemories.userId, authUser.id),
          orderBy: [desc(userMemories.createdAt)],
          limit: 10,
        }),

        // 4. Activity data for last 365 days
        getActivityData(authUser.id),

        // 5. Battle statistics
        getBattleStats(authUser.id),
      ]);

    // Handle case where user record doesn't exist yet
    if (!userRecord) {
      return null;
    }

    return {
      user: {
        id: userRecord.id,
        email: userRecord.email,
        name: userRecord.name,
        avatarUrl: userRecord.avatarUrl,
        joinedDate: userRecord.createdAt || new Date(),
      },
      streaks: {
        current: activeStreak(
          streakData?.currentStreak,
          streakData?.lastCompletedDate
        ),
        max: streakData?.maxStreak || 0,
        lastCompleted: streakData?.lastCompletedDate || null,
      },
      insights: insightsData.map((insight) => ({
        id: insight.id,
        topic: insight.topic,
        insight: insight.insight,
        category: insight.category,
        createdAt: insight.createdAt,
      })),
      activity: activityData,
      stats: statsData,
    };
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get activity data for the last 365 days
 * Returns array of dates with battle counts (deduplicated per day per challenge)
 * Counts only one activity point per challenge per day, even if completed multiple times
 */
async function getActivityData(
  userId: string
): Promise<Array<{ date: string; battleCount: number }>> {
  try {
    // Calculate date 365 days ago
    const oneYearAgo = new Date();
    oneYearAgo.setDate(oneYearAgo.getDate() - 365);

    // Query user_activity for all completions in last 365 days
    // Group by date AND challengeId to count unique battles per day
    // Then count distinct challenges per date
    const results = await db
      .select({
        date: sql<string>`DATE(${userActivity.completedAt})`,
        battleCount: sql<number>`COUNT(DISTINCT ${userActivity.challengeId})`,
      })
      .from(userActivity)
      .where(
        and(
          eq(userActivity.userId, userId),
          gte(userActivity.completedAt, oneYearAgo)
        )
      )
      .groupBy(sql`DATE(${userActivity.completedAt})`)
      .orderBy(sql`DATE(${userActivity.completedAt})`);

    return results.map((r) => ({
      date: r.date,
      battleCount: Number(r.battleCount),
    }));
  } catch (error) {
    console.error("Error fetching activity data:", error);
    return [];
  }
}

/**
 * Get battle statistics (total challenges vs completed)
 */
async function getBattleStats(userId: string): Promise<{
  totalBattles: number;
  completedBattles: number;
  completionRate: number;
}> {
  try {
    const trackBattleIds = getAllBattlesMeta().map((b) => b.id);

    // Count completed battles
    const completedResult = await db
      .select({
        count: sql<number>`COUNT(DISTINCT ${progress.challengeId})`,
      })
      .from(progress)
      .where(
        and(
          eq(progress.userId, userId),
          eq(progress.status, "completed"),
          // Daily battles aren't part of the total below
          inArray(progress.challengeId, trackBattleIds)
        )
      );

    const completedBattles = Number(completedResult[0]?.count ?? 0);

    // Total available battles comes from the content registry, not the count of
    // completed ones (which made completionRate always 100%).
    const totalBattles = trackBattleIds.length;

    const completionRate =
      totalBattles > 0
        ? Math.round((completedBattles / totalBattles) * 100)
        : 0;

    return {
      totalBattles,
      completedBattles,
      completionRate,
    };
  } catch (error) {
    console.error("Error fetching battle stats:", error);
    return {
      totalBattles: 0,
      completedBattles: 0,
      completionRate: 0,
    };
  }
}
