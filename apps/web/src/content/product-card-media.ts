import type { CatalogProduct } from './products-catalog.ts';

export interface ProductCardMedia {
  readonly src: string;
  readonly alt: string;
  readonly kind: 'product' | 'laboratory-reference';
}

/** Existing laboratory photographs, not photographs of the named products or their packaging. */
const REFERENCES: Readonly<Record<string, ProductCardMedia>> = {
  'CR-CEL-3091': {
    src: '/images/products/cell-imaging.jpg',
    alt: 'Laboratory microscopy workstation with an imaging display.',
    kind: 'laboratory-reference',
  },
  'CR-MOL-1021': {
    src: '/images/facility/molecular-bench.jpg',
    alt: 'Labelled sample tubes, pipettes and reagents on a molecular research bench.',
    kind: 'laboratory-reference',
  },
  'CR-MOL-2045': {
    src: '/images/products/tube-preparation.jpg',
    alt: 'Capped laboratory tubes held on a sample preparation mixer.',
    kind: 'laboratory-reference',
  },
  'CR-MOL-3012': {
    src: '/images/products/sample-tubes.jpg',
    alt: 'Blue-capped sample tubes arranged inside a laboratory centrifuge.',
    kind: 'laboratory-reference',
  },
  'CR-PRE-5510': {
    src: '/images/products/weighed-reagent.jpg',
    alt: 'Open laboratory reagent container with a weighing spatula.',
    kind: 'laboratory-reference',
  },
  'CR-REG-1180': {
    src: '/images/products/tube-preparation.jpg',
    alt: 'Capped sample tubes on a laboratory preparation bench.',
    kind: 'laboratory-reference',
  },
};

export function productCardMedia(
  product: Pick<CatalogProduct, 'sku' | 'title' | 'imageUrl'>,
): ProductCardMedia | null {
  const imageUrl = product.imageUrl?.trim();
  if (imageUrl) {
    // A reference image does not become a product photograph just because the API returns it.
    const reference = Object.values(REFERENCES).find((media) => media.src === imageUrl);
    if (reference) return reference;
    return {
      src: imageUrl,
      alt: product.title,
      kind: imageUrl.startsWith('/images/facility/') ? 'laboratory-reference' : 'product',
    };
  }
  return REFERENCES[product.sku.trim().toUpperCase()] ?? null;
}
