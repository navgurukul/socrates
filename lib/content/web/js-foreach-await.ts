import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const jsForeachAwaitBattle: Battle = {
  id: "js-foreach-await",
  trackId: "web-fundamentals",
  arcId: "javascript-essentials",
  title: "The Total That Is Always Zero",
  description: `
# Bug report: Cart total shows 0

The cart loads each price from the server and adds it up. The total is always 0, even though every price arrives.

\`forEach\` starts every callback and ignores the promises they return. The function carries on, and returns, before a single price has loaded.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/cart.js\` so the code matches the bug report.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["javascript"],
  files: scriptBattle({
    file: "cart",
    code: `export async function cartTotal(productIds, fetchPrice) {
  let total = 0;

  productIds.forEach(async (id) => {
    const price = await fetchPrice(id);
    total += price;
  });

  return total;
}
`,
    test: `import { expect, test } from 'vitest';
import { cartTotal } from './cart';

const prices = { book: 200, pen: 20, bag: 900 };
const fetchPrice = (id) =>
  new Promise((resolve) => setTimeout(() => resolve(prices[id]), 5));

test('waits for every price', async () => {
  expect(await cartTotal(['book', 'pen', 'bag'], fetchPrice)).toBe(1120);
});

test('an empty cart costs nothing', async () => {
  expect(await cartTotal([], fetchPrice)).toBe(0);
});

test('a failed request is reported, not swallowed', async () => {
  const offline = () => Promise.reject(new Error('offline'));
  await expect(cartTotal(['book'], offline)).rejects.toThrow('offline');
});
`,
  }),
};
