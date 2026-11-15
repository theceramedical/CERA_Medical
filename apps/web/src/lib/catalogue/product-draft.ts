import { productCardMedia } from '../../content/product-card-media.ts';

import type { CatalogProduct, ProductCategory } from '../../content/products-catalog.ts';

/**
 * The editorial shape of a catalogue entry.
 *
 * It is stored as JSON in D1 rather than as columns so the editor can grow without
 * a migration for every new field. Everything that the public catalogue renders is
 * here, which keeps one validation path for drafts and published snapshots.
 */
export const PRODUCT_AVAILABILITIES = ['in_stock', 'out_of_stock', 'on_enquiry'] as const;
export type ProductAvailability = (typeof PRODUCT_AVAILABILITIES)[number];

export const PRODUCT_CATEGORY_IDS = ['catalogue', 'reagents', 'preclinical'] as const;

const SKU_PATTERN = /^[A-Za-z0-9-]{1,64}$/;

export interface ProductDraft {
  readonly sku: string;
  readonly title: string;
  readonly description: string;
  readonly category: ProductCategory;
  readonly categoryLabel: string;
  readonly packLabel: string;
  readonly specs: readonly string[];
  readonly priceMinor: number | null;
  readonly availability: ProductAvailability;
  readonly imageUrl: string | null;
  readonly imageAlt: string | null;
  readonly isMouseModel: boolean;
  readonly bsl: '1' | '2' | null;
}

export const PRODUCT_AVAILABILITY_LABELS: Readonly<Record<ProductAvailability, string>> = {
  in_stock: 'In stock',
  out_of_stock: 'Out of stock',
  on_enquiry: 'Price and availability on enquiry',
};

export function normalizeSku(value: string): string | null {
  const sku = value.trim().toUpperCase();
  return SKU_PATTERN.test(sku) ? sku : null;
}

export function isProductCategory(value: string): value is ProductCategory {
  return (PRODUCT_CATEGORY_IDS as readonly string[]).includes(value);
}

export function isProductAvailability(value: string): value is ProductAvailability {
  return (PRODUCT_AVAILABILITIES as readonly string[]).includes(value);
}

function bounded(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > max ? null : trimmed;
}

/**
 * Validates an untrusted object into a draft. Returns `null` rather than throwing so
 * a malformed row degrades to "not in the catalogue" instead of failing a page.
 */
export function parseProductDraftInput(input: unknown): ProductDraft | null {
  if (typeof input !== 'object' || input === null) return null;
  const value = input as Record<string, unknown>;

  const sku = typeof value.sku === 'string' ? normalizeSku(value.sku) : null;
  const title = bounded(value.title, 200);
  const description = bounded(value.description, 4000);
  const category = typeof value.category === 'string' ? value.category : '';
  const categoryLabel = bounded(value.categoryLabel, 80);
  const packLabel = bounded(value.packLabel, 120);
  const availability = typeof value.availability === 'string' ? value.availability : '';
  const imageUrl = value.imageUrl === null ? null : bounded(value.imageUrl, 500);
  const imageAlt = value.imageAlt === null ? null : bounded(value.imageAlt, 300);
  const priceMinor =
    value.priceMinor === null
      ? null
      : typeof value.priceMinor === 'number' &&
          Number.isInteger(value.priceMinor) &&
          value.priceMinor >= 0 &&
          value.priceMinor <= 100_000_000
        ? value.priceMinor
        : undefined;
  const specs = Array.isArray(value.specs)
    ? value.specs
        .map((spec) => bounded(spec, 200))
        .filter((spec): spec is string => spec !== null && spec.length > 0)
    : null;

  if (
    sku === null ||
    title === null ||
    title.length === 0 ||
    // A new draft starts with no description. It is allowed to stay incomplete
    // while it is a draft; publishing is what requires finished copy.
    description === null ||
    !isProductCategory(category) ||
    categoryLabel === null ||
    categoryLabel.length === 0 ||
    packLabel === null ||
    !isProductAvailability(availability) ||
    priceMinor === undefined ||
    specs === null ||
    specs.length > 12 ||
    typeof value.isMouseModel !== 'boolean' ||
    (value.bsl !== null && value.bsl !== '1' && value.bsl !== '2')
  ) {
    return null;
  }

  return {
    sku,
    title,
    description,
    category,
    categoryLabel,
    packLabel,
    specs,
    priceMinor,
    availability,
    imageUrl: imageUrl === '' ? null : imageUrl,
    imageAlt: imageAlt === '' ? null : imageAlt,
    isMouseModel: value.isMouseModel,
    bsl: value.bsl,
  };
}

/** Turns stored JSON into a validated draft, or `null` when the row is unreadable. */
export function parseProductDraft(raw: string): ProductDraft | null {
  try {
    return parseProductDraftInput(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function draftToCatalogProduct(
  draft: ProductDraft,
  options: { readonly checkoutEnabled: boolean },
): CatalogProduct {
  return {
    sku: draft.sku,
    category: draft.category,
    categoryLabel: draft.categoryLabel,
    title: draft.title,
    description: draft.description,
    specs: [...draft.specs],
    packLabel: draft.packLabel,
    listPriceMinor: draft.priceMinor,
    checkoutEnabled: options.checkoutEnabled && draft.priceMinor !== null,
    price: draft.priceMinor === null ? 'Price on enquiry' : formatPrice(draft.priceMinor),
    ...(draft.bsl === null ? {} : { bsl: draft.bsl }),
    inStock:
      draft.availability === 'in_stock'
        ? true
        : draft.availability === 'out_of_stock'
          ? false
          : null,
    fulfillment: 'physical',
    ...(draft.imageUrl === null ? {} : { imageUrl: draft.imageUrl }),
    ...(draft.isMouseModel ? { isMouseModel: true } : {}),
  };
}

/** Seeds the editor from the catalogue that shipped in code, so nothing starts blank. */
export function draftFromCatalogProduct(product: CatalogProduct): ProductDraft {
  const media = productCardMedia(product);
  return {
    sku: product.sku,
    title: product.title,
    description: product.description,
    category: product.category,
    categoryLabel: product.categoryLabel,
    packLabel: product.packLabel,
    specs: [...product.specs],
    priceMinor: product.listPriceMinor,
    availability:
      product.inStock === true
        ? 'in_stock'
        : product.inStock === false
          ? 'out_of_stock'
          : 'on_enquiry',
    imageUrl: product.imageUrl ?? media?.src ?? null,
    imageAlt: product.imageUrl === undefined && media !== null ? media.alt : null,
    isMouseModel: product.isMouseModel === true,
    bsl: product.bsl ?? null,
  };
}

/**
 * A draft can be half-written; a published product cannot. The public catalogue
 * renders the description and the title, so publishing without them would put an
 * empty card in front of customers.
 */
export function isDraftPublishable(draft: ProductDraft): boolean {
  return draft.title.trim().length > 0 && draft.description.trim().length > 0;
}

export function emptyProductDraft(sku: string, title: string): ProductDraft {
  return {
    sku,
    title,
    description: '',
    category: 'reagents',
    categoryLabel: 'Molecular Reagents',
    packLabel: '',
    specs: [],
    priceMinor: null,
    availability: 'on_enquiry',
    imageUrl: null,
    imageAlt: null,
    isMouseModel: false,
    bsl: null,
  };
}

/** Rupees, not minor units, for the editor field. */
export function priceMinorToInput(priceMinor: number | null): string {
  return priceMinor === null ? '' : (priceMinor / 100).toFixed(2);
}

export function priceInputToMinor(value: string): number | null {
  const trimmed = value.trim().replaceAll(',', '');
  if (trimmed.length === 0) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const minor = Math.round(Number(trimmed) * 100);
  return Number.isSafeInteger(minor) ? minor : null;
}

function formatPrice(priceMinor: number): string {
  return `PKR ${(priceMinor / 100).toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function categoryLabelFor(category: ProductCategory): string {
  if (category === 'reagents') return 'Laboratory Reagents & Kits';
  if (category === 'preclinical') return 'Preclinical & Animal Research';
  return 'Catalogue product';
}
