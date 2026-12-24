import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlPerceptronBiasBattle: Battle = {
  id: "ml-perceptron-bias",
  trackId: "machine-learning",
  arcId: "ml-neural-networks",
  title: "A Neuron That Can't Learn AND",
  description: `
# Lesson 8: One neuron

A **neuron** multiplies each input by a weight, adds a **bias**, and fires (1) if the total is above 0.

It learns from mistakes. With \`error = target - output\`:

> weight = weight + learningRate * error * input
> bias = bias + learningRate * error

The bias decides how easily the neuron fires. Without learning it, some rules can never be learned. \`AND\` is one: it must stay quiet when only one input is on.

## Bug report
Our neuron learns \`OR\` but never learns \`AND\`, however long we train.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/neuron.js\` so the code matches the idea above.
  `,
  difficulty: "Medium",
  order: 1,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "neuron",
    code: `export function fire({ weights, bias }, inputs) {
  const total = inputs.reduce((sum, x, i) => sum + x * weights[i], bias);
  return total > 0 ? 1 : 0;
}

export function trainNeuron(examples, { learningRate = 0.1, epochs = 50 } = {}) {
  const neuron = { weights: [0, 0], bias: 0 };

  for (let epoch = 0; epoch < epochs; epoch++) {
    for (const { inputs, target } of examples) {
      const error = target - fire(neuron, inputs);

      neuron.weights = neuron.weights.map(
        (w, i) => w + learningRate * error * inputs[i]
      );
    }
  }

  return neuron;
}
`,
    test: `import { expect, test } from 'vitest';
import { fire, trainNeuron } from './neuron';

const cases = [[0, 0], [0, 1], [1, 0], [1, 1]];
const learn = (rule) =>
  trainNeuron(cases.map((inputs) => ({ inputs, target: rule(...inputs) })));

test('learns OR', () => {
  const neuron = learn((a, b) => a | b);
  expect(cases.map((c) => fire(neuron, c))).toEqual([0, 1, 1, 1]);
});

test('learns AND', () => {
  const neuron = learn((a, b) => a & b);
  expect(cases.map((c) => fire(neuron, c))).toEqual([0, 0, 0, 1]);
});

test('learns NAND, which must fire when every input is 0', () => {
  const neuron = learn((a, b) => 1 - (a & b));
  expect(cases.map((c) => fire(neuron, c))).toEqual([1, 1, 1, 0]);
});
`,
  }),
};
