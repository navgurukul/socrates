#!/usr/bin/env tsx
/**
 * Checks that battles are playable: tests must FAIL on the starting code and,
 * where scripts/battle-solutions has a solution, PASS on the fixed code.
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
import type { Challenge } from "../lib/content/types";
import solutions from "./battle-solutions/solutions.json";

const exec = promisify(execFile);
const CONCURRENCY = 4;

interface Solution {
  file: string;
  replace: string[][];
}

const work = fs.mkdtempSync(path.join(os.tmpdir(), "verify-battles-"));
const installs = new Map<string, Promise<string>>();

function write(dir: string, file: string, contents: string) {
  const target = path.join(dir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

/** Install each distinct set of dependencies once. */
function nodeModulesFor(packageJson: string): Promise<string> {
  const { dependencies, devDependencies } = JSON.parse(packageJson);
  const key = JSON.stringify([dependencies, devDependencies]);
  let install = installs.get(key);
  if (!install) {
    const dir = path.join(work, `deps-${installs.size}`);
    write(dir, "package.json", packageJson);
    install = exec("npm", ["install", "--no-audit", "--no-fund"], {
      cwd: dir,
      maxBuffer: 32 * 1024 * 1024,
    }).then(() => path.join(dir, "node_modules"));
    installs.set(key, install);
  }
  return install;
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

async function verify(battle: Challenge): Promise<string> {
  const dir = path.join(work, battle.id);
  for (const [file, node] of Object.entries(battle.files)) {
    write(dir, file, node.file.contents);
  }
  const modules = await nodeModulesFor(battle.files["package.json"].file.contents);
  fs.symlinkSync(modules, path.join(dir, "node_modules"), "dir");

  if (await testsPass(dir)) throw new Error("passes without a fix");

  const solution = (solutions as Record<string, Solution>)[battle.id];
  if (!solution) return "fails as expected (no solution on file)";

  let code = battle.files[solution.file].file.contents;
  for (const [from, to] of solution.replace) {
    if (!code.includes(from)) throw new Error("solution is out of date");
    code = code.replace(from, () => to);
  }
  write(dir, solution.file, code);
  if (!(await testsPass(dir))) throw new Error("the solution does not pass");
  return "fails, then passes when fixed";
}

async function main() {
  const prefixes = process.argv.slice(2);
  const queue = [
    ...(await getAllChallenges()),
    ...(await getAllDailyChallenges()),
  ].filter((b) => !prefixes.length || prefixes.some((p) => b.id.startsWith(p)));

  let failures = 0;
  const worker = async () => {
    for (let battle = queue.shift(); battle; battle = queue.shift()) {
      try {
        console.log(`ok    ${battle.id}: ${await verify(battle)}`);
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
