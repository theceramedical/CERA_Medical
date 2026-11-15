import { describe, expect, it } from 'vitest';

import { VERIFIED_PORTFOLIO_PRODUCTS } from '../../content/products-catalog.ts';

import {
  draftFromCatalogProduct,
  draftToCatalogProduct,
  emptyProductDraft,
  isDraftPublishable,
  parseProductDraft,
  priceInputToMinor,
  priceMinorToInput,
  type ProductDraft,
} from './product-draft.ts';

const validDraft = {
  sku: 'CR-MOL-4001',
  title: 'Test reagent',
  description: 'A reagent used in a test.',
  category: 'reagents',
  categoryLabel: 'Molecular Reagents',
  packLabel: '100 reactions',
  specs: ['Sterile', 'RNase free'],
  priceMinor: 125_000,
  availability: 'in_stock',
  imageUrl: '/media/catalogue/cr-mol-4001/test.jpg',
  imageAlt: 'A box of test reagent',
  isMouseModel: false,
  bsl: '1',
} as const;

describe('product draft validation', () => {
  it('accepts a complete draft', () => {
    expect(parseProductDraft(JSON.stringify(validDraft))).toEqual(validDraft);
  });

  it('normalizes the SKU and rejects characters that would break a URL', () => {
    expect(parseProductDraft(JSON.stringify({ ...validDraft, sku: ' cr-mol-4001 ' }))?.sku).toBe(
      'CR-MOL-4001',
    );
    expect(parseProductDraft(JSON.stringify({ ...validDraft, sku: 'CR MOL/1' }))).toBeNull();
  });

  it('requires a title and a known category, but lets a draft start without copy', () => {
    expect(parseProductDraft(JSON.stringify({ ...validDraft, title: '  ' }))).toBeNull();
    expect(parseProductDraft(JSON.stringify({ ...validDraft, description: '' }))?.description).toBe(
      '',
    );
    expect(parseProductDraft(JSON.stringify({ ...validDraft, category: 'wellness' }))).toBeNull();
  });

  it('rejects more than twelve specifications and unknown availability', () => {
    expect(
      parseProductDraft(
        JSON.stringify({ ...validDraft, specs: Array.from({ length: 13 }, (_, i) => `Spec ${i}`) }),
      ),
    ).toBeNull();
    expect(parseProductDraft(JSON.stringify({ ...validDraft, availability: 'soon' }))).toBeNull();
  });

  it('survives malformed JSON without throwing', () => {
    expect(parseProductDraft('{not json')).toBeNull();
    expect(parseProductDraft('null')).toBeNull();
  });

  it('can read back the empty draft that a new product starts with', () => {
    const draft = emptyProductDraft('CR-NEW-2', 'A new product');
    expect(parseProductDraft(JSON.stringify(draft))).toEqual(draft);
  });
});

describe('publish readiness', () => {
  it('needs finished copy, not just a title', () => {
    expect(isDraftPublishable(validDraft as ProductDraft)).toBe(true);
    expect(isDraftPublishable(emptyProductDraft('CR-NEW-2', 'A new product'))).toBe(false);
  });
});

describe('price input', () => {
  it('converts rupees to minor units and back', () => {
    expect(priceInputToMinor('1250')).toBe(125_000);
    expect(priceInputToMinor('1,250.50')).toBe(125_050);
    expect(priceMinorToInput(125_050)).toBe('1250.50');
  });

  it('treats blank as price on enquiry', () => {
    expect(priceInputToMinor('  ')).toBeNull();
    expect(priceMinorToInput(null)).toBe('');
  });

  it('rejects values that are not money', () => {
    expect(priceInputToMinor('12.345')).toBeNull();
    expect(priceInputToMinor('-5')).toBeNull();
    expect(priceInputToMinor('abc')).toBeNull();
  });
});

describe('draft projection', () => {
  it('shows a formatted price only when one is set', () => {
    const priced = draftToCatalogProduct(validDraft, { checkoutEnabled: false });
    expect(priced.price).toBe('PKR 1,250');
    expect(priced.checkoutEnabled).toBe(false);
    expect(priced.inStock).toBe(true);

    const enquiry = draftToCatalogProduct(
      { ...(validDraft as ProductDraft), priceMinor: null, availability: 'on_enquiry' },
      { checkoutEnabled: false },
    );
    expect(enquiry.price).toBe('Price on enquiry');
    expect(enquiry.listPriceMinor).toBeNull();
    expect(enquiry.inStock).toBeNull();
  });

  it('never opens checkout while the gate is off', () => {
    expect(
      draftToCatalogProduct(validDraft as ProductDraft, { checkoutEnabled: true }).checkoutEnabled,
    ).toBe(true);
    expect(
      draftToCatalogProduct(validDraft as ProductDraft, { checkoutEnabled: false }).checkoutEnabled,
    ).toBe(false);
  });

  it('round-trips every approved product without losing its copy', () => {
    for (const product of VERIFIED_PORTFOLIO_PRODUCTS) {
      const draft = draftFromCatalogProduct(product);
      const projected = draftToCatalogProduct(draft, { checkoutEnabled: false });
      expect(projected.title).toBe(product.title);
      expect(projected.description).toBe(product.description);
      expect(projected.specs).toEqual(product.specs);
      expect(projected.categoryLabel).toBe(product.categoryLabel);
    }
  });

  it('starts a new product as an enquiry-only draft', () => {
    const draft = emptyProductDraft('CR-NEW-1', 'New product');
    expect(draft.priceMinor).toBeNull();
    expect(draft.availability).toBe('on_enquiry');
    expect(draft.imageUrl).toBeNull();
  });
});
