import type { WebContainer } from "@webcontainer/api";

type Versions = Record<string, string>;

/**
 * Everything the battles use, installed together the first time. Switching
 * battles then never waits for npm, and a match can prepare in the lobby
 * before it knows which battle will be picked.
 * `pnpm verify:battles` fails if a battle needs something that isn't here.
 * After changing this list, run `pnpm lock:battles`.
 */
export const BATTLE_PACKAGES: Versions = {
  "@testing-library/jest-dom": "^6.1.4",
  "@testing-library/react": "^14.0.0",
  "@types/react": "^18.2.15",
  "@types/react-dom": "^18.2.7",
  "@vitejs/plugin-react": "^4.0.3",
  jsdom: "^22.1.0",
  "lucide-react": "^0.294.0",
  react: "^18.2.0",
  "react-dom": "^18.2.0",
  vite: "^4.4.5",
  vitest: "^0.34.1",
};

/** package.json for those packages. battle-lock.json must match it exactly. */
export function battlePackageJson(packages: Versions = BATTLE_PACKAGES) {
  return JSON.stringify(
    { name: "battles", version: "1.0.0", private: true, dependencies: packages },
    null,
    2
  );
}

export function packagesIn(packageJson: string): Versions {
  const { dependencies, devDependencies } = JSON.parse(packageJson);
  return { ...dependencies, ...devDependencies };
}

export function missingPackages(wanted: Versions, installed: Versions) {
  return Object.keys(wanted).filter((name) => wanted[name] !== installed[name]);
}

// There is one container per page, so what's installed in it is tracked here.
let installed: Versions = {};
let queue: Promise<unknown> = Promise.resolve();

const INSTALL_TIMEOUT_MS = 2 * 60 * 1000;

async function runNpm(
  container: WebContainer,
  command: "ci" | "install",
  onOutput: (data: string) => void
): Promise<boolean> {
  const npm = await container.spawn("npm", [
    command,
    "--prefer-offline",
    "--no-audit",
    "--no-fund",
    "--loglevel=error",
  ]);
  npm.output.pipeTo(new WritableStream({ write: onOutput })).catch(() => {});
  const timeout = setTimeout(() => npm.kill(), INSTALL_TIMEOUT_MS);
  const exitCode = await npm.exit;
  clearTimeout(timeout);
  return exitCode === 0;
}

async function install(
  container: WebContainer,
  wanted: Versions,
  onOutput: (data: string) => void
): Promise<void> {
  if (missingPackages(wanted, installed).length === 0) return;

  const packages = { ...BATTLE_PACKAGES, ...installed, ...wanted };
  // The battle's own package.json is mounted over this one afterwards
  await container.fs.writeFile("package.json", battlePackageJson(packages));

  // The lockfile saves npm from looking up every package, which is most of the
  // wait. It only fits the standard set.
  const isStandard = missingPackages(packages, BATTLE_PACKAGES).length === 0;
  if (isStandard) {
    const { default: lock } = await import("./battle-lock.json");
    await container.fs.writeFile("package-lock.json", JSON.stringify(lock));
  } else {
    await container.fs.rm("package-lock.json", { force: true });
  }

  // npm sometimes stalls on the network, so give it a second chance
  const command = isStandard ? "ci" : "install";
  const done =
    (await runNpm(container, command, onOutput)) ||
    (await runNpm(container, command, onOutput));
  if (!done) throw new Error("npm install failed");
  installed = packages;
}

/**
 * Make sure the packages are installed. Calls run one at a time, so a battle
 * opened while the lobby is still preparing waits for that same install.
 */
export function ensurePackages(
  container: WebContainer,
  wanted: Versions = BATTLE_PACKAGES,
  onOutput: (data: string) => void = () => {}
): Promise<void> {
  const run = queue.then(() => install(container, wanted, onOutput));
  queue = run.catch(() => {});
  return run;
}
