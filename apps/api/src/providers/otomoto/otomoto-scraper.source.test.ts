import { describe, expect, it } from 'vitest';
import type { ScrapingClient } from '../scraping/http-client.js';
import type { SearchCriteria } from '../types.js';
import { OtomotoScraperSource } from './otomoto-scraper.source.js';

async function requestedUrl(criteria: Partial<SearchCriteria>): Promise<URL> {
  let requested: URL | undefined;
  const data = JSON.stringify({ advertSearch: { totalCount: 0, edges: [] } });
  const html = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ data })}</script>`;
  const http = {
    fetchHtml: async (url: URL) => {
      requested = url;
      return html;
    },
  } as unknown as ScrapingClient;

  await new OtomotoScraperSource(http).search(criteria as SearchCriteria, {
    page: 1,
    pageSize: 32,
  });
  return requested!;
}

describe('Otomoto free-text query', () => {
  it('sends the phrase as search[q]', async () => {
    const url = await requestedUrl({ make: 'Volvo', query: ' r-design polestar ' });
    expect(url.searchParams.get('search[q]')).toBe('r-design polestar');
    expect(url.searchParams.get('search[filter_enum_make]')).toBe('volvo');
  });

  it.each([null, '', '  '])('omits it for %o', async (query) => {
    const url = await requestedUrl({ query });
    expect(url.searchParams.has('search[q]')).toBe(false);
  });
});
