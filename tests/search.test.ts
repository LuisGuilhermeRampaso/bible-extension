import { describe, expect, it } from 'vitest';
import { buildCorpus, fold, searchVerses } from '../src/lib/domain/search';

const corpus = buildCorpus([
  {
    id: 'JHN',
    chapters: [
      ['No princípio era o Verbo', 'Porque Deus amou o mundo', ''],
      ['Os amores de Deus', 'E clamaram a ele'],
    ],
  },
]);

const references = (query: string, limit?: number) =>
  searchVerses(corpus, query, limit).hits.map((hit) => `${hit.chapter}:${hit.verse}`);

const highlighted = (query: string) =>
  searchVerses(corpus, query).hits.map((hit) => hit.ranges.map(([from, to]) => hit.text.slice(from, to)));

describe('searchVerses', () => {
  it('ignores accents and letter case', () => {
    expect(references('PRINCIPIO')).toEqual(['1:1']);
    expect(highlighted('principio')).toEqual([['princípio']]);
  });

  it('matches the start of a word, not the middle', () => {
    expect(references('amo')).toEqual(['1:2', '2:1']);
    expect(references('lamaram')).toEqual([]);
  });

  it('needs every term, in any order', () => {
    expect(references('mundo deus')).toEqual(['1:2']);
    expect(references('mundo verbo')).toEqual([]);
  });

  it('treats a short term as a whole word, unless it is still being typed', () => {
    expect(references('am ')).toEqual([]);
    expect(references('deus am')).toEqual(['1:2', '2:1']);
  });

  it('joins highlights that overlap', () => {
    expect(highlighted('deus amou amo')).toEqual([['Deus', 'amou']]);
  });

  it('counts every match, even past the limit', () => {
    const result = searchVerses(corpus, 'deus', 1);
    expect(result.hits).toHaveLength(1);
    expect(result.total).toBe(2);
  });

  it('finds nothing for a blank query', () => {
    expect(searchVerses(corpus, '   ')).toEqual({ hits: [], total: 0 });
  });
});

describe('fold', () => {
  it('keeps the length, so highlights line up with the original text', () => {
    const text = 'Ação, coração e ÊXODO';
    expect(fold(text)).toBe('acao, coracao e exodo');
    expect(fold(text)).toHaveLength(text.length);
  });
});
