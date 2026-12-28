import { scriptBattle } from "../scaffolds";
import { Challenge } from "../types";

export const dailyDebounceFiresAll: Challenge = {
  id: "daily-debounce-fires-all",
  title: "Daily: Search Sends Every Letter",
  description: `
# Bug report

The search box should wait until typing stops and then send **one** request. Typing "react" sends five, only a little later.

## Your task
1. Press **Run** and read which test fails.
2. Fix \`src/debounce.js\`.
3. Press **Run** again.
  `,
  difficulty: "Medium",
  order: 7,
  tech: ["javascript"],
  files: scriptBattle({
    file: "debounce",
    code: `// Returns a function that calls fn once, after the calls have stopped for delay ms
export function debounce(fn, delay) {
  return (...args) => {
    setTimeout(() => fn(...args), delay);
  };
}
`,
    test: `import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { debounce } from './debounce';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('quick calls end in a single call with the last value', () => {
  const search = vi.fn();
  const debounced = debounce(search, 300);
  for (const text of ['r', 're', 'rea', 'reac', 'react']) {
    debounced(text);
    vi.advanceTimersByTime(100);
  }
  vi.advanceTimersByTime(300);
  expect(search.mock.calls).toEqual([['react']]);
});

test('calls again after a pause', () => {
  const search = vi.fn();
  const debounced = debounce(search, 300);
  debounced('css');
  vi.advanceTimersByTime(300);
  debounced('html');
  vi.advanceTimersByTime(300);
  expect(search.mock.calls).toEqual([['css'], ['html']]);
});

test('two debounced functions do not cancel each other', () => {
  const a = vi.fn();
  const b = vi.fn();
  debounce(a, 300)('a');
  debounce(b, 300)('b');
  vi.advanceTimersByTime(300);
  expect(a).toHaveBeenCalledOnce();
  expect(b).toHaveBeenCalledOnce();
});
`,
  }),
};
