import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const secSqlInjectionBattle: Battle = {
  id: "sec-sql-injection",
  trackId: "security-exploit-reasoning",
  arcId: "input-sanitization",
  title: "Logged In Without a Password",
  description: `
# Security report: SQL injection at login

Typing a specially crafted email logs you in as anyone. The query is built by joining strings, so the input can become **part of the SQL**.

The fix is a **parameterised query**. The SQL text contains placeholders (\`$1\`, \`$2\`) and the values are sent separately, so the database never reads them as SQL:

\`\`\`js
{ text: 'SELECT * FROM books WHERE id = $1', values: [id] }
\`\`\`

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/login.js\` so the code matches the report.
  `,
  difficulty: "Medium",
  order: 2,
  tech: ["javascript", "security"],
  files: scriptBattle({
    file: "login",
    code: `// Returns the query object that is passed to the database driver
export function findUserQuery(email, passwordHash) {
  return {
    text: \`SELECT id FROM users WHERE email = '\${email}' AND password_hash = '\${passwordHash}'\`,
    values: [],
  };
}
`,
    test: `import { expect, test } from 'vitest';
import { findUserQuery } from './login';

test('the SQL text is the same whatever the user types', () => {
  const normal = findUserQuery('asha@example.com', 'abc');
  const attack = findUserQuery("' OR 1=1 --", 'abc');
  expect(attack.text).toBe(normal.text);
});

test('uses a placeholder for each value', () => {
  const { text, values } = findUserQuery('asha@example.com', 'abc');
  expect(text).toMatch(/email\\s*=\\s*\\$1/);
  expect(text).toMatch(/password_hash\\s*=\\s*\\$2/);
  expect(values).toEqual(['asha@example.com', 'abc']);
});
`,
  }),
};
