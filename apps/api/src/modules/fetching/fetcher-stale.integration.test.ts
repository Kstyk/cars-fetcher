import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { eq } from 'drizzle-orm';
import { authHeader, getApp, registerUser } from '../../../test/helpers.js';
import { db } from '../../db/client.js';
import { listings } from '../../db/schema.js';
import { getSource } from '../../providers/registry.js';
import type { NormalizedListing } from '../../providers/types.js';
import { runGroup } from './fetcher.service.js';

let app: Express;

beforeAll(async () => {
  app = await getApp();
});

afterEach(() => {
  vi.restoreAllMocks();
});

const item = (externalId: string): NormalizedListing => ({
  provider: 'autoplac',
  externalId,
  url: `https://example.com/${externalId}`,
  title: `Lexus IS ${externalId}`,
  make: 'Lexus',
  model: 'IS',
  currency: 'PLN',
  sellerType: 'dealer',
  raw: {},
});

/** Only the marketplace is replaced; ingest and the database are real. */
function marketplaceReturns(items: NormalizedListing[], hasNextPage: boolean) {
  vi.spyOn(getSource('autoplac'), 'search').mockImplementation(async (_criteria, { page }) => ({
    items,
    page,
    pageSize: 24,
    hasNextPage,
  }));
}

/**
 * Regression: a run cut short by FETCH_MAX_PAGES used to archive everything
 * beyond the last fetched page as sold.
 */
describe('a listing missing from a run', () => {
  it.each([
    { name: 'stays for sale when the page limit cut the run short', visible: true, hasNextPage: true, sold: false },
    { name: 'stays for sale when a page is empty but more follow', visible: false, hasNextPage: true, sold: false },
    { name: 'is archived once every page was read', visible: true, hasNextPage: false, sold: true },
  ])('$name', async ({ visible, hasNextPage, sold }) => {
    const user = await registerUser(app);
    const { body: group } = await request(app)
      .post('/api/filter-groups')
      .set(...authHeader(user))
      .send({ name: 'Stale test' });
    await request(app)
      .post(`/api/filter-groups/${group.id}/filters`)
      .set(...authHeader(user))
      .send({ provider: 'autoplac', make: 'Lexus', model: 'IS' })
      .expect(201);

    const missing = item(`missing-${user.userId}`);
    const other = item(`other-${user.userId}`);

    marketplaceReturns([missing, other], false);
    await runGroup(group.id, user.userId);

    marketplaceReturns(visible ? [other] : [], hasNextPage);
    const run = await runGroup(group.id, user.userId);
    expect(run.filters[0]?.status).toBe('success');

    const [row] = await db
      .select()
      .from(listings)
      .where(eq(listings.externalId, missing.externalId));
    expect(row).toMatchObject({ isActive: !sold, isArchived: sold });
  });
});
