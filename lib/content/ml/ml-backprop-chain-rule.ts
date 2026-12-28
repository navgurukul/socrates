import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlBackpropChainRuleBattle: Battle = {
  id: "ml-backprop-chain-rule",
  trackId: "machine-learning",
  arcId: "ml-neural-networks",
  title: "The Missing Link in Backprop",
  description: `
# Lesson 10: Backpropagation

A network chains steps together: input → hidden neuron → output neuron → loss. **Backpropagation** walks that chain backwards and asks how much each weight contributed to the error.

The **chain rule** says: multiply the slopes of every step on the way. Each neuron here uses the **sigmoid** function, and its slope is \`output * (1 - output)\`. Every sigmoid you pass on the way back adds one of those factors.

To check a gradient, nudge one weight slightly and measure how much the loss changes. The test does this, and it is how engineers check real networks.

## Bug report
The output weight learns correctly. The hidden weight learns, but its gradient doesn't match the measured one.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/network.js\` so the code matches the idea above.
  `,
  difficulty: "Hard",
  order: 3,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "network",
    code: `const sigmoid = (z) => 1 / (1 + Math.exp(-z));

// input -> [hiddenWeight] -> hidden -> [outputWeight] -> output
export function forward({ hiddenWeight, outputWeight }, input) {
  const hidden = sigmoid(hiddenWeight * input);
  const output = sigmoid(outputWeight * hidden);
  return { hidden, output };
}

export function loss(network, input, target) {
  return (forward(network, input).output - target) ** 2;
}

export function gradients(network, input, target) {
  const { hidden, output } = forward(network, input);

  // Slope of the loss, times the slope of the output's sigmoid
  const outputDelta = 2 * (output - target) * output * (1 - output);

  // Pass the error back through the output weight to the hidden neuron
  const hiddenDelta = outputDelta * network.outputWeight;

  return {
    outputWeight: outputDelta * hidden,
    hiddenWeight: hiddenDelta * input,
  };
}
`,
    test: `import { expect, test } from 'vitest';
import { gradients, loss } from './network';

const network = { hiddenWeight: 0.6, outputWeight: -1.2 };
const input = 1.5;
const target = 1;

// Nudge one weight both ways and measure the slope of the loss
function measured(name) {
  const h = 1e-5;
  const up = loss({ ...network, [name]: network[name] + h }, input, target);
  const down = loss({ ...network, [name]: network[name] - h }, input, target);
  return (up - down) / (2 * h);
}

test('output weight gradient matches the measured slope', () => {
  const { outputWeight } = gradients(network, input, target);
  expect(outputWeight).toBeCloseTo(measured('outputWeight'), 6);
});

test('hidden weight gradient matches the measured slope', () => {
  const { hiddenWeight } = gradients(network, input, target);
  expect(hiddenWeight).toBeCloseTo(measured('hiddenWeight'), 6);
});
`,
  }),
};
