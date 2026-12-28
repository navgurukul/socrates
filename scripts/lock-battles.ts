#!/usr/bin/env tsx
/** Regenerates lib/engine/battle-lock.json from BATTLE_PACKAGES. */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { battlePackageJson } from "../lib/engine/packages";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "battle-lock-"));
try {
  fs.writeFileSync(path.join(dir, "package.json"), battlePackageJson());
  execFileSync("npm", ["install", "--package-lock-only", "--no-audit"], {
    cwd: dir,
    stdio: "inherit",
  });
  fs.copyFileSync(
    path.join(dir, "package-lock.json"),
    path.join(process.cwd(), "lib/engine/battle-lock.json")
  );
  console.log("Updated lib/engine/battle-lock.json");
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
