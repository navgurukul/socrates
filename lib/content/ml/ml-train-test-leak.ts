import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlTrainTestLeakBattle: Battle = {
  id: "ml-train-test-leak",
  trackId: "machine-learning",
  arcId: "ml-data",
  title: "The Model That Saw the Exam",
  description: `
# Lesson 2: Train and test data

To know whether a model really learned, we test it on examples it has **never seen**. We split the data in two: a **training set** to learn from and a **test set** to check with.

If an example is in both, that is **data leakage**. It is like giving a student the exam paper in advance: the score looks great and means nothing.

## Bug report
Our model scores 99% in our tests and fails with real users. Some examples seem to be in both sets.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/split.js\` so the code matches the idea above.
  `,
  difficulty: "Easy",
  order: 2,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "split",
    code: `// testShare is the fraction held back for testing, e.g. 0.2
export function trainTestSplit(rows, testShare) {
  const testSize = Math.round(rows.length * testShare);

  const test = rows.slice(rows.length - testSize);
  const train = rows.slice(0, rows.length);

  return { train, test };
}
`,
    test: `import { expect, test } from 'vitest';
import { trainTestSplit } from './split';

const rows = Array.from({ length: 10 }, (_, id) => ({ id }));

test('holds back the requested share for testing', () => {
  expect(trainTestSplit(rows, 0.2).test).toHaveLength(2);
});

test('no example is in both sets', () => {
  const { train, test: held } = trainTestSplit(rows, 0.3);
  const seen = new Set(train.map((r) => r.id));
  expect(held.filter((r) => seen.has(r.id))).toEqual([]);
});

test('every example is used once', () => {
  const { train, test: held } = trainTestSplit(rows, 0.3);
  const ids = [...train, ...held].map((r) => r.id).sort((a, b) => a - b);
  expect(ids).toEqual(rows.map((r) => r.id));
});
`,
  }),
};
