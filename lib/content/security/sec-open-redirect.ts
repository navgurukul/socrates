import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const secOpenRedirectBattle: Battle = {
  id: "sec-open-redirect",
  trackId: "security-exploit-reasoning",
  arcId: "input-sanitization",
  title: "The Link That Leaves the Site",
  description: `
# Security report: Open redirect after login

After login we send people to the page in \`?next=\`. Attackers send links to our **real** login page that end on **their** fake one.

The current check looks for our address at the start of the text. That is not how browsers read a URL: \`https://shop.example.evil.com\` starts with \`https://shop.example\` too, and \`//evil.com\` is a full address.

Let the \`URL\` class parse it, then compare the **origin**.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/redirect.js\` so the code matches the report.
  `,
  difficulty: "Hard",
  order: 3,
  tech: ["javascript", "security"],
  files: scriptBattle({
    file: "redirect",
    code: `const SITE = 'https://shop.example';

// Where to go after login. Anything unsafe goes to the home page.
export function safeRedirect(next) {
  if (next.startsWith(SITE) || next.startsWith('/')) {
    return next;
  }
  return '/';
}
`,
    test: `import { expect, test } from 'vitest';
import { safeRedirect } from './redirect';

// Resolve the result the way a browser on our site would
const lands = (next) => new URL(safeRedirect(next), 'https://shop.example').href;

test('keeps pages on our own site', () => {
  expect(lands('/orders?page=2')).toBe('https://shop.example/orders?page=2');
  expect(lands('https://shop.example/cart')).toBe('https://shop.example/cart');
});

test.each([
  'https://evil.com',
  'https://shop.example.evil.com/login',
  'https://shop.example@evil.com',
  '//evil.com',
  '/\\\\\\\\evil.com',
  'javascript:alert(1)',
])('sends %s to the home page', (next) => {
  expect(lands(next)).toBe('https://shop.example/');
});
`,
  }),
};
