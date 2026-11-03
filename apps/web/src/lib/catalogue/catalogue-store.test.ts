import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { VERIFIED_PORTFOLIO_PRODUCTS } from '../../content/products-catalog.ts';

import { mergePublishedCatalogue, type CatalogueEntry } from './catalogue-store.ts';
import { draftFromCatalogProduct } from './product-draft.ts';

function entryFor(sku: string, status: 'draft' | 'published'): CatalogueEntry {
  const product = VERIFIED_PORTFOLIO_PRODUCTS.find((candidate) => candidate.sku === sku);
  if (product === undefined) throw new Error(`Unknown fixture SKU ${sku}`);
  const draft = draftFromCatalogProduct(product);
  return {
    sku,
    draft,
    published: status === 'published' ? draft : null,
    status,
    displayOrder: 0,
    updatedAt: 1,
    publishedAt: status === 'published' ? 1 : null,
  };
}

describe('published catalogue merge', () => {
  it('falls back to the approved code catalogue when the editor has no rows', () => {
    const merged = mergePublishedCatalogue([], new Set());
    expect(merged.map((product) => product.sku).sort()).toEqual(
      VERIFIED_PORTFOLIO_PRODUCTS.map((product) => product.sku).sort(),
    );
    expect(merged.every((product) => product.price === 'Price on enquiry')).toBe(true);
  });

  it('serves an edited published snapshot instead of the code copy', () => {
    const entry = entryFor('CR-MOL-1021', 'published');
    const merged = mergePublishedCatalogue(
      [{ ...entry, published: { ...entry.published!, title: 'Edited title' } }],
      new Set(),
    );
    expect(merged.find((product) => product.sku === 'CR-MOL-1021')?.title).toBe('Edited title');
    expect(merged).toHaveLength(VERIFIED_PORTFOLIO_PRODUCTS.length);
  });

  it('hides an unpublished product rather than resurrecting the code copy', () => {
    const merged = mergePublishedCatalogue([entryFor('CR-MOL-1021', 'draft')], new Set());
    expect(merged.some((product) => product.sku === 'CR-MOL-1021')).toBe(false);
  });

  it('keeps a never-seeded product visible alongside edited rows', () => {
    const merged = mergePublishedCatalogue([entryFor('CR-MOL-1021', 'published')], new Set());
    expect(merged).toHaveLength(VERIFIED_PORTFOLIO_PRODUCTS.length);
  });

  it('includes a product the editor added and published', () => {
    const draft = {
      sku: 'CR-NEW-1',
      title: 'Added product',
      description: 'Added in the editor.',
      category: 'reagents' as const,
      categoryLabel: 'Molecular Reagents',
      packLabel: '10 ml',
      specs: [] as string[],
      priceMinor: 50_000,
      availability: 'in_stock' as const,
      imageUrl: null,
      imageAlt: null,
      isMouseModel: false,
      bsl: null,
    };
    const added: CatalogueEntry = {
      sku: 'CR-NEW-1',
      draft,
      published: draft,
      status: 'published',
      displayOrder: 10,
      updatedAt: 1,
      publishedAt: 1,
    };
    const merged = mergePublishedCatalogue([added], new Set(['cr-new-1']));
    const product = merged.find((candidate) => candidate.sku === 'CR-NEW-1');
    expect(product?.title).toBe('Added product');
    expect(product?.price).toBe('PKR 500');
  });
});
