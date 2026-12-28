import { scriptBattle } from "../scaffolds";
import { Challenge } from "../types";

export const dailyInviteMonthOff: Challenge = {
  id: "daily-invite-month-off",
  title: "Daily: The Invite That Lasts a Month Too Long",
  description: `
# Bug report

An invite valid until 15 March still works in April. The form sends the date as text: \`2025-03-15\`.

## Your task
1. Press **Run** and read which test fails.
2. Fix \`src/invite.js\`.
3. Press **Run** again.
  `,
  difficulty: "Medium",
  order: 8,
  tech: ["javascript"],
  files: scriptBattle({
    file: "invite",
    code: `// date looks like "2025-03-15"; the invite works until the end of that day
export function isExpired(date, now) {
  const [year, month, day] = date.split('-').map(Number);
  const endOfDay = new Date(year, month, day, 23, 59, 59);
  return now > endOfDay;
}
`,
    test: `import { expect, test } from 'vitest';
import { isExpired } from './invite';

test('works on the last day', () => {
  expect(isExpired('2025-03-15', new Date(2025, 2, 15, 18, 0))).toBe(false);
});

test('is expired the next day', () => {
  expect(isExpired('2025-03-15', new Date(2025, 2, 16, 0, 0))).toBe(true);
});

test('works across the end of the year', () => {
  expect(isExpired('2025-12-31', new Date(2025, 11, 31, 12, 0))).toBe(false);
  expect(isExpired('2025-12-31', new Date(2026, 0, 1, 0, 0))).toBe(true);
});
`,
  }),
};
