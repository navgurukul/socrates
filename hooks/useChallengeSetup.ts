"use client";

import { useCallback, useRef } from "react";
import { WebContainer } from "@webcontainer/api";
import { Terminal } from "xterm";
import { Challenge, hasDevServer } from "@/lib/content/types";
import { createLogger } from "@/lib/logger";
import { ensurePackages, packagesIn } from "@/lib/engine/packages";

const logger = createLogger("System");

type FileSystemTree = {
  [name: string]:
    | { file: { contents: string } }
    | { directory: FileSystemTree };
};

/**
 * Converts flat file paths to nested WebContainer directory structure
 * e.g., { "src/index.js": {...} } -> { src: { directory: { "index.js": {...} } } }
 */
function buildMountTree(
  files: Record<string, { file: { contents: string } }>
): FileSystemTree {
  const tree: FileSystemTree = {};

  for (const [path, fileData] of Object.entries(files)) {
    const parts = path.split("/");
    let current = tree;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;

      if (isFile) {
        current[part] = { file: { contents: fileData.file.contents } };
      } else {
        if (!current[part]) {
          current[part] = { directory: {} };
        }
        current = (current[part] as { directory: FileSystemTree }).directory;
      }
    }
  }

  return tree;
}

/**
 * Hook for managing challenge setup and file system preparation
 * Responsibilities:
 * - Challenge file mounting and cleanup
 * - Dependency installation
 * - Environment preparation
 */
export function useChallengeSetup(
  instance: WebContainer | null,
  terminal: Terminal | null
) {
  // Track current challenge ID to prevent redundant setup in Strict Mode
  const currentChallengeRef = useRef<string | null>(null);
  const shouldStartServerRef = useRef<boolean>(false);

  const setupQueueRef = useRef<Promise<unknown>>(Promise.resolve());

  const log = useCallback(
    (message: string) => terminal?.writeln(message),
    [terminal]
  );

  const cleanupChallenge = useCallback(async () => {
    if (!instance) return;

    try {
      // Remove src/ directory to clear old challenge files
      await instance.fs.rm("src", { recursive: true, force: true });
      logger.debug("Challenge files cleaned up");
    } catch (error) {
      // Expected: directory may not exist
      logger.debug("No existing src directory to remove", { error });
    }
  }, [instance]);

  const runSetup = useCallback(
    async (challenge: Challenge): Promise<boolean> => {
      if (!instance || !terminal) {
        logger.error("Cannot setup challenge: instance or terminal not available");
        return false;
      }

      // Idempotency guard: Skip if same challenge already set up
      if (currentChallengeRef.current === challenge.id) {
        logger.debug("Challenge already set up, skipping redundant setup");
        return shouldStartServerRef.current;
      }

      // Update current challenge ID
      currentChallengeRef.current = challenge.id;

      // Clear terminal for fresh start
      terminal.clear();

      // 1. Install packages. This writes its own package.json, so it has to
      //    happen before the battle's files are mounted.
      log(
        "\x1b[33m[System] Preparing packages. The first time can take a minute or two...\x1b[0m"
      );
      try {
        await ensurePackages(
          instance,
          packagesIn(challenge.files["package.json"].file.contents),
          (data) => {
            try {
              terminal.write(data);
            } catch {
              // terminal may have been disposed on unmount
            }
          }
        );
      } catch (error) {
        currentChallengeRef.current = null;
        log(
          "\r\n\x1b[31m[System] Couldn't install packages. Check your connection and reload the page.\x1b[0m"
        );
        throw error;
      }

      // 2. Replace the previous battle's files with this one's
      log("\x1b[33m[System] Mounting files...\x1b[0m");
      await cleanupChallenge();
      const flatFiles: Record<string, { file: { contents: string } }> = {};
      Object.entries(challenge.files).forEach(([name, data]) => {
        flatFiles[name] = { file: { contents: data.file.contents } };
      });
      await instance.mount(buildMountTree(flatFiles));

      log("\r\n\x1b[32m[System] Ready to code.\x1b[0m");

      // Return true if dev server should be started, and cache it
      shouldStartServerRef.current = hasDevServer(challenge.files);
      return shouldStartServerRef.current;
    },
    [instance, terminal, log, cleanupChallenge]
  );

  // Setups run one at a time, so switching battles quickly can't mix files.
  const setupChallenge = useCallback(
    (challenge: Challenge): Promise<boolean> => {
      const next = setupQueueRef.current.then(() => runSetup(challenge));
      setupQueueRef.current = next.catch(() => false);
      return next;
    },
    [runSetup]
  );

  return {
    setupChallenge,
    cleanupChallenge,
  };
}
