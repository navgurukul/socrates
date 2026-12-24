import { getAllDailyChallengesMeta } from "./dailyRegistry";
import { getAllBattlesMeta } from "./registry";

/** Ids from the client end up in prompts and the database: check them first. */
export function isKnownChallenge(id: unknown): id is string {
  return (
    getAllBattlesMeta().some((b) => b.id === id) ||
    getAllDailyChallengesMeta().some((c) => c.id === id)
  );
}

const MAX_CODE_CHARS = 200_000;

/** A map of file path to source code, of a sensible size. */
export function isCodeMap(value: unknown): value is Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  let size = 0;
  for (const [path, code] of Object.entries(value)) {
    if (typeof code !== "string") return false;
    size += path.length + code.length;
  }
  return size <= MAX_CODE_CHARS;
}
