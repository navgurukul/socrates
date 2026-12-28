import { scriptBattle } from "../scaffolds";
import { Challenge } from "../types";

export const dailyWordCountSpaces: Challenge = {
  id: "daily-word-count-spaces",
  title: "Daily: The Essay With Too Many Words",
  description: `
# Bug report

A student's essay is rejected for being over the word limit. Their text has double spaces and blank lines, and an empty text counts as 1 word.

## Your task
1. Press **Run** and read which test fails.
2. Fix \`src/words.js\`.
3. Press **Run** again.
  `,
  difficulty: "Easy",
  order: 9,
  tech: ["javascript"],
  files: scriptBattle({
    file: "words",
    code: `export function countWords(text) {
  return text.split(' ').length;
}
`,
    test: `import { expect, test } from 'vitest';
import { countWords } from './words';

test('counts simple words', () => {
  expect(countWords('fix one bug a day')).toBe(5);
});

test('extra spaces are not words', () => {
  expect(countWords('  hello   world ')).toBe(2);
});

test('new lines and tabs separate words', () => {
  expect(countWords('hello\\nbig\\tworld')).toBe(3);
});

test('an empty text has no words', () => {
  expect(countWords('')).toBe(0);
  expect(countWords('   ')).toBe(0);
});
`,
  }),
};
