import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlLossCancelsOutBattle: Battle = {
  id: "ml-loss-cancels-out",
  trackId: "machine-learning",
  arcId: "ml-regression",
  title: "Zero Error, Wrong Model",
  description: `
# Lesson 3: Measuring how wrong a model is

A model predicts numbers. The **loss** is one number that says how wrong those predictions are, and training means making it smaller.

For predicting numbers we use the **mean squared error**:

> average of (prediction - actual)²

Squaring matters. Without it, being 10 too high and 10 too low add up to 0, and a bad model looks perfect.

## Bug report
The dashboard shows a loss of 0 for a model whose predictions are clearly wrong.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/loss.js\` so the code matches the idea above.
  `,
  difficulty: "Easy",
  order: 1,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "loss",
    code: `export function meanSquaredError(predictions, actuals) {
  let total = 0;
  for (let i = 0; i < predictions.length; i++) {
    const error = predictions[i] - actuals[i];
    total += error;
  }
  return total / predictions.length;
}
`,
    test: `import { expect, test } from 'vitest';
import { meanSquaredError } from './loss';

test('perfect predictions have no loss', () => {
  expect(meanSquaredError([1, 2, 3], [1, 2, 3])).toBe(0);
});

test('errors in opposite directions do not cancel out', () => {
  expect(meanSquaredError([110, 90], [100, 100])).toBe(100);
});

test('one big error costs more than several small ones', () => {
  const big = meanSquaredError([4, 0, 0, 0], [0, 0, 0, 0]);
  const small = meanSquaredError([1, 1, 1, 1], [0, 0, 0, 0]);
  expect(big).toBe(4);
  expect(small).toBe(1);
});
`,
  }),
};
