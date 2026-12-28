"use client";

import { useEffect, useState } from "react";
import { getWebContainerInstance } from "@/lib/engine/instance";
import { ensurePackages } from "@/lib/engine/packages";

export type EditorPreparation = "preparing" | "ready" | "failed";

/** A stuck install must not lock players out of the match. */
const GIVE_UP_AFTER_MS = 3 * 60 * 1000;

/** Boots the sandbox and installs packages ahead of the first battle. */
export function usePrepareEditor(): EditorPreparation {
  const [state, setState] = useState<EditorPreparation>("preparing");

  useEffect(() => {
    let cancelled = false;
    const giveUp = setTimeout(
      () => setState((s) => (s === "preparing" ? "failed" : s)),
      GIVE_UP_AFTER_MS
    );
    getWebContainerInstance()
      .then((container) => ensurePackages(container))
      .then(
        () => !cancelled && setState("ready"),
        (error) => {
          console.error("[Versus] could not prepare the editor:", error);
          if (!cancelled) setState("failed");
        }
      );
    return () => {
      cancelled = true;
      clearTimeout(giveUp);
    };
  }, []);

  return state;
}
