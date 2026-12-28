import { describe, expect, it } from 'vitest';
import { formatCopyPayload, formatVerseRanges } from '../src/lib/domain/reference';

describe('formatVerseRanges', () => {
  it.each([
    [[16], '16'],
    [[16, 17, 18, 20], '16–18, 20'],
    [[3, 1, 2, 2], '1–3'],
  ])('writes %j as %s', (verses, expected) => {
    expect(formatVerseRanges(verses)).toBe(expected);
  });
});

it('copies the verses in order, followed by the reference', () => {
  const text = formatCopyPayload({
    book: 'João',
    chapter: 3,
    version: 'JFA',
    verses: [{ verse: 17, text: ' Second. ' }, { verse: 16, text: 'First.' }],
  });
  expect(text).toBe('"First. Second."\nJoão 3:16–17 (JFA)');
});
