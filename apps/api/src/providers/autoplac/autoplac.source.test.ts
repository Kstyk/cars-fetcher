import { describe, expect, it } from 'vitest';
import type { ScrapingClient } from '../scraping/http-client.js';
import type { SearchCriteria } from '../types.js';
import { AutoplacSource } from './autoplac.source.js';

/** Vocabulary as autoplac.pl served it on 2026-12-25. */
function sourceWith(offers: Array<Record<string, unknown>>): AutoplacSource {
  const offerList = offers.map((offer, index) => ({
    offer: { id: index + 1, webUrl: `/oferta/${index + 1}`, brand: 'Volvo', ...offer },
  }));
  const state = JSON.stringify({ search: { body: { offerCount: offers.length, offerList } } });
  const html = `<script type="application/json">${state.replace(/"/g, '&q;')}</script>`;
  return new AutoplacSource({ fetchHtml: async () => html } as unknown as ScrapingClient);
}

const search = async (offers: Array<Record<string, unknown>>, criteria = {}) =>
  (await sourceWith(offers).search(criteria as SearchCriteria, { page: 1, pageSize: 24 })).items;

describe('autoplac vocabulary', () => {
  it.each([
    ['fuelType', { fuelType: 'DIESEL_HYBRID' }, 'hybrid'],
    ['fuelType', { fuelType: 'EV' }, 'electric'],
    ['gearbox', { transmissionTypeText: 'Automat' }, 'automatic'],
    ['gearbox', { transmissionTypeText: 'Manualna' }, 'manual'],
    ['driveType', { driveTypeText: 'Napęd na przednią oś' }, 'fwd'],
    ['driveType', { driveTypeText: 'Napęd na tylną oś' }, 'rwd'],
    ['driveType', { driveTypeText: '4x4' }, 'awd'],
    ['bodyType', { bodyType: 'PICK_UP' }, 'pickup'],
    ['bodyType', { bodyType: 'CROSSOVER' }, 'suv'],
    ['bodyType', { bodyType: 'LIFTBACK' }, 'hatchback'],
  ])('maps %s from %o to %s', async (field, offer, expected) => {
    const [item] = await search([offer]);
    expect(item).toHaveProperty(field, expected);
  });

  it('filters by drive type but keeps offers that do not state it', async () => {
    const items = await search(
      [{ driveTypeText: '4x4' }, { driveTypeText: 'Napęd na tylną oś' }, {}],
      { driveTypes: ['awd'] },
    );
    expect(items.map((item) => item.externalId)).toEqual(['1', '3']);
  });
});
