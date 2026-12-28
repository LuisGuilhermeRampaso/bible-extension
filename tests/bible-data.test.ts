import { describe, expect, it } from 'vitest';
import { CHAPTER_COUNTS } from '../src/lib/domain/canon';
import { buildCorpus, fold, searchVerses } from '../src/lib/domain/search';
import { VERSIONS } from '../src/lib/domain/versions';
import { readBible } from './bundledBible';

const bundled = VERSIONS.filter((version) => version.bundled).map((version) => version.id);

describe.each(bundled)('bundled text: %s', (version) => {
  const books = readBible(version);

  it('has the expected number of chapters in all 66 books', () => {
    const counts = Object.fromEntries(books.map((book) => [book.id, book.chapters.length]));
    expect(counts).toEqual(CHAPTER_COUNTS);
  });

  it('has text in every chapter', () => {
    const empty = books.flatMap((book) =>
      book.chapters.flatMap((verses, i) => (verses.some(Boolean) ? [] : [`${book.id} ${i + 1}`])),
    );
    expect(empty).toEqual([]);
  });

  it('keeps its length when folded, so highlights are never shifted', () => {
    const shifted = books.flatMap((book) => book.chapters.flat().filter((text) => fold(text).length !== text.length));
    expect(shifted).toEqual([]);
  });
});

it('finds John 3:16 by its words in the bundled KJV', () => {
  const { hits } = searchVerses(buildCorpus(readBible('kjv')), 'God so loved the world');
  expect(hits.map((hit) => `${hit.bookId} ${hit.chapter}:${hit.verse}`)).toEqual(['JHN 3:16']);
});
