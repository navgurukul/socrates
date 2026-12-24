import type { FileNode } from "@/lib/content/types";

/**
 * Unfinished work, kept in this browser so a refresh doesn't lose it. Only
 * edited files are stored. Each one remembers the starting code it was based
 * on, so a draft is dropped if the battle itself has since changed.
 */
type Draft = Record<string, { base: string; code: string }>;

const keyFor = (battleId: string) => `battle-draft:${battleId}`;

export function startingCode(
  files: Record<string, FileNode>
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(files).map(([path, node]) => [path, node.file.contents])
  );
}

/** Files the learner may not change: tests and configuration. */
export function lockedCode(
  files: Record<string, FileNode>
): Record<string, string> {
  return startingCode(
    Object.fromEntries(Object.entries(files).filter(([, f]) => f.readOnly))
  );
}

/** The file to open first: the one that needs fixing. */
export function firstEditableFile(files: Record<string, FileNode>): string {
  const paths = Object.keys(files);
  return (
    paths.find((path) => !files[path].readOnly && !files[path].hidden) ??
    paths[0]
  );
}

export function loadDraft(
  battleId: string,
  files: Record<string, FileNode>
): Record<string, string> {
  try {
    const draft: Draft = JSON.parse(
      localStorage.getItem(keyFor(battleId)) ?? "{}"
    );
    return Object.fromEntries(
      Object.entries(draft)
        .filter(
          ([path, { base }]) =>
            !files[path]?.readOnly && (files[path]?.file.contents ?? "") === base
        )
        .map(([path, { code }]) => [path, code])
    );
  } catch {
    return {}; // Storage blocked or draft unreadable
  }
}

export function saveDraft(
  battleId: string,
  files: Record<string, FileNode>,
  contents: Record<string, string>
): void {
  const draft: Draft = {};
  for (const [path, code] of Object.entries(contents)) {
    const base = files[path]?.file.contents ?? "";
    if (code !== base) draft[path] = { base, code };
  }
  if (Object.keys(draft).length === 0) return clearDraft(battleId);
  try {
    localStorage.setItem(keyFor(battleId), JSON.stringify(draft));
  } catch {
    // Storage full or blocked: carry on without a draft
  }
}

export function clearDraft(battleId: string): void {
  try {
    localStorage.removeItem(keyFor(battleId));
  } catch {
    // Storage blocked
  }
}
