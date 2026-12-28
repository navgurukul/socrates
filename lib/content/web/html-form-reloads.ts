import { Battle } from "../types";
import { LOAD_PAGE, pageBattle } from "../scaffolds";

export const htmlFormReloadsBattle: Battle = {
  id: "html-form-reloads",
  trackId: "web-fundamentals",
  arcId: "html-structure",
  title: "The Button That Submits Too Early",
  description: `
# Bug report: "Show password" sends the form

Clicking **Show password** submits the form before the user has finished. And pressing **Create account** with an empty email is accepted.

Two things to know:
- A \`<button>\` inside a form submits it, unless its \`type\` says otherwise.
- The browser checks a field for you if you mark it as \`required\`.

## Your task
1. Look at the **Preview** and reproduce the problem.
2. Fix \`index.html\`.
3. Press **Run** to check.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["html"],
  files: pageBattle({
    fix: "html",
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Create account</title>
    <link rel="stylesheet" href="/src/styles.css" />
  </head>
  <body>
    <h1>Create account</h1>
    <form>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" />

      <label for="password">Password</label>
      <input id="password" name="password" type="password" required />
      <button id="show">Show password</button>

      <button id="create">Create account</button>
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
test('Show password does not submit the form', () => {
  expect(document.querySelector('#show').type).toBe('button');
});

test('Create account still submits the form', () => {
  expect(document.querySelector('#create').type).toBe('submit');
});

test('an empty email is rejected', () => {
  document.querySelector('#password').value = 'secret123';
  expect(document.querySelector('form').checkValidity()).toBe(false);
  document.querySelector('#email').value = 'asha@example.com';
  expect(document.querySelector('form').checkValidity()).toBe(true);
});
`,
  }),
};
