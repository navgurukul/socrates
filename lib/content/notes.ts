/**
 * Help that needs no AI or sign-in: hints from vague to specific, and what to
 * take away once the battle is won. `pnpm verify:battles` checks that every
 * battle has an entry.
 */
export interface BattleNotes {
  hints: string[];
  lesson: string;
}

const notes: Record<string, BattleNotes> = {
  "broken-counter": {
    hints: [
      "Clicking does change something. Is the thing that changes the thing on screen?",
      "The component has two values: where it started, and where it is now. Look at which one is displayed.",
    ],
    lesson:
      "State changes only show up if you render the state. The button updated `count`, but the page displayed the starting value.",
  },
  "test-assertion-mismatch": {
    hints: [
      "Read the Expected and Received lines letter by letter.",
      "Text comparison is case sensitive.",
    ],
    lesson:
      "A failing test tells you the exact difference. Trust the output over a quick look at the page.",
  },
  "console-error-production": {
    hints: [
      "Which user in the tests makes it crash, and what is different about them?",
      "Optional chaining (`?.`) stops at a missing value, and `??` gives you a fallback.",
    ],
    lesson:
      "A field marked optional will be missing one day. Handle that case where you use it.",
  },
  "network-silent-failure": {
    hints: [
      "What sets `loading` back to false when the request fails?",
      "`fetch` only rejects when the network fails. For a 404 you have to check `res.ok` yourself.",
    ],
    lesson:
      "Every request can succeed, fail, or answer with an error status. If you don't handle all three, users wait forever.",
  },
  "lighthouse-performance": {
    hints: [
      "Compare the size of the image files with the size they are shown at.",
      "The tests ask for three things: smaller images, explicit dimensions and lazy loading.",
    ],
    lesson:
      "Serve images near the size you show them, reserve their space, and load the ones below the fold later.",
  },
  "button-disabled-incorrectly": {
    hints: [
      "Fill in the form correctly, then work out each part of `isFormValid` by hand. Which part is false?",
      "What should be true about the two password fields when the form is valid?",
    ],
    lesson:
      "When a condition is wrong, evaluate each part on its own. One flipped comparison is enough to block every user.",
  },
  "shopping-cart-bug": {
    hints: [
      "When does the code that adds up the total run?",
      "The second argument of `useEffect` lists the values that make it run again.",
    ],
    lesson:
      "An effect with an empty list runs once. Better still, a value you can calculate from state needs no effect or state of its own.",
  },
  "filter-not-working": {
    hints: [
      "What does the callback passed to `filter` give back?",
      "Arrow functions with curly braces return nothing unless you write `return`.",
    ],
    lesson:
      "`filter` keeps items whose callback returns something truthy. Without a `return` it gets `undefined` and drops them all.",
  },
  "total-calculator-off": {
    hints: [
      "Type `0.1 + 0.2` in the browser console.",
      "Keep the calculation as it is and format the number where it is displayed.",
    ],
    lesson:
      "Computers store decimals approximately. Round when you display money, or calculate in the smallest unit, such as paise or cents.",
  },
  "state-sync-broken": {
    hints: [
      "How many separate counts exist on this page?",
      "Move the count to the component that contains both counters, and pass it down with a way to change it.",
    ],
    lesson:
      "When two components must agree, keep the state once in their shared parent. That is lifting state up.",
  },
  "mutation-surprise": {
    hints: [
      "After adding three shapes, are the entries in `history` different arrays or the same one?",
      "`push` changes the existing array. Build a new one with `[...shapes, newShape]`. Then check the history array too.",
    ],
    lesson:
      "History only works if old versions stay untouched. Create new arrays and objects instead of changing the ones you have.",
  },
  "tag-list-direct-mutation": {
    hints: [
      "Does the array really change when you click remove? Does React know?",
      "React skips the update when you pass it the same array. `filter` returns a new one.",
    ],
    lesson:
      "React compares by reference. `splice` changed the array in place, so React saw nothing new to render.",
  },
  "gallery-filter-logic": {
    hints: [
      "Filter by one category, then another. What list does the second filter start from?",
      "Always filter the full list from the props.",
    ],
    lesson:
      "Filtering an already filtered list loses items for good. Derive the view from the original data every time.",
  },
  "list-rendering-mismatch": {
    hints: [
      "How does React decide which row is which after one is deleted?",
      "The `key` should belong to the todo, not to its position.",
    ],
    lesson:
      "With the index as key, deleting a row shifts every key after it. A stable id keeps each row's own state with it.",
  },
  "stale-currency-display": {
    hints: [
      "How often does the function passed to `useState` run?",
      "Does this value need to be state at all, if it can be calculated from the props?",
    ],
    lesson:
      "Copying props into state freezes them at their first value. Calculate from props while rendering instead.",
  },
  "login-spinner-bug": {
    hints: [
      "Follow the code when the request fails. Who turns loading off?",
      "`finally` runs whether the request worked or not.",
    ],
    lesson:
      "Clean up in `finally`, so success and failure both leave the page usable.",
  },
  "stale-search-results": {
    hints: [
      "The answers can arrive in a different order from the questions.",
      "The function returned from `useEffect` runs before the next search. Use it to ignore the old answer.",
    ],
    lesson:
      "This is a race condition. The last request sent isn't always the last to finish, so ignore answers that are out of date.",
  },
  "slow-render": {
    hints: [
      "Does the list depend on the text you type or on the theme?",
      "`React.memo` skips a component whose props have not changed.",
    ],
    lesson:
      "A parent re-rendering also re-renders its children. Memoise the expensive ones whose props stay the same.",
  },
  "html-unlinked-labels": {
    hints: [
      "Compare each label's `for` with the ids on the inputs.",
      "One input has no `id`. The other label points to an id that doesn't exist.",
    ],
    lesson:
      "A linked label gives you a bigger click area and a name for screen readers, for free.",
  },
  "html-form-reloads": {
    hints: [
      "What does a button inside a form do if you don't give it a type?",
      "One attribute fixes the button and one other attribute fixes the empty email.",
    ],
    lesson:
      "Buttons in forms submit by default. Give the others `type=\"button\"`, and let `required` do simple checks for you.",
  },
  "css-specificity-war": {
    hints: [
      "Inspect the button. Which rule sets the grey?",
      "`#checkout button` contains an id. Your rule needs to be at least as specific.",
    ],
    lesson:
      "Specificity beats order. When a style is ignored, look for a stronger selector before reaching for `!important`.",
  },
  "css-centre-the-card": {
    hints: [
      "What kind of box do `justify-content` and `align-items` work on?",
      "Make it a flex container, then make it as tall as the window.",
    ],
    lesson:
      "Alignment needs two things: a flex or grid container, and spare space to align within.",
  },
  "js-sorting-numbers": {
    hints: [
      "What does `[9, 100, 25].sort()` give you in the console?",
      "Pass `(a, b) => b - a`, and copy the array first with `[...scores]`.",
    ],
    lesson:
      "`sort` compares as text by default and changes the original array. Give it a compare function and a copy.",
  },
  "js-foreach-await": {
    hints: [
      "When does `return total` run, compared with the prices arriving?",
      "`map` gives you a list of promises, and `Promise.all` waits for all of them.",
    ],
    lesson:
      "`forEach` doesn't wait for async callbacks. Collect the promises with `map` and await them together.",
  },
  "js-shared-state": {
    hints: [
      "Are the two shopping lists equal, or are they the same list?",
      "Spread copies one level. `structuredClone` copies everything inside too.",
    ],
    lesson:
      "Objects are shared by reference. Give each user their own copy, including what's nested inside.",
  },
  "ml-feature-scaling": {
    hints: [
      "Work out the standard deviation of 2, 4, 4, 4, 5, 5, 7, 9 by hand.",
      "The average squared distance is the variance. One step is missing.",
    ],
    lesson:
      "Standard deviation is the square root of variance. That brings it back to the same unit as the data.",
  },
  "ml-train-test-leak": {
    hints: [
      "How many rows are in the training set, and how many should there be?",
      "Training must stop where the test rows begin.",
    ],
    lesson:
      "If the model has seen the test rows, its score is meaningless. Keep the two sets completely separate.",
  },
  "ml-loss-cancels-out": {
    hints: [
      "Add up the errors +10 and -10.",
      "The S in MSE stands for squared.",
    ],
    lesson:
      "Squaring makes every error count and punishes big ones more, so a loss of 0 really means perfect.",
  },
  "ml-gradient-uphill": {
    hints: [
      "The gradient points to where the loss goes up. Which way are we stepping?",
      "Only the direction of the two updates is wrong.",
    ],
    lesson:
      "Gradient descent subtracts the gradient. Adding it climbs away from the answer, faster and faster.",
  },
  "ml-knn-far-neighbours": {
    hints: [
      "Print the distances of the neighbours that were picked.",
      "In `sort`, `a - b` puts the smallest first.",
    ],
    lesson:
      "Nearest means smallest distance first. A flipped sort asks the most different examples for advice.",
  },
  "ml-precision-recall": {
    hints: [
      "Say it in words: of everything we flagged, how many were right? Which count completes that total?",
      "Flagged = true positives + false positives. Real spam = true positives + false negatives.",
    ],
    lesson:
      "Precision divides by what you flagged, recall by what was really there. Swapping them hides the problem you care about.",
  },
  "ml-kmeans-stuck": {
    hints: [
      "How do you calculate the average of one group?",
      "Look at the number each sum is divided by.",
    ],
    lesson:
      "Each centre is the mean of its own points. Dividing by all points drags every centre towards zero.",
  },
  "ml-perceptron-bias": {
    hints: [
      "With both inputs at 0, can any weight make this neuron fire?",
      "The lesson gives two update rules. How many are in the code?",
    ],
    lesson:
      "Weights set the slope of a decision and the bias moves it. Without a trained bias the neuron can't choose its threshold.",
  },
  "ml-softmax-nan": {
    hints: [
      "Type `Math.exp(1000)` in the browser console.",
      "Subtract the highest score from every score before using `Math.exp`.",
    ],
    lesson:
      "Only differences between scores matter in softmax, so shifting them keeps the answer the same and the numbers small.",
  },
  "ml-backprop-chain-rule": {
    hints: [
      "Count the sigmoids between the hidden weight and the loss, then count the slopes in the code.",
      "The hidden neuron's own slope is `hidden * (1 - hidden)`.",
    ],
    lesson:
      "The chain rule multiplies the slope of every step. Skip one and training still seems to work, just badly.",
  },
  "sec-comment-xss": {
    hints: [
      "`replace` with a text pattern changes only the first match.",
      "Escape `&` first, otherwise you escape your own escapes. Don't forget both kinds of quotes.",
    ],
    lesson:
      "Escape everything that means something in HTML, every time it appears. In real apps let the framework do it.",
  },
  "sec-sql-injection": {
    hints: [
      "Which part of the query object can a user influence?",
      "Write `$1` and `$2` in the text, and put the values in the array.",
    ],
    lesson:
      "Keep the query and the data apart. The database then never reads user input as commands.",
  },
  "sec-open-redirect": {
    hints: [
      "Where does a browser go for `//evil.com`?",
      "`new URL(next, SITE)` reads it the way a browser does. Compare its `origin`, and remember that it throws on invalid input.",
    ],
    lesson:
      "Never judge a URL by how its text starts. Parse it, then check the origin.",
  },
  "daily-last-page-missing": {
    hints: [
      "How many pages do 21 items need, at 10 per page?",
      "A page that is only partly full is still a page.",
    ],
    lesson:
      "Use `Math.ceil` when leftovers need a place of their own.",
  },
  "daily-free-shipping-charged": {
    hints: [
      "Which prices count as false in JavaScript?",
      "`||` replaces every falsy value. `??` replaces only `null` and `undefined`.",
    ],
    lesson:
      "Zero is a real value. Use `??` when only a missing value should get the default.",
  },
  "daily-debounce-fires-all": {
    hints: [
      "How many timers exist after five quick calls?",
      "Cancel the previous timer before starting the next one.",
    ],
    lesson:
      "Debouncing means waiting for silence, so each new call has to cancel the one before.",
  },
  "daily-invite-month-off": {
    hints: [
      "What does `new Date(2025, 1, 1)` print?",
      "In JavaScript, January is month 0.",
    ],
    lesson:
      "Months count from 0 but days count from 1. Convert at the point where people's dates come in.",
  },
  "daily-word-count-spaces": {
    hints: [
      "Split a text with two spaces in a row and look at the pieces.",
      "Split on any run of whitespace, after trimming the ends.",
    ],
    lesson:
      "Real text is messy. `trim()` with `split(/\\s+/)` handles double spaces, tabs and new lines.",
  },
  "daily-duplicate-emails": {
    hints: [
      "Are `Asha@example.com` and `asha@example.com` the same person?",
      "Compare a cleaned-up version, but keep the first original.",
    ],
    lesson:
      "Normalise values before you compare them, or duplicates slip through.",
  },
};

/** Daily variants of a track battle share its notes. */
export function getBattleNotes(id: string): BattleNotes | undefined {
  return notes[id] ?? notes[id.replace(/^daily-/, "")];
}
