import { Battle } from "../types";
import { LOAD_PAGE, pageBattle } from "../scaffolds";

export const htmlUnlinkedLabelsBattle: Battle = {
  id: "html-unlinked-labels",
  trackId: "web-fundamentals",
  arcId: "html-structure",
  title: "Labels That Do Nothing",
  description: `
# Bug report: Clicking a label does nothing

Clicking the word "Email" should put the cursor in the email box. Nothing happens, and screen readers announce both boxes without a name.

A label belongs to an input when its \`for\` matches the input's \`id\`.

## Your task
1. Look at the **Preview** and reproduce the problem.
2. Fix \`index.html\`.
3. Press **Run** to check.
  `,
  difficulty: "Easy",
  order: 1,
  tech: ["html"],
  files: pageBattle({
    fix: "html",
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Sign in</title>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <h1>Sign in</h1>
    <form>
      <label for="email">Email</label>
      <input name="email" type="email" />

      <label for="pass">Password</label>
      <input id="password" name="password" type="password" />

      <button>Sign in</button>
    </form>
  </body>
</html>
`,
    css: `body { margin: 0; padding: 2rem; font-family: system-ui; background: #09090b; color: #fafafa; }
form { display: grid; gap: 0.5rem; max-width: 20rem; }
input { padding: 0.6rem; border-radius: 6px; border: 1px solid #3f3f46; }
button { padding: 0.6rem 1rem; border: 0; border-radius: 6px; background: #10b981; color: #052e16; cursor: pointer; }
a { color: #34d399; }
`,
    test: `${LOAD_PAGE}
const labelled = (text) =>
  [...document.querySelectorAll('label')].find((l) => l.textContent.trim() === text)?.control;

test('the Email label belongs to the email input', () => {
  expect(labelled('Email')?.getAttribute('name')).toBe('email');
});

test('the Password label belongs to the password input', () => {
  expect(labelled('Password')?.getAttribute('name')).toBe('password');
});
`,
  }),
};
