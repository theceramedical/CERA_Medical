import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { VERIFIED_PORTFOLIO_PRODUCTS } from '../../content/products-catalog.ts';
import { draftFromCatalogProduct } from '../catalogue/product-draft.ts';

import { getCloudflarePublicProduct, listCloudflarePublicProducts } from './catalogue.ts';

import type { D1Database, D1Statement } from './runtime.ts';

interface CatalogueRow {
  readonly sku: string;
  readonly draftJson: string;
  readonly publishedJson: string | null;
  readonly status: string;
  readonly displayOrder: number;
  readonly updatedAt: number | null;
  readonly publishedAt: number | null;
}

function rowFor(sku: string, overrides: { priceMinor?: number | null } = {}): CatalogueRow {
  const product = VERIFIED_PORTFOLIO_PRODUCTS.find((candidate) => candidate.sku === sku);
  if (product === undefined) throw new Error(`Unknown fixture SKU ${sku}`);
  const draft = {
    ...draftFromCatalogProduct(product),
    ...(overrides.priceMinor === undefined ? {} : { priceMinor: overrides.priceMinor }),
  };
  const json = JSON.stringify(draft);
  return {
    sku,
    draftJson: json,
    publishedJson: json,
    status: 'published',
    displayOrder: 0,
    updatedAt: 1,
    publishedAt: 1,
  };
}

function database(rows: readonly CatalogueRow[], enabledSkus: readonly string[] = []): D1Database {
  function statementFor(query: string): D1Statement {
    const enabledQuery = query.includes('commerce_products');
    const statement = {
      bind(..._values: unknown[]) {
        return statement;
      },
      all<Row>() {
        return Promise.resolve({
          results: (enabledQuery ? enabledSkus.map((sku) => ({ sku })) : [...rows]) as Row[],
        });
      },
      first<Row>() {
        return Promise.resolve((rows[0] ?? null) as Row | null);
      },
      run() {
        return Promise.resolve({});
      },
    };
    return statement;
  }
  return {
    prepare: statementFor,
    batch: <T extends D1Statement[]>(_statements: T) => Promise.reject(new Error('unused')),
  };
}

describe('Cloudflare D1 catalogue projection', () => {
  it('projects the published snapshot and keeps checkout behind both gates', async () => {
    const db = database([rowFor('CR-MOL-1021', { priceMinor: 61_250 })], ['cr-mol-1021']);

    await expect(getCloudflarePublicProduct(db, 'CR-MOL-1021', true)).resolves.toMatchObject({
      sku: 'CR-MOL-1021',
      listPriceMinor: 61_250,
      displayPrice: 'PKR 612.5',
      checkoutEnabled: true,
      enquiryEnabled: true,
    });
    await expect(getCloudflarePublicProduct(db, 'CR-MOL-1021', false)).resolves.toMatchObject({
      checkoutEnabled: false,
    });
  });

  it('does not enable checkout for a SKU the operator has not enabled', async () => {
    const db = database([rowFor('CR-MOL-1021', { priceMinor: 60_000 })], []);

    await expect(getCloudflarePublicProduct(db, 'CR-MOL-1021', true)).resolves.toMatchObject({
      checkoutEnabled: false,
      enquiryEnabled: true,
    });
  });

  it('keeps a priced product on enquiry while checkout is off', async () => {
    const db = database([rowFor('CR-MOL-1021', { priceMinor: 60_000 })], ['cr-mol-1021']);

    const product = await getCloudflarePublicProduct(db, 'CR-MOL-1021', false);

    expect(product).toMatchObject({ displayPrice: 'PKR 600', checkoutEnabled: false });
  });

  it('falls back to the approved code catalogue when the editor has no rows', async () => {
    const products = await listCloudflarePublicProducts(database([]), true);
    const product = products.find((candidate) => candidate.sku === 'CR-MOL-1021');

    expect(product).toMatchObject({
      listPriceMinor: null,
      displayPrice: null,
      checkoutEnabled: false,
      enquiryEnabled: true,
    });
    expect(products).toHaveLength(VERIFIED_PORTFOLIO_PRODUCTS.length);
  });

  it('returns null for a SKU outside the approved catalogue', async () => {
    await expect(getCloudflarePublicProduct(database([]), 'MISSING-SKU', true)).resolves.toBeNull();
  });
});
