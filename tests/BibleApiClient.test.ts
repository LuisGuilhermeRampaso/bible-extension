import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BibleApiClient } from '../src/lib/api/BibleApiClient';

const json = (body: unknown) => new Response(JSON.stringify(body));
const requests = (mock: ReturnType<typeof vi.fn>) => mock.mock.calls.map(([url]) => String(url));

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

describe('getChapterVerses', () => {
  it('reads the bundled file and keeps the verse numbers when one is missing', async () => {
    fetchMock.mockResolvedValue(json([['First', '', 'Third']]));

    const { verses } = await new BibleApiClient().getChapterVerses('kjv', 'GEN', 1);

    expect(verses.map((verse) => [verse.verse, verse.text])).toEqual([[1, 'First'], [3, 'Third']]);
    expect(requests(fetchMock)).toEqual(['/data/kjv/GEN.json']);
  });

  it('reads each book file only once', async () => {
    fetchMock.mockImplementation(async () => json([['One'], ['Two']]));
    const client = new BibleApiClient();

    await client.getChapterVerses('kjv', 'GEN', 1);
    await client.getChapterVerses('kjv', 'GEN', 2);

    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('uses the API when the bundled file cannot be read', async () => {
    fetchMock.mockImplementation(async (url: string) =>
      url.startsWith('/data/') ? new Response('', { status: 404 }) : json({ verses: [{ verse: 1, text: 'Online' }] }),
    );

    const { verses } = await new BibleApiClient().getChapterVerses('kjv', 'GEN', 1);

    expect(verses).toEqual([{ verse: 1, text: 'Online' }]);
    expect(requests(fetchMock)).toEqual(['/data/kjv/GEN.json', 'https://bible-api.com/data/kjv/GEN/1']);
  });

  it('tries once more after a server error', async () => {
    fetchMock
      .mockResolvedValueOnce(new Response('', { status: 404 }))
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(json({ verses: [] }));

    await expect(new BibleApiClient().getChapterVerses('kjv', 'GEN', 1)).resolves.toEqual({ verses: [] });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
