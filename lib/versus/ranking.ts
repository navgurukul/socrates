import { isTeamMode, type VersusMode } from "./modes";

export interface RankablePlayer {
  userId: string;
  team: number;
  /** Challenge id → milliseconds from match start to the solve (server clock). */
  solveTimes: Record<string, number>;
}

export interface Ranked {
  rank: number;
  /** Score of the side the player competes for (their team, or themselves). */
  solved: number;
  totalTimeMs: number;
}

/**
 * Rank players by their side's score: most challenges solved, then the earlier
 * finish. A team is credited once per challenge, at its fastest member's time.
 * Sides with equal scores share a rank.
 */
export function rankPlayers<T extends RankablePlayer>(
  mode: VersusMode,
  players: T[]
): (T & Ranked)[] {
  const sideOf = (p: T) => (isTeamMode(mode) ? `team-${p.team}` : p.userId);

  const best = new Map<string, Record<string, number>>();
  for (const player of players) {
    const times = best.get(sideOf(player)) ?? {};
    for (const [id, ms] of Object.entries(player.solveTimes)) {
      times[id] = Math.min(times[id] ?? Infinity, ms);
    }
    best.set(sideOf(player), times);
  }

  const scores = new Map(
    [...best].map(([side, times]) => {
      const all = Object.values(times);
      return [
        side,
        { solved: all.length, totalTimeMs: all.length ? Math.max(...all) : 0 },
      ];
    })
  );

  return players
    .map((player) => {
      const mine = scores.get(sideOf(player))!;
      const ahead = [...scores.values()].filter(
        (s) =>
          s.solved > mine.solved ||
          (s.solved === mine.solved && s.totalTimeMs < mine.totalTimeMs)
      ).length;
      return { ...player, ...mine, rank: ahead + 1 };
    })
    .sort((a, b) => a.rank - b.rank || a.team - b.team);
}
