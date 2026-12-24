import { scriptBattle } from "../scaffolds";
import { Challenge } from "../types";

export const dailyFreeShippingCharged: Challenge = {
  id: "daily-free-shipping-charged",
  title: "Daily: Free Shipping Costs 50",
  description: `
# Bug report

A product with free shipping (\`shipping: 0\`) is charged the standard fee of 50 at checkout.

## Your task
1. Press **Run** and read which test fails.
2. Fix \`src/shipping.js\`.
3. Press **Run** again.
  `,
  difficulty: "Easy",
  order: 6,
  tech: ["javascript"],
  files: scriptBattle({
    file: "shipping",
    code: `const STANDARD_SHIPPING = 50;

// Products without a shipping price use the standard fee
export function orderTotal({ price, shipping }) {
  return price + (shipping || STANDARD_SHIPPING);
}
`,
    test: `import { expect, test } from 'vitest';
import { orderTotal } from './shipping';

test('free shipping costs nothing', () => {
  expect(orderTotal({ price: 200, shipping: 0 })).toBe(200);
});

test('uses the product\\'s own shipping price', () => {
  expect(orderTotal({ price: 200, shipping: 20 })).toBe(220);
});

test('falls back to the standard fee when there is none', () => {
  expect(orderTotal({ price: 200 })).toBe(250);
  expect(orderTotal({ price: 200, shipping: null })).toBe(250);
});
`,
  }),
};
