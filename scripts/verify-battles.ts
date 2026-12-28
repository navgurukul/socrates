#!/usr/bin/env tsx
/**
 * Checks that battles are playable: tests must FAIL on the starting code and
 * PASS once the fix from scripts/battle-solutions is applied.
 *
 *   pnpm verify:battles            all battles
 *   pnpm verify:battles ml- css-   only ids starting with these prefixes
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { getAllDailyChallenges } from "../lib/content/dailyRegistry";
import { getAllChallenges } from "../lib/content/registry";
import lock from "../lib/engine/battle-lock.json";
import { getBattleNotes } from "../lib/content/notes";
import {
  BATTLE_PACKAGES,
  battlePackageJson,
  missingPackages,
  packagesIn,
} from "../lib/engine/packages";
import type { Challenge } from "../lib/content/types";
import solutions from "./battle-solutions/solutions.json";

const exec = promisify(execFile);
const CONCURRENCY = 4;

interface FileFix {
  file: string;
  replace: string[][];
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), "verify-battles-"));

function write(dir: string, file: string, contents: string) {
  const target = path.join(dir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

/** The same packages the app installs, shared by every battle. */
async function installPackages(): Promise<string> {
  const dir = path.join(work, "packages");
  write(dir, "package.json", battlePackageJson());
  write(dir, "package-lock.json", JSON.stringify(lock));
  // Fails when the lockfile no longer matches BATTLE_PACKAGES
  await exec("npm", ["ci", "--no-audit", "--no-fund"], {
    cwd: dir,
    maxBuffer: 32 * 1024 * 1024,
  });
  return path.join(dir, "node_modules");
}

/** Fails loudly if vitest itself breaks, so that never counts as a bug found. */
async function testsPass(dir: string): Promise<boolean> {
  const report = path.join(dir, "report.json");
  await exec(
    path.join(dir, "node_modules/.bin/vitest"),
    ["run", "--reporter=json", `--outputFile=${report}`],
    { cwd: dir, maxBuffer: 32 * 1024 * 1024 }
  ).catch(() => {});
  const { success, numTotalTests } = JSON.parse(fs.readFileSync(report, "utf8"));
  if (numTotalTests === 0) throw new Error("no tests ran");
  return success;
}

async function verify(battle: Challenge, modules: string): Promise<string> {
  if (!getBattleNotes(battle.id)) throw new Error("no hints in notes.ts");
  const missing = missingPackages(
    packagesIn(battle.files["package.json"].file.contents),
    BATTLE_PACKAGES
  );
  if (missing.length) throw new Error(`not in BATTLE_PACKAGES: ${missing}`);

  const dir = path.join(work, battle.id);
  for (const [file, node] of Object.entries(battle.files)) {
    write(dir, file, node.file.contents);
  }
  fs.symlinkSync(modules, path.join(dir, "node_modules"), "dir");

  if (await testsPass(dir)) throw new Error("passes without a fix");

  const solution = (solutions as Record<string, FileFix[]>)[battle.id];
  if (!solution) throw new Error("no solution in solutions.json");

  for (const { file, replace } of solution) {
    let code = battle.files[file].file.contents;
    for (const [from, to] of replace) {
      if (!code.includes(from)) throw new Error("solution is out of date");
      code = code.replace(from, () => to);
    }
    write(dir, file, code);
  }
  if (!(await testsPass(dir))) throw new Error("the solution does not pass");
  return "fails, then passes when fixed";
}

async function main() {
  const prefixes = process.argv.slice(2);
  const queue = [
    ...(await getAllChallenges()),
    ...(await getAllDailyChallenges()),
  ].filter((b) => !prefixes.length || prefixes.some((p) => b.id.startsWith(p)));

  const modules = await installPackages();
  let failures = 0;
  const worker = async () => {
    for (let battle = queue.shift(); battle; battle = queue.shift()) {
      try {
        console.log(`ok    ${battle.id}: ${await verify(battle, modules)}`);
      } catch (error) {
        failures++;
        console.log(`FAIL  ${battle.id}: ${(error as Error).message}`);
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
  if (failures > 0) process.exitCode = 1;
}

main();
