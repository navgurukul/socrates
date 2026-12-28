import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlSoftmaxNanBattle: Battle = {
  id: "ml-softmax-nan",
  trackId: "machine-learning",
  arcId: "ml-neural-networks",
  title: "Softmax Says NaN",
  description: `
# Lesson 9: Turning scores into probabilities

The last layer of a network gives a raw **score** per class. **Softmax** turns the scores into probabilities that add up to 1:

> probability = e^score / (sum of e^score over all classes)

There is a trap. \`e^1000\` is too big for a computer, so it becomes \`Infinity\`, and \`Infinity / Infinity\` is \`NaN\`.

Only the **differences** between scores matter, so you can subtract the same number from all of them without changing the answer. Real libraries use this.

## Bug report
Training runs well for an hour, then every probability becomes \`NaN\`.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/softmax.js\` so the code matches the idea above.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "softmax",
    code: `export function softmax(scores) {
  const powers = scores.map((score) => Math.exp(score));
  const total = powers.reduce((sum, p) => sum + p, 0);
  return powers.map((p) => p / total);
}
`,
    test: `import { expect, test } from 'vitest';
import { softmax } from './softmax';

const sum = (values) => values.reduce((a, b) => a + b, 0);

test('small scores', () => {
  const p = softmax([1, 2, 3]);
  expect(p[0]).toBeCloseTo(0.09, 2);
  expect(p[1]).toBeCloseTo(0.245, 2);
  expect(p[2]).toBeCloseTo(0.665, 2);
});

test('very large scores still give probabilities', () => {
  const p = softmax([1000, 1001, 1002]);
  expect(sum(p)).toBeCloseTo(1);
  expect(p[2]).toBeCloseTo(0.665, 2);
});

test('very negative scores still give probabilities', () => {
  const p = softmax([-1000, -1000]);
  expect(p[0]).toBeCloseTo(0.5);
  expect(p[1]).toBeCloseTo(0.5);
});
`,
  }),
};
