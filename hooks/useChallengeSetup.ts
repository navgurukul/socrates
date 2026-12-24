"use client";

import { useCallback, useEffect, useRef } from "react";
import { WebContainer, WebContainerProcess } from "@webcontainer/api";
import { Terminal } from "xterm";
import { Challenge, hasDevServer } from "@/lib/content/types";
import { createLogger } from "@/lib/logger";
import { CONTAINER } from "@/lib/config/constants";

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

/** Records which dependencies the current node_modules was installed for. */
const DEPS_MARKER = "node_modules/.socrates-deps";

function dependencyFingerprint(packageJson: string): string {
  try {
    const { dependencies = {}, devDependencies = {} } = JSON.parse(packageJson);
    return JSON.stringify(
      Object.entries({ ...dependencies, ...devDependencies }).sort(([a], [b]) =>
        a.localeCompare(b)
      )
    );
  } catch {
    return packageJson;
  }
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
  // In-flight npm install process, so it can be killed on unmount.
  const installProcessRef = useRef<WebContainerProcess | null>(null);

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

      // 1. Clean up old challenge files before mounting new ones
      log("\x1b[33m[System] Mounting file system...\x1b[0m");
      await cleanupChallenge();

      // 2. Mount new challenge files
      const flatFiles: Record<string, { file: { contents: string } }> = {};
      Object.entries(challenge.files).forEach(([name, data]) => {
        flatFiles[name] = { file: { contents: data.file.contents } };
      });
      const mountTree = buildMountTree(flatFiles);
      await instance.mount(mountTree);

      // 3. Reuse node_modules only if it was installed for these exact deps.
      //    Battles don't all declare the same packages.
      const packageJson = challenge.files["package.json"]?.file?.contents || "";
      const wantedDeps = dependencyFingerprint(packageJson);
      let installedDeps: string | null = null;
      try {
        installedDeps = await instance.fs.readFile(DEPS_MARKER, "utf-8");
      } catch {
        // Nothing installed yet
      }
      const needsInstall = installedDeps !== wantedDeps;

      if (needsInstall) {
        log("\x1b[33m[System] Installing dependencies...\x1b[0m");

        const installProcess = await instance.spawn(
          "npm",
          CONTAINER.NPM_INSTALL_FLAGS as unknown as string[]
        );
        installProcessRef.current = installProcess;

        installProcess.output.pipeTo(
          new WritableStream({
            write(d) {
              try {
                terminal.write(d);
              } catch {
                // terminal may have been disposed on unmount — ignore
              }
            },
          })
        );
        const exitCode = await installProcess.exit;
        installProcessRef.current = null;

        if (exitCode !== 0) {
          log("\r\n\x1b[31m[System] Dependency installation failed.\x1b[0m");
          return false;
        }
        await instance.fs.writeFile(DEPS_MARKER, wantedDeps);
      } else {
        log("\x1b[32m[System] Environment cached. Skipping install.\x1b[0m");
      }

      log("\r\n\x1b[32m[System] Ready to code.\x1b[0m");

      // Return true if dev server should be started, and cache it
      shouldStartServerRef.current = hasDevServer(challenge.files);
      return shouldStartServerRef.current;
    },
    [instance, terminal, log, cleanupChallenge]
  );

  // Setups run one at a time: switching battles mid-install must not start a
  // second install in the same node_modules.
  const setupChallenge = useCallback(
    (challenge: Challenge): Promise<boolean> => {
      const next = setupQueueRef.current.then(() => runSetup(challenge));
      setupQueueRef.current = next.catch(() => false);
      return next;
    },
    [runSetup]
  );

  // Kill an in-flight install on unmount so it doesn't keep running detached.
  useEffect(() => {
    return () => {
      try {
        installProcessRef.current?.kill();
      } catch {
        // already exited
      }
      installProcessRef.current = null;
    };
  }, []);

  return {
    setupChallenge,
    cleanupChallenge,
  };
}
