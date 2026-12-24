import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlGradientUphillBattle: Battle = {
  id: "ml-gradient-uphill",
  trackId: "machine-learning",
  arcId: "ml-regression",
  title: "Gradient Descent Climbs the Hill",
  description: `
# Lesson 4: Gradient descent

Our model is a line: \`prediction = weight * x + bias\`. Training finds the weight and bias with the smallest loss.

Picture standing on a hill in fog, trying to reach the valley. You feel which way the ground rises and step the **other** way. The **gradient** is the direction in which the loss rises, so each step is:

> weight = weight - learningRate * gradient

The **learning rate** is the size of the step.

## Bug report
The longer we train, the worse the model gets. The weight ends up as a huge number or \`NaN\`.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/train.js\` so the code matches the idea above.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "train",
    code: `export function predict(model, x) {
  return model.weight * x + model.bias;
}

export function train(xs, ys, { learningRate = 0.05, epochs = 2000 } = {}) {
  const model = { weight: 0, bias: 0 };
  const n = xs.length;

  for (let epoch = 0; epoch < epochs; epoch++) {
    let weightGradient = 0;
    let biasGradient = 0;

    for (let i = 0; i < n; i++) {
      const error = predict(model, xs[i]) - ys[i];
      weightGradient += (2 / n) * error * xs[i];
      biasGradient += (2 / n) * error;
    }

    model.weight += learningRate * weightGradient;
    model.bias += learningRate * biasGradient;
  }

  return model;
}
`,
    test: `import { expect, test } from 'vitest';
import { predict, train } from './train';

// The hidden rule is y = 2x + 1
const xs = [0, 1, 2, 3, 4];
const ys = [1, 3, 5, 7, 9];

const loss = (model) =>
  xs.reduce((sum, x, i) => sum + (predict(model, x) - ys[i]) ** 2, 0) / xs.length;

test('one step makes the loss smaller', () => {
  const before = loss({ weight: 0, bias: 0 });
  expect(loss(train(xs, ys, { epochs: 1 }))).toBeLessThan(before);
});

test('learns the rule behind the data', () => {
  const model = train(xs, ys);
  expect(model.weight).toBeCloseTo(2, 2);
  expect(model.bias).toBeCloseTo(1, 2);
});

test('predicts an x it never saw', () => {
  expect(predict(train(xs, ys), 10)).toBeCloseTo(21, 1);
});
`,
  }),
};
