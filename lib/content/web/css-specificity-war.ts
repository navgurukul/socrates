import { Battle } from "../types";
import { LOAD_PAGE, pageBattle } from "../scaffolds";

export const cssSpecificityWarBattle: Battle = {
  id: "css-specificity-war",
  trackId: "web-fundamentals",
  arcId: "css-layout-and-cascade",
  title: "The Button That Stays Grey",
  description: `
# Bug report: The main button is grey

\`.primary\` should make the button green, and the rule is right there in the file. The button stays grey.

When two rules set the same property, the more **specific** selector wins, wherever it is in the file. An id beats a class, and a class beats an element name.

Don't use \`!important\`: it hides the problem and makes the next bug harder.

## Your task
1. Look at the **Preview** and reproduce the problem.
2. Fix \`src/styles.css\`.
3. Press **Run** to check.
  `,
  difficulty: "Easy",
  order: 1,
  tech: ["css"],
  files: pageBattle({
    fix: "css",
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Checkout</title>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <main id="checkout">
      <h1>Checkout</h1>
      <button class="secondary">Back</button>
      <button class="primary">Pay now</button>
    </main>
  </body>
</html>
`,
    css: `body { margin: 0; padding: 2rem; font-family: system-ui; background: #09090b; color: #fafafa; }

#checkout button {
  padding: 10px 16px;
  border: 0;
  border-radius: 6px;
  background-color: rgb(113, 113, 122);
}

.primary {
  background-color: rgb(16, 185, 129);
}
`,
    test: `${LOAD_PAGE}
// jsdom ignores specificity, so pick the winning rule the way a browser does
function specificity(selector) {
  const ids = (selector.match(/#[\\w-]+/g) ?? []).length;
  const classes = (selector.match(/\\.[\\w-]+|\\[[^\\]]+\\]|:(?!:)[\\w-]+/g) ?? []).length;
  const tags = (selector.match(/(^|[\\s>+~])[a-z][\\w-]*/gi) ?? []).length;
  return ids * 10000 + classes * 100 + tags;
}

function color(target) {
  const element = document.querySelector(target);
  let winner = { score: -1, value: '' };
  for (const rule of document.querySelector('style').sheet.cssRules) {
    const value =
      rule.style?.getPropertyValue('background-color') ||
      rule.style?.getPropertyValue('background');
    if (!value) continue;
    for (const selector of rule.selectorText.split(',').map((s) => s.trim())) {
      const score = specificity(selector);
      if (element.matches(selector) && score >= winner.score) winner = { score, value };
    }
  }
  return winner.value;
}

test('the primary button is green', () => {
  expect(color('.primary')).toBe('rgb(16, 185, 129)');
});

test('the secondary button stays grey', () => {
  expect(color('.secondary')).toBe('rgb(113, 113, 122)');
});

test('solved without !important', () => {
  expect(document.querySelector('style').textContent).not.toContain('!important');
});
`,
  }),
};
