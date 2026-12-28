import { Battle } from "../types";
import { LOAD_PAGE, pageBattle } from "../scaffolds";

export const cssCentreTheCardBattle: Battle = {
  id: "css-centre-the-card",
  trackId: "web-fundamentals",
  arcId: "css-layout-and-cascade",
  title: "Centre the Card",
  description: `
# Bug report: The card sticks to the top left

The login card should sit in the exact middle of the screen, both ways. Someone set \`justify-content\` and \`align-items\`, but nothing moved.

Those two properties only work on a **flex or grid container**. And a container can only centre something vertically if it is taller than its content.

## Your task
1. Look at the **Preview** and reproduce the problem.
2. Fix \`src/styles.css\`.
3. Press **Run** to check.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["css"],
  files: pageBattle({
    fix: "css",
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Log in</title>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <main class="screen">
      <section class="card">
        <h1>Welcome back</h1>
        <button>Log in</button>
      </section>
    </main>
  </body>
</html>
`,
    css: `body { margin: 0; font-family: system-ui; background: #09090b; color: #fafafa; }

.screen {
  justify-content: center;
  align-items: center;
}

.card {
  width: 260px;
  padding: 24px;
  border-radius: 12px;
  background: #27272a;
}
`,
    test: `${LOAD_PAGE}
const screen = () => getComputedStyle(document.querySelector('.screen'));

test('the screen is a flex or grid container', () => {
  expect(['flex', 'grid']).toContain(screen().display);
});

test('the card is centred both ways', () => {
  const { display, justifyContent, alignItems, placeItems } = screen();
  const both = 'center';
  const viaFlex = justifyContent === both && alignItems === both;
  const viaGrid = display === 'grid' && placeItems.startsWith(both);
  expect(viaFlex || viaGrid).toBe(true);
});

test('the screen fills the height of the window', () => {
  const { height, minHeight } = screen();
  expect([height, minHeight].some((v) => /^100(d|s|l)?vh$/.test(v))).toBe(true);
});
`,
  }),
};
