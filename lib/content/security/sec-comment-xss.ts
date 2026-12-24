import { Battle } from "../types";
import { scriptBattle } from "../scaffolds";

export const secCommentXssBattle: Battle = {
  id: "sec-comment-xss",
  trackId: "security-exploit-reasoning",
  arcId: "input-sanitization",
  title: "The Comment That Runs Code",
  description: `
# Security report: Stored XSS in comments

A visitor posted a comment containing a \`<script>\` tag, and it ran for everyone who opened the page. This is **cross-site scripting (XSS)**: user text is treated as HTML.

The defence is to **escape** it, so characters with a meaning in HTML are shown as plain text: \`&\`, \`<\`, \`>\`, \`"\` and \`'\`. Someone started on this, but it only stops the simplest attack.

## Your task
1. Press **Run** and read which test fails.
2. Work the numbers in that test out by hand.
3. Fix \`src/comment.js\` so the code matches the report.
  `,
  difficulty: "Medium",
  order: 1,
  tech: ["javascript", "security"],
  files: scriptBattle({
    file: "comment",
    code: `export function escapeHtml(text) {
  return text.replace('<', '&lt;').replace('>', '&gt;');
}

export function renderComment({ author, body }) {
  return \`<article title="\${escapeHtml(author)}"><p>\${escapeHtml(body)}</p></article>\`;
}
`,
    test: `import { expect, test } from 'vitest';
import { escapeHtml, renderComment } from './comment';

test('escapes every tag, not just the first', () => {
  const html = renderComment({ author: 'x', body: '<b>hi</b><script>steal()</script>' });
  expect(html).not.toContain('<b>');
  expect(html).not.toContain('<script>');
});

test('a quote in the name cannot add an attribute', () => {
  const html = renderComment({ author: '" onmouseover="steal()', body: 'hi' });
  expect(html).not.toContain('" onmouseover="');
});

test('escapes single quotes and ampersands', () => {
  expect(escapeHtml("Tom's")).toMatch(/^Tom&(#39|#x27|apos);s$/);
  expect(escapeHtml('&lt;')).toBe('&amp;lt;');
});

test('leaves ordinary text alone', () => {
  expect(escapeHtml('Nice post!')).toBe('Nice post!');
});
`,
  }),
};
