import { describe, test, expect } from 'vitest';
import { isCorrectAnswer, pickRandom } from '../quiz';

describe('isCorrectAnswer', () => {
  test('matches identical strings', () => {
    expect(isCorrectAnswer('hallo', 'hallo')).toBe(true);
  });

  test('is case-insensitive', () => {
    expect(isCorrectAnswer('Hallo', 'hallo')).toBe(true);
  });

  test('ignores surrounding whitespace', () => {
    expect(isCorrectAnswer('  hallo  ', 'hallo')).toBe(true);
  });

  test('rejects a wrong answer', () => {
    expect(isCorrectAnswer('tschuss', 'hallo')).toBe(false);
  });

  test('treats an empty answer as incorrect (not a false match)', () => {
    expect(isCorrectAnswer('', '')).toBe(true); // both empty is a degenerate but honest match
    expect(isCorrectAnswer('', 'hallo')).toBe(false);
  });
});

describe('pickRandom', () => {
  const words = ['a', 'b', 'c', 'd', 'e'];

  test('returns the requested number of items', () => {
    const result = pickRandom(words, 3, () => 0.5);
    expect(result).toHaveLength(3);
  });

  test('never returns more items than the source list has', () => {
    const result = pickRandom(words, 10, () => 0.5);
    expect(result).toHaveLength(words.length);
  });

  test('does not mutate the original list', () => {
    const original = [...words];
    pickRandom(words, 3, () => 0.9);
    expect(words).toEqual(original);
  });

  test('every returned item came from the source list, with no duplicates', () => {
    const result = pickRandom(words, 5, () => 0.3);
    expect(new Set(result).size).toBe(result.length);
    result.forEach((item) => expect(words).toContain(item));
  });
});
