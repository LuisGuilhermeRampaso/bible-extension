import { describe, expect, it } from 'vitest';
import { BOOK_ORDER, getBookName } from '../src/lib/domain/canon';
import { parseReference } from '../src/lib/domain/search';

describe('parseReference', () => {
  it.each([
    ['Jo 3:16', { bookId: 'JHN', chapter: 3, verseStart: 16 }],
    ['joão 3 16', { bookId: 'JHN', chapter: 3, verseStart: 16 }],
    ['jo 3.16', { bookId: 'JHN', chapter: 3, verseStart: 16 }],
    ['jo 3v16', { bookId: 'JHN', chapter: 3, verseStart: 16 }],
    ['gn 1:1-5', { bookId: 'GEN', chapter: 1, verseStart: 1, verseEnd: 5 }],
    ['1co 13', { bookId: '1CO', chapter: 13 }],
    ['1 Coríntios 13', { bookId: '1CO', chapter: 13 }],
    ['sl 23', { bookId: 'PSA', chapter: 23 }],
    ['Song of Songs 2', { bookId: 'SNG', chapter: 2 }],
    ['  APOCALIPSE  ', { bookId: 'REV' }],
  ])('reads "%s"', (input, expected) => {
    expect(parseReference(input)).toEqual(expected);
  });

  it('tells Jó (Job) from Jo (John) by the accent', () => {
    expect(parseReference('Jó 1')?.bookId).toBe('JOB');
    expect(parseReference('Jo 1')?.bookId).toBe('JHN');
    expect(parseReference('João 1')?.bookId).toBe('JHN');
  });

  it('completes a name only when a single book matches', () => {
    expect(parseReference('apoc 1')?.bookId).toBe('REV');
    expect(parseReference('mar 1')?.bookId).toBe('MRK');
    expect(parseReference('cor 1')).toBeNull();
  });

  it.each(['', 'amor', 'deus amou o mundo', '3:16', 'xyz 1'])('returns null for "%s"', (input) => {
    expect(parseReference(input)).toBeNull();
  });

  it.each(['pt-br', 'en', 'es'] as const)('finds all 66 books by their full name in %s', (language) => {
    const found = BOOK_ORDER.map((id) => parseReference(`${getBookName(id, language)} 1`)?.bookId);
    expect(found).toEqual(BOOK_ORDER);
  });
});
