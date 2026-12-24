import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const mlPrecisionRecallBattle: Battle = {
  id: "ml-precision-recall",
  trackId: "machine-learning",
  arcId: "ml-classification",
  title: "The Useless 99% Detector",
  description: `
# Lesson 6: Precision and recall

If 1 in 100 emails is spam, a filter that never flags anything is 99% **accurate** and useless. Two better questions:

- **Precision:** of the emails we flagged, how many were really spam?
- **Recall:** of all the real spam, how much did we catch?

Both start from the **true positives** (spam we flagged). Precision divides by everything we *flagged*. Recall divides by everything that *was* spam.

## Bug report
The report says our cautious filter catches all spam. Users say most of it still arrives.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/metrics.js\` so the code matches the idea above.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["javascript", "ml"],
  files: scriptBattle({
    file: "metrics",
    code: `// predicted and actual are arrays of booleans: true means "spam"
export function evaluate(predicted, actual) {
  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;

  predicted.forEach((flagged, i) => {
    if (flagged && actual[i]) truePositives++;
    if (flagged && !actual[i]) falsePositives++;
    if (!flagged && actual[i]) falseNegatives++;
  });

  return {
    precision: truePositives / (truePositives + falseNegatives),
    recall: truePositives / (truePositives + falsePositives),
  };
}
`,
    test: `import { expect, test } from 'vitest';
import { evaluate } from './metrics';

test('a cautious filter: always right, but misses most spam', () => {
  const actual = [true, true, true, true, false];
  const predicted = [true, false, false, false, false];
  expect(evaluate(predicted, actual)).toEqual({ precision: 1, recall: 0.25 });
});

test('an eager filter: catches all spam, but flags good email', () => {
  const actual = [true, false, false, false];
  const predicted = [true, true, true, true];
  expect(evaluate(predicted, actual)).toEqual({ precision: 0.25, recall: 1 });
});
`,
  }),
};
