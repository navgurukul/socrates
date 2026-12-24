import { scriptBattle } from "../scaffolds";
import { Challenge } from "../types";

export const dailyLastPageMissing: Challenge = {
  id: "daily-last-page-missing",
  title: "Daily: The Missing Last Page",
  description: `
# Bug report

Customers can't find our newest products. The shop has 21 products and shows 10 per page, but there are only 2 pages.

## Your task
1. Press **Run** and read which test fails.
2. Fix \`src/pages.js\`.
3. Press **Run** again.
  `,
  difficulty: "Easy",
  order: 5,
  tech: ["javascript"],
  files: scriptBattle({
    file: "pages",
    code: `export function pageCount(itemCount, perPage) {
  return Math.floor(itemCount / perPage);
}

// page starts at 1
export function itemsOnPage(items, page, perPage) {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
}
`,
    test: `import { expect, test } from 'vitest';
import { itemsOnPage, pageCount } from './pages';

test('a partly filled page counts', () => {
  expect(pageCount(21, 10)).toBe(3);
});

test('no extra page when the items fit exactly', () => {
  expect(pageCount(20, 10)).toBe(2);
  expect(pageCount(0, 10)).toBe(0);
});

test('every item is on some page', () => {
  const items = Array.from({ length: 21 }, (_, i) => i);
  const seen = [];
  for (let p = 1; p <= pageCount(items.length, 10); p++) {
    seen.push(...itemsOnPage(items, p, 10));
  }
  expect(seen).toEqual(items);
});
`,
  }),
};
