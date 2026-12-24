import type { FileNode } from "./types";

/**
 * Shared files for battles that don't need React. They all install the same
 * packages, so switching between them never triggers a reinstall.
 */
function packageJson(scripts: Record<string, string>): FileNode {
  return {
    readOnly: true,
    file: {
      contents: JSON.stringify(
        {
          name: "battle",
          private: true,
          type: "module",
          scripts,
          devDependencies: {
            vite: "^4.4.5",
            vitest: "^0.34.1",
            jsdom: "^22.1.0",
          },
        },
        null,
        2
      ),
    },
  };
}

const locked = (contents: string): FileNode => ({
  readOnly: true,
  file: { contents },
});

/** Plain JavaScript checked by tests, with no page to preview. */
export function scriptBattle(options: {
  file: string;
  code: string;
  test: string;
}): Record<string, FileNode> {
  return {
    [`src/${options.file}.js`]: { file: { contents: options.code } },
    [`src/${options.file}.test.js`]: locked(options.test),
    "package.json": packageJson({ test: "vitest run" }),
  };
}

/** A static page with live preview. Tests load it from disk into jsdom. */
export function pageBattle(options: {
  html: string;
  css: string;
  /** The file the learner fixes; the other one is locked */
  fix: "html" | "css";
  test: string;
}): Record<string, FileNode> {
  const html = { file: { contents: options.html } };
  const css = { file: { contents: options.css } };
  const files: Record<string, FileNode> =
    options.fix === "html"
      ? { "index.html": html, "src/styles.css": { ...css, readOnly: true } }
      : { "src/styles.css": css, "index.html": { ...html, readOnly: true } };

  return {
    ...files,
    "src/page.test.js": locked(options.test),
    "package.json": packageJson({ dev: "vite", test: "vitest run" }),
    "vitest.config.js": {
      ...locked(`import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: { environment: 'jsdom' },
})
`),
      hidden: true,
    },
  };
}

/** Test preamble for pageBattle: renders index.html with its stylesheet. */
export const LOAD_PAGE = `import { readFileSync } from 'node:fs';
import { beforeEach, expect, test } from 'vitest';

beforeEach(() => {
  const html = readFileSync('index.html', 'utf8');
  const css = readFileSync('src/styles.css', 'utf8');
  document.documentElement.innerHTML = html;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
});
`;
