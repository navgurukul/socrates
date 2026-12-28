import { scriptBattle } from "../scaffolds";
import { Challenge } from "../types";

export const dailyDuplicateEmails: Challenge = {
  id: "daily-duplicate-emails",
  title: "Daily: Two Emails for One Person",
  description: `
# Bug report

Some people get our newsletter twice. The list contains \`Asha@example.com\` and \`asha@example.com \`.

## Your task
1. Press **Run** and read which test fails.
2. Fix \`src/emails.js\`.
3. Press **Run** again.
  `,
  difficulty: "Medium",
  order: 10,
  tech: ["javascript"],
  files: scriptBattle({
    file: "emails",
    code: `// Keeps the first way each address was written
export function uniqueEmails(emails) {
  return [...new Set(emails)];
}
`,
    test: `import { expect, test } from 'vitest';
import { uniqueEmails } from './emails';

test('removes exact duplicates', () => {
  expect(uniqueEmails(['a@x.com', 'b@x.com', 'a@x.com'])).toEqual(['a@x.com', 'b@x.com']);
});

test('ignores capitals and spaces around the address', () => {
  expect(uniqueEmails(['Asha@x.com', 'asha@x.com ', 'ravi@x.com'])).toEqual(['Asha@x.com', 'ravi@x.com']);
});

test('does not change the original list', () => {
  const list = ['A@x.com', 'a@x.com'];
  uniqueEmails(list);
  expect(list).toEqual(['A@x.com', 'a@x.com']);
});
`,
  }),
};
