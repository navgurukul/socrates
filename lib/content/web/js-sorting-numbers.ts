import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const jsSortingNumbersBattle: Battle = {
  id: "js-sorting-numbers",
  trackId: "web-fundamentals",
  arcId: "javascript-essentials",
  title: "The Leaderboard Where 9 Beats 100",
  description: `
# Bug report: Wrong winner

A player with 9 points is ranked above a player with 100. The original list of players also changes order whenever the leaderboard is shown.

Without a compare function, \`sort()\` compares values as **text**, and as text "9" comes after "100". \`sort()\` also changes the array you call it on.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/leaderboard.js\` so the code matches the bug report.
  `,
  difficulty: "Easy",
  order: 1,
  tech: ["javascript"],
  files: scriptBattle({
    file: "leaderboard",
    code: `// Highest score first
export function topScores(scores, count) {
  return scores.sort().reverse().slice(0, count);
}
`,
    test: `import { expect, test } from 'vitest';
import { topScores } from './leaderboard';

test('ranks by number, highest first', () => {
  expect(topScores([9, 100, 25, 3], 3)).toEqual([100, 25, 9]);
});

test('does not change the original list', () => {
  const scores = [5, 1, 3];
  topScores(scores, 2);
  expect(scores).toEqual([5, 1, 3]);
});
`,
  }),
};
