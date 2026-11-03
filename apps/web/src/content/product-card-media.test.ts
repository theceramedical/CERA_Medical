import { describe, expect, it } from 'vitest';

import { productCardMedia } from './product-card-media.ts';
import { VERIFIED_PORTFOLIO_PRODUCTS } from './products-catalog.ts';

describe('catalogue card imagery', () => {
  it('provides explicitly labelled reference imagery for each approved portfolio entry', () => {
    for (const product of VERIFIED_PORTFOLIO_PRODUCTS) {
      expect(productCardMedia(product)).toMatchObject({ kind: 'laboratory-reference' });
      expect(productCardMedia(product)?.alt).toBeTruthy();
    }
  });

  it('prefers a supplied product image to a laboratory fallback', () => {
    expect(
      productCardMedia({ sku: 'CR-MOL-1021', title: 'Reagent', imageUrl: '/product-photo.jpg' }),
    ).toEqual({ src: '/product-photo.jpg', alt: 'Reagent', kind: 'product' });
  });

  it('normalizes SKUs and ignores empty image values', () => {
    expect(productCardMedia({ sku: ' cr-mol-1021 ', title: 'Reagent', imageUrl: ' ' })?.kind).toBe(
      'laboratory-reference',
    );
  });

  it('keeps reference labels when the API supplies the same laboratory image', () => {
    expect(
      productCardMedia({
        sku: 'CR-MOL-1021',
        title: 'Reagent',
        imageUrl: '/images/facility/molecular-bench.jpg',
      })?.kind,
    ).toBe('laboratory-reference');
    expect(
      productCardMedia({ sku: 'NEW', title: 'Reagent', imageUrl: '/images/facility/bench.jpg' })
        ?.kind,
    ).toBe('laboratory-reference');
  });

  it('does not invent an image for an unknown product', () => {
    expect(productCardMedia({ sku: 'NEW', title: 'Unknown product' })).toBeNull();
  });
});
