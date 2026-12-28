/**
 * Match formats. `teams` lists the size of each team; everyone in the room gets
 * the same challenges. In "open" every player competes alone.
 */
export const VERSUS_MODES = {
  "1v1": {
    label: "1 vs 1",
    description: "Two players, same challenge",
    teams: [1, 1],
  },
  "1v4": {
    label: "1 vs 4",
    description: "One player against a team of up to four",
    teams: [1, 4],
  },
  "4v4": {
    label: "4 vs 4",
    description: "Two teams of up to four",
    teams: [4, 4],
  },
  open: {
    label: "Open battle",
    description: "Everyone for themselves, up to 20 players",
    teams: [20],
  },
} as const satisfies Record<
  string,
  { label: string; description: string; teams: readonly number[] }
>;

export type VersusMode = keyof typeof VERSUS_MODES;

export const TIME_LIMITS = [300, 600, 900, 1800] as const;
export const BATTLE_COUNTS = [1, 3, 5] as const;

export function isVersusMode(value: unknown): value is VersusMode {
  return typeof value === "string" && Object.hasOwn(VERSUS_MODES, value);
}

export function isTeamMode(mode: VersusMode): boolean {
  return VERSUS_MODES[mode].teams.length > 1;
}

export function roomCapacity(mode: VersusMode): number {
  return VERSUS_MODES[mode].teams.reduce((sum, size) => sum + size, 0);
}

export function teamName(team: number): string {
  return `Team ${String.fromCharCode(65 + team)}`;
}

/** First team with a free seat, or null when the room is full. */
export function findOpenTeam(
  mode: VersusMode,
  occupiedTeams: number[]
): number | null {
  const team = VERSUS_MODES[mode].teams.findIndex(
    (size, i) => occupiedTeams.filter((t) => t === i).length < size
  );
  return team === -1 ? null : team;
}

/** Why the match can't start yet, or null when it can. */
export function startBlocker(
  mode: VersusMode,
  players: { team: number; ready: boolean }[]
): string | null {
  if (isTeamMode(mode)) {
    const empty = VERSUS_MODES[mode].teams.findIndex(
      (_, i) => !players.some((p) => p.team === i)
    );
    if (empty !== -1) return `${teamName(empty)} needs a player`;
  } else if (players.length < 2) {
    return "Need at least 2 players";
  }
  if (players.some((p) => !p.ready)) return "Waiting for players to ready up";
  return null;
}
