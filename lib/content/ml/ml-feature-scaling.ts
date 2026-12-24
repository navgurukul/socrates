import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlFeatureScalingBattle: Battle = {
  id: "ml-feature-scaling",
  trackId: "machine-learning",
  arcId: "ml-data",
  title: "Scale the Features",
  description: `
# Lesson 1: Feature scaling

A model that sees **age** (0 to 100) next to **salary** (0 to 1,000,000) will care almost only about salary, because its numbers are bigger. So before training we **standardise** every column:

> scaled = (value - mean) / standard deviation

After that, every column has a mean of 0 and a standard deviation of 1. The standard deviation is the **square root** of the variance, and the variance is the average squared distance from the mean.

## Bug report
Our scaled columns are far too small. A column of salaries comes out as values close to 0.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/scale.js\` so the code matches the idea above.
  `,
  difficulty: "Easy",
  order: 1,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "scale",
    code: `export function mean(values) {
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// How far values typically are from their mean
export function standardDeviation(values) {
  const m = mean(values);
  return mean(values.map((v) => (v - m) ** 2));
}

export function standardise(values) {
  const m = mean(values);
  const sd = standardDeviation(values);
  return values.map((v) => (v - m) / sd);
}
`,
    test: `import { expect, test } from 'vitest';
import { mean, standardDeviation, standardise } from './scale';

test('standard deviation of a known column', () => {
  // mean 5, squared distances average to 4, square root is 2
  expect(standardDeviation([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2);
});

test('a scaled column has mean 0 and standard deviation 1', () => {
  const scaled = standardise([20000, 35000, 50000, 95000]);
  expect(mean(scaled)).toBeCloseTo(0);
  expect(standardDeviation(scaled)).toBeCloseTo(1);
});

test('keeps the order of the values', () => {
  const scaled = standardise([3, 1, 2]);
  expect(scaled[1]).toBeLessThan(scaled[2]);
  expect(scaled[2]).toBeLessThan(scaled[0]);
});
`,
  }),
};
