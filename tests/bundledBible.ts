import { readFileSync } from 'node:fs';
import { BOOK_ORDER } from '../src/lib/domain/canon';

const DATA = new URL('../public/data/', import.meta.url);

/** Reads a book exactly as it ships in the extension: chapters[chapter - 1][verse - 1]. */
export function readBook(version: string, bookId: string): string[][] {
  return JSON.parse(readFileSync(new URL(`${version}/${bookId}.json`, DATA), 'utf8'));
}

export function readBible(version: string) {
  return BOOK_ORDER.map((id) => ({ id, chapters: readBook(version, id) }));
}
