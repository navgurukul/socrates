import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlKmeansStuckBattle: Battle = {
  id: "ml-kmeans-stuck",
  trackId: "machine-learning",
  arcId: "ml-clustering",
  title: "The Centres That Never Move",
  description: `
# Lesson 7: k-means clustering

So far every example had a label. In **unsupervised learning** there are none, and the model finds groups by itself. k-means repeats two steps:

1. **Assign:** give each point to its nearest centre.
2. **Update:** move each centre to the **average** of the points it was given.

When the centres stop moving, the groups are found.

## Bug report
We asked for two customer groups. The centres end up in places where there are no customers.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/kmeans.js\` so the code matches the idea above.
  `,
  difficulty: "Medium",
  order: 1,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "kmeans",
    code: `export function nearestCentre(point, centres) {
  let best = 0;
  centres.forEach((centre, i) => {
    if (Math.abs(point - centre) < Math.abs(point - centres[best])) best = i;
  });
  return best;
}

// One-dimensional points, e.g. how much each customer spends
export function kMeans(points, startCentres, rounds = 10) {
  let centres = [...startCentres];

  for (let round = 0; round < rounds; round++) {
    const groups = centres.map(() => []);
    for (const point of points) {
      groups[nearestCentre(point, centres)].push(point);
    }

    centres = groups.map((group, i) =>
      group.length === 0
        ? centres[i]
        : group.reduce((sum, p) => sum + p, 0) / points.length
    );
  }

  return centres;
}
`,
    test: `import { expect, test } from 'vitest';
import { kMeans, nearestCentre } from './kmeans';

test('finds the nearest centre', () => {
  expect(nearestCentre(9, [1, 10])).toBe(1);
});

test('each centre moves to the average of its own group', () => {
  expect(kMeans([1, 2, 3, 10, 11, 12], [0, 9], 1)).toEqual([2, 11]);
});

test('settles on both groups from a poor start', () => {
  const centres = kMeans([1, 2, 3, 10, 11, 12], [1, 2]);
  expect(centres[0]).toBeCloseTo(2);
  expect(centres[1]).toBeCloseTo(11);
});
`,
  }),
};
