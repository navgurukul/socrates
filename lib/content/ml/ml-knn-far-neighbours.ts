import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlKnnFarNeighboursBattle: Battle = {
  id: "ml-knn-far-neighbours",
  trackId: "machine-learning",
  arcId: "ml-classification",
  title: "Asking the Wrong Neighbours",
  description: `
# Lesson 5: k-nearest neighbours

**Classification** means choosing a label, such as "cat" or "dog". The simplest classifier has no training at all:

1. Measure the distance from the new point to every known example.
2. Take the **k closest** ones.
3. Let them vote. The most common label wins.

## Bug report
A point sitting right in the middle of the cats is labelled "dog".

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/knn.js\` so the code matches the idea above.
  `,
  difficulty: "Easy",
  order: 1,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "knn",
    code: `export function distance(a, b) {
  return Math.hypot(...a.map((value, i) => value - b[i]));
}

// examples: [{ point: [x, y], label }]
export function classify(examples, point, k = 3) {
  const neighbours = [...examples]
    .sort((a, b) => distance(b.point, point) - distance(a.point, point))
    .slice(0, k);

  const votes = {};
  for (const { label } of neighbours) {
    votes[label] = (votes[label] ?? 0) + 1;
  }
  return Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0];
}
`,
    test: `import { expect, test } from 'vitest';
import { classify, distance } from './knn';

const examples = [
  { point: [1, 1], label: 'cat' },
  { point: [1, 2], label: 'cat' },
  { point: [2, 1], label: 'cat' },
  { point: [8, 8], label: 'dog' },
  { point: [8, 9], label: 'dog' },
  { point: [9, 8], label: 'dog' },
];

test('distance between two points', () => {
  expect(distance([0, 0], [3, 4])).toBe(5);
});

test('labels a point by the examples around it', () => {
  expect(classify(examples, [1.5, 1.5])).toBe('cat');
  expect(classify(examples, [8.5, 8.5])).toBe('dog');
});

test('the majority wins when neighbours disagree', () => {
  const withOutlier = [...examples, { point: [1.5, 1.6], label: 'dog' }];
  expect(classify(withOutlier, [1.5, 1.5], 3)).toBe('cat');
});
`,
  }),
};
