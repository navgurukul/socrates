/** getTimezoneOffset() ranges from -840 (UTC+14) to 720 (UTC-12). */
const MIN_TZ_OFFSET = -840;
const MAX_TZ_OFFSET = 720;

/**
 * Normalise a client-supplied timezone offset. Anything that isn't a real
 * offset is rejected, so it can't be used to complete arbitrary dates.
 */
export function sanitizeTimezoneOffset(offset: unknown): number | undefined {
  if (typeof offset !== "number" || !Number.isFinite(offset)) return undefined;
  if (offset < MIN_TZ_OFFSET || offset > MAX_TZ_OFFSET) return undefined;
  return offset;
}

/**
 * Oldest "last completed" date (YYYY-MM-DD) for which a streak can still be
 * alive. Dates are stored in the user's own timezone, so allow two UTC days:
 * somewhere it is still "yesterday".
 */
export function streakCutoffDate(now: Date = new Date()): string {
  const cutoff = new Date(now);
  cutoff.setUTCDate(cutoff.getUTCDate() - 2);
  return cutoff.toISOString().split("T")[0];
}

/** The stored streak is only updated on completion, so expire it on read. */
export function activeStreak(
  currentStreak: number | null | undefined,
  lastCompletedDate: string | null | undefined
): number {
  if (!lastCompletedDate || lastCompletedDate < streakCutoffDate()) return 0;
  return currentStreak ?? 0;
}
