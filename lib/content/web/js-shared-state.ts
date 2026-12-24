import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const jsSharedStateBattle: Battle = {
  id: "js-shared-state",
  trackId: "web-fundamentals",
  arcId: "javascript-essentials",
  title: "Everyone Shares One Shopping List",
  description: `
# Bug report: My list shows your items

When Asha adds milk to her list, it also appears in Ravi's. Changing one user's address changes the default for everyone.

Assigning an object copies the **reference**, not the object. And \`{ ...object }\` copies only the top level: objects nested inside are still shared.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/users.js\` so the code matches the bug report.
  `,
  difficulty: "Medium",
  order: 3,
  tech: ["javascript"],
  files: scriptBattle({
    file: "users",
    code: `const defaults = {
  address: { city: 'Delhi' },
  shoppingList: [],
};

export function createUser(name) {
  return { name, ...defaults };
}
`,
    test: `import { expect, test } from 'vitest';
import { createUser } from './users';

test('new users start with the defaults', () => {
  expect(createUser('Asha')).toEqual({
    name: 'Asha',
    address: { city: 'Delhi' },
    shoppingList: [],
  });
});

test('users do not share a list or an address', () => {
  const asha = createUser('Asha');
  const ravi = createUser('Ravi');
  asha.shoppingList.push('milk');
  asha.address.city = 'Pune';
  expect(ravi.shoppingList).toEqual([]);
  expect(ravi.address.city).toBe('Delhi');
  expect(createUser('Meera').address.city).toBe('Delhi');
});
`,
  }),
};
