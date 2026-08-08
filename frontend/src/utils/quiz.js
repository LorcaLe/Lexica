/**
 * Compares a user's typed quiz answer against the expected translation.
 * Pulled out of QuizView.vue into its own module so it can be unit
 * tested without mounting the component (no DOM, no API calls needed).
 *
 * Comparison is whitespace- and case-insensitive, since we only want to
 * test recall of the word itself, not exact formatting.
 */
export function isCorrectAnswer(userAnswer, expected) {
  const normalise = (value) => (value ?? '').trim().toLocaleLowerCase();
  return normalise(userAnswer) === normalise(expected);
}

/**
 * Picks up to `count` random, non-repeating items from a list.
 * Extracted so the "shuffle and take 10" logic used to build a quiz
 * round can be tested deterministically instead of relying on Math.random.
 */
export function pickRandom(list, count, randomFn = Math.random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
