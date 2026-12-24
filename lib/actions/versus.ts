"use server";

import { randomInt } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth/get-user";
import { getCategory, getCategoryBattleIds } from "@/lib/content/categories";
import { db } from "@/lib/db";
import {
  users,
  userVersusStats,
  versusParticipants,
  versusResults,
  versusRooms,
} from "@/lib/db/schema";
import {
  BATTLE_COUNTS,
  TIME_LIMITS,
  VERSUS_MODES,
  findOpenTeam,
  isVersusMode,
  startBlocker,
  type VersusMode,
} from "@/lib/versus/modes";
import { rankPlayers } from "@/lib/versus/ranking";

// ============================================
// TYPES
// ============================================

export interface VersusPlayer {
  userId: string;
  username: string;
  avatarUrl: string | null;
  team: number;
  status: "joined" | "ready" | "playing" | "finished";
  /** Challenges this player solved themselves */
  ownSolved: number;
  /** Rank and score of the player's side (team, or the player alone) */
  rank: number;
  solved: number;
  totalTimeMs: number;
}

/** Everything the room UI needs. Always computed on the server. */
export interface VersusRoomState {
  roomId: string;
  joinCode: string;
  mode: VersusMode;
  category: string | null;
  battleCount: number;
  timeLimit: number;
  status: "waiting" | "in_progress" | "finished";
  hostUserId: string;
  challengePool: string[];
  /** Milliseconds left on the server's clock; null unless in progress */
  remainingMs: number | null;
  players: VersusPlayer[];
  me: { userId: string; status: VersusPlayer["status"]; solvedIds: string[] };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Room = typeof versusRooms.$inferSelect;
type ActionResult = { success: true } | { error: string };

/** Allowance for a solve that was in flight when the timer ran out. */
const SUBMIT_GRACE_MS = 3000;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// ============================================
// HELPERS
// ============================================

function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No I, O, 0, 1
  return Array.from({ length: 6 }, () => chars[randomInt(chars.length)]).join(
    ""
  );
}

function pickRandom<T>(items: T[], count: number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function elapsedMs(room: Room): number {
  return room.startedAt ? Date.now() - room.startedAt.getTime() : 0;
}

/**
 * Run a room change as the current user, with the room row locked so changes to
 * one room never interleave. Returning a string reports it as the error.
 */
async function changeRoom(
  roomId: string,
  label: string,
  change: (
    tx: Tx,
    room: Room,
    me: typeof versusParticipants.$inferSelect
  ) => Promise<string | void>
): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };
  if (!UUID.test(roomId)) return { error: "Room not found" };

  try {
    const error = await db.transaction(async (tx) => {
      const [room] = await tx
        .select()
        .from(versusRooms)
        .where(eq(versusRooms.id, roomId))
        .for("update");
      if (!room) return "Room not found";

      const me = await tx.query.versusParticipants.findFirst({
        where: and(
          eq(versusParticipants.roomId, roomId),
          eq(versusParticipants.userId, user.id)
        ),
      });
      if (!me) return "You are not in this room";

      return change(tx, room, me);
    });
    return error ? { error } : { success: true };
  } catch (error) {
    console.error(`[Versus] ${label} failed:`, error);
    return { error: `Failed to ${label}` };
  }
}

async function updateMe(
  tx: Tx,
  me: typeof versusParticipants.$inferSelect,
  values: Partial<typeof versusParticipants.$inferInsert>
) {
  await tx
    .update(versusParticipants)
    .set(values)
    .where(
      and(
        eq(versusParticipants.roomId, me.roomId),
        eq(versusParticipants.userId, me.userId)
      )
    );
}

/**
 * Record results once time is up or nobody is still playing. The caller must
 * hold the room lock, which makes this run at most once per room.
 */
async function finalizeIfOver(tx: Tx, room: Room): Promise<void> {
  if (room.status !== "in_progress") return;

  const participants = await tx.query.versusParticipants.findMany({
    where: eq(versusParticipants.roomId, room.id),
  });
  const timeUp = elapsedMs(room) >= room.timeLimit * 1000 + SUBMIT_GRACE_MS;
  if (!timeUp && participants.some((p) => p.status === "playing")) return;

  for (const player of rankPlayers(room.mode, participants)) {
    const ownSolved = Object.keys(player.solveTimes).length;
    // Nobody wins a match in which nothing was solved
    const won = player.rank === 1 && player.solved > 0 ? 1 : 0;

    await tx.insert(versusResults).values({
      roomId: room.id,
      userId: player.userId,
      rank: player.rank,
      challengesSolved: player.solved,
      totalTimeMs: player.totalTimeMs,
    });
    await tx
      .insert(userVersusStats)
      .values({
        userId: player.userId,
        totalWins: won,
        totalMatches: 1,
        totalChallengesSolved: ownSolved,
      })
      .onConflictDoUpdate({
        target: userVersusStats.userId,
        set: {
          totalWins: sql`${userVersusStats.totalWins} + ${won}`,
          totalMatches: sql`${userVersusStats.totalMatches} + 1`,
          totalChallengesSolved: sql`${userVersusStats.totalChallengesSolved} + ${ownSolved}`,
          updatedAt: new Date(),
        },
      });
  }

  await tx
    .update(versusRooms)
    .set({ status: "finished", finishedAt: new Date() })
    .where(eq(versusRooms.id, room.id));
  await tx
    .update(versusParticipants)
    .set({ status: "finished" })
    .where(eq(versusParticipants.roomId, room.id));
}

// ============================================
// ROOM MANAGEMENT
// ============================================

export async function createRoom(options: {
  mode: string;
  category: string | null;
  battleCount: number;
  timeLimit: number;
}): Promise<{ roomId: string } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  const { mode, category, battleCount, timeLimit } = options;
  if (
    !isVersusMode(mode) ||
    (category !== null && !getCategory(category)) ||
    !BATTLE_COUNTS.some((n) => n === battleCount) ||
    !TIME_LIMITS.some((n) => n === timeLimit)
  ) {
    return { error: "Invalid match settings" };
  }

  try {
    for (let attempt = 0; attempt < 10; attempt++) {
      const roomId = await db.transaction(async (tx) => {
        const [room] = await tx
          .insert(versusRooms)
          .values({
            hostUserId: user.id,
            joinCode: generateJoinCode(),
            mode,
            category,
            battleCount,
            timeLimit,
          })
          .onConflictDoNothing({ target: versusRooms.joinCode })
          .returning();
        if (!room) return null; // Join code already taken

        await tx
          .insert(versusParticipants)
          .values({ roomId: room.id, userId: user.id, team: 0 });
        return room.id;
      });
      if (roomId) return { roomId };
    }
    return { error: "Failed to generate unique join code" };
  } catch (error) {
    console.error("[Versus] create room failed:", error);
    return { error: "Failed to create room" };
  }
}

export async function joinRoom(
  joinCode: string
): Promise<{ roomId: string } | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };

  try {
    return await db.transaction(async (tx) => {
      const [room] = await tx
        .select()
        .from(versusRooms)
        .where(eq(versusRooms.joinCode, String(joinCode).trim().toUpperCase()))
        .for("update");
      if (!room) return { error: "Room not found" };

      const participants = await tx.query.versusParticipants.findMany({
        where: eq(versusParticipants.roomId, room.id),
      });
      // Coming back to a room you're already in is always fine
      if (participants.some((p) => p.userId === user.id)) {
        return { roomId: room.id };
      }
      if (room.status !== "waiting") {
        return { error: "Room is no longer accepting players" };
      }

      const team = findOpenTeam(
        room.mode,
        participants.map((p) => p.team)
      );
      if (team === null) return { error: "Room is full" };

      await tx
        .insert(versusParticipants)
        .values({ roomId: room.id, userId: user.id, team });
      return { roomId: room.id };
    });
  } catch (error) {
    console.error("[Versus] join room failed:", error);
    return { error: "Failed to join room" };
  }
}

/**
 * Current state of a room, for its participants only. Closes the match first if
 * its time has run out, so results never depend on a client reporting the end.
 */
export async function getRoomState(
  roomId: string
): Promise<VersusRoomState | { error: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Unauthorized" };
  if (!UUID.test(roomId)) return { error: "Room not found" };

  try {
    const findRoom = () =>
      db.query.versusRooms.findFirst({ where: eq(versusRooms.id, roomId) });

    let room = await findRoom();
    if (!room) return { error: "Room not found" };

    const isParticipant = await db.query.versusParticipants.findFirst({
      where: and(
        eq(versusParticipants.roomId, roomId),
        eq(versusParticipants.userId, user.id)
      ),
    });
    if (!isParticipant) return { error: "You are not in this room" };

    if (
      room.status === "in_progress" &&
      elapsedMs(room) >= room.timeLimit * 1000 + SUBMIT_GRACE_MS
    ) {
      await changeRoom(roomId, "finish match", finalizeIfOver);
      room = await findRoom();
      if (!room) return { error: "Room not found" };
    }

    const rows = await db
      .select({
        userId: versusParticipants.userId,
        username: users.name,
        avatarUrl: users.avatarUrl,
        team: versusParticipants.team,
        status: versusParticipants.status,
        solveTimes: versusParticipants.solveTimes,
      })
      .from(versusParticipants)
      .innerJoin(users, eq(versusParticipants.userId, users.id))
      .where(eq(versusParticipants.roomId, roomId))
      .orderBy(versusParticipants.joinedAt);

    const me = rows.find((r) => r.userId === user.id);
    if (!me) return { error: "You are not in this room" };

    return {
      roomId: room.id,
      joinCode: room.joinCode,
      mode: room.mode,
      category: room.category,
      battleCount: room.battleCount,
      timeLimit: room.timeLimit,
      status: room.status,
      hostUserId: room.hostUserId,
      challengePool: room.challengePool ?? [],
      remainingMs:
        room.status === "in_progress"
          ? Math.max(0, room.timeLimit * 1000 - elapsedMs(room))
          : null,
      players: rankPlayers(room.mode, rows).map(
        ({ solveTimes, username, ...player }) => ({
          ...player,
          username: username || "Anonymous",
          ownSolved: Object.keys(solveTimes).length,
        })
      ),
      me: {
        userId: user.id,
        status: me.status,
        solvedIds: Object.keys(me.solveTimes),
      },
    };
  } catch (error) {
    console.error("[Versus] get room failed:", error);
    return { error: "Failed to load room" };
  }
}

export async function leaveRoom(roomId: string): Promise<ActionResult> {
  return changeRoom(roomId, "leave room", async (tx, room, me) => {
    if (room.status !== "waiting") return "The match has already started";

    await tx
      .delete(versusParticipants)
      .where(
        and(
          eq(versusParticipants.roomId, roomId),
          eq(versusParticipants.userId, me.userId)
        )
      );
    if (room.hostUserId !== me.userId) return;

    // Hand the room to whoever joined next, or close it if it's empty
    const next = await tx.query.versusParticipants.findFirst({
      where: eq(versusParticipants.roomId, roomId),
      orderBy: versusParticipants.joinedAt,
    });
    if (next) {
      await tx
        .update(versusRooms)
        .set({ hostUserId: next.userId })
        .where(eq(versusRooms.id, roomId));
    } else {
      await tx.delete(versusRooms).where(eq(versusRooms.id, roomId));
    }
  });
}

export async function toggleReady(roomId: string): Promise<ActionResult> {
  return changeRoom(roomId, "change ready status", async (tx, room, me) => {
    if (room.status !== "waiting") return "The match has already started";
    await updateMe(tx, me, {
      status: me.status === "ready" ? "joined" : "ready",
    });
  });
}

export async function switchTeam(
  roomId: string,
  team: number
): Promise<ActionResult> {
  return changeRoom(roomId, "switch team", async (tx, room, me) => {
    if (room.status !== "waiting") return "The match has already started";

    const size: number | undefined = VERSUS_MODES[room.mode].teams[team];
    if (size === undefined) return "No such team";

    const members = await tx.query.versusParticipants.findMany({
      where: and(
        eq(versusParticipants.roomId, roomId),
        eq(versusParticipants.team, team)
      ),
    });
    if (members.length >= size) return "That team is full";
    await updateMe(tx, me, { team, status: "joined" });
  });
}

// ============================================
// MATCH LIFECYCLE
// ============================================

/** Start the match (host only). Everyone gets the same challenges. */
export async function startMatch(roomId: string): Promise<ActionResult> {
  return changeRoom(roomId, "start match", async (tx, room, me) => {
    if (room.hostUserId !== me.userId) return "Only the host can start";
    if (room.status !== "waiting") return "The match has already started";

    const participants = await tx.query.versusParticipants.findMany({
      where: eq(versusParticipants.roomId, roomId),
    });
    const blocker = startBlocker(
      room.mode,
      participants.map((p) => ({
        team: p.team,
        ready: p.status === "ready" || p.userId === room.hostUserId,
      }))
    );
    if (blocker) return blocker;

    const challengePool = pickRandom(
      getCategoryBattleIds(room.category),
      room.battleCount
    );
    if (challengePool.length === 0) return "No battles in this category yet";

    await tx
      .update(versusRooms)
      .set({ status: "in_progress", challengePool, startedAt: new Date() })
      .where(eq(versusRooms.id, roomId));
    await tx
      .update(versusParticipants)
      .set({ status: "playing" })
      .where(eq(versusParticipants.roomId, roomId));
  });
}

/** Credit a solve. Timing comes from the server clock, never the client. */
export async function submitChallengeResult(
  roomId: string,
  challengeId: string
): Promise<ActionResult> {
  return changeRoom(roomId, "submit result", async (tx, room, me) => {
    const elapsed = elapsedMs(room);
    const limit = room.timeLimit * 1000;
    if (room.status !== "in_progress" || elapsed > limit + SUBMIT_GRACE_MS) {
      return "The match is over";
    }
    if (me.status !== "playing") return "You have already finished";
    const pool = room.challengePool ?? [];
    if (!pool.includes(challengeId)) return "Challenge not in this match";
    if (Object.hasOwn(me.solveTimes, challengeId)) return;

    await updateMe(tx, me, {
      solveTimes: { ...me.solveTimes, [challengeId]: Math.min(elapsed, limit) },
    });

    // Once a side has every challenge, all of its players are done
    const participants = await tx.query.versusParticipants.findMany({
      where: eq(versusParticipants.roomId, roomId),
    });
    const mine = rankPlayers(room.mode, participants).find(
      (p) => p.userId === me.userId
    )!;
    if (mine.solved === pool.length) {
      await tx
        .update(versusParticipants)
        .set({ status: "finished" })
        .where(
          and(
            eq(versusParticipants.roomId, roomId),
            room.mode === "open"
              ? eq(versusParticipants.userId, me.userId)
              : eq(versusParticipants.team, me.team)
          )
        );
      await finalizeIfOver(tx, room);
    }
  });
}

/** Stop playing early. The match goes on for everyone else. */
export async function submitMatch(roomId: string): Promise<ActionResult> {
  return changeRoom(roomId, "submit match", async (tx, room, me) => {
    if (room.status !== "in_progress") return "The match is over";
    await updateMe(tx, me, { status: "finished" });
    await finalizeIfOver(tx, room);
  });
}

// ============================================
// LEADERBOARD
// ============================================

export type VersusLeaderboardEntry = {
  userId: string;
  username: string;
  avatarUrl: string | null;
  value: number;
  rank: number;
};

export async function getVersusLeaderboard(
  sortBy: "wins" | "challenges" = "wins",
  limit = 50
): Promise<VersusLeaderboardEntry[]> {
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
