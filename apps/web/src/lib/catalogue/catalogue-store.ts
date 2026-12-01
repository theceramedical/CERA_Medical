import 'server-only';

import { WELLNESS_PORTFOLIO_PRODUCTS } from '../../content/catalogue-products.ts';
import { productCardMedia } from '../../content/product-card-media.ts';
import {
  VERIFIED_PORTFOLIO_PRODUCTS,
  type CatalogProduct,
} from '../../content/products-catalog.ts';

import {
  draftFromCatalogProduct,
  draftToCatalogProduct,
  emptyProductDraft,
  isDraftPublishable,
  parseProductDraft,
  type ProductDraft,
} from './product-draft.ts';

import type { D1Database } from '../cloudflare/runtime.ts';

export type CatalogueStatus = 'draft' | 'published';

export interface CatalogueEntry {
  readonly sku: string;
  readonly draft: ProductDraft;
  readonly published: ProductDraft | null;
  readonly status: CatalogueStatus;
  readonly displayOrder: number;
  readonly updatedAt: number | null;
  readonly publishedAt: number | null;
}

interface CatalogueRow {
  readonly sku: string;
  readonly draftJson: string;
  readonly publishedJson: string | null;
  readonly status: string;
  readonly displayOrder: number;
  readonly updatedAt: number | null;
  readonly publishedAt: number | null;
}

const SELECT_ENTRY = `SELECT sku, draft_json AS draftJson, published_json AS publishedJson,
  status, display_order AS displayOrder, updated_at AS updatedAt, published_at AS publishedAt
  FROM catalogue_products`;

function rowToEntry(row: CatalogueRow): CatalogueEntry | null {
  const draft = parseProductDraft(row.draftJson);
  if (draft === null) return null;
  return {
    sku: row.sku,
    draft,
    published: row.publishedJson === null ? null : parseProductDraft(row.publishedJson),
    status: row.status === 'published' ? 'published' : 'draft',
    displayOrder: row.displayOrder,
    updatedAt: row.updatedAt,
    publishedAt: row.publishedAt,
  };
}

/**
 * The six approved products shipped in code are the starting point, not a parallel
 * source of truth: once a row exists in D1 it wins, including when it is a draft.
 */
export async function ensureCatalogueSeeded(db: D1Database): Promise<void> {
  const allPortfolio = [...WELLNESS_PORTFOLIO_PRODUCTS, ...VERIFIED_PORTFOLIO_PRODUCTS];
  for (const [index, product] of allPortfolio.entries()) {
    const draft = draftFromCatalogProduct(product);
    const json = JSON.stringify(draft);
    await db
      .prepare(
        `INSERT OR IGNORE INTO catalogue_products
          (sku, draft_json, published_json, status, display_order, published_at)
         VALUES (?, ?, ?, 'published', ?, unixepoch())`,
      )
      .bind(product.sku, json, json, index)
      .run();
  }
}

export async function listCatalogueEntries(db: D1Database): Promise<readonly CatalogueEntry[]> {
  const result = await db
    .prepare(`${SELECT_ENTRY} ORDER BY display_order ASC, sku ASC`)
    .all<CatalogueRow>();
  return (result.results ?? [])
    .map(rowToEntry)
    .filter((entry): entry is CatalogueEntry => entry !== null);
}

export async function getCatalogueEntry(
  db: D1Database,
  sku: string,
): Promise<CatalogueEntry | null> {
  const row = await db
    .prepare(`${SELECT_ENTRY} WHERE lower(sku) = lower(?)`)
    .bind(sku.trim())
    .first<CatalogueRow>();
  return row === null ? null : rowToEntry(row);
}

export async function createCatalogueDraft(
  db: D1Database,
  sku: string,
  title: string,
  updatedBy: string,
): Promise<void> {
  const draft: ProductDraft = emptyProductDraft(sku, title);
  await db
    .prepare(
      `INSERT INTO catalogue_products (sku, draft_json, status, display_order, updated_by)
       VALUES (?, ?, 'draft', (SELECT COALESCE(MAX(display_order), 0) + 1 FROM catalogue_products), ?)`,
    )
    .bind(sku, JSON.stringify(draft), updatedBy)
    .run();
}

export async function saveCatalogueDraft(
  db: D1Database,
  draft: ProductDraft,
  displayOrder: number,
  updatedBy: string,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO catalogue_products (sku, draft_json, status, display_order, updated_by)
       VALUES (?, ?, 'draft', ?, ?)
       ON CONFLICT(sku) DO UPDATE SET
         draft_json = excluded.draft_json,
         display_order = excluded.display_order,
         updated_at = unixepoch(),
         updated_by = excluded.updated_by`,
    )
    .bind(draft.sku, JSON.stringify(draft), displayOrder, updatedBy)
    .run();
}

export type PublishResult = 'published' | 'missing' | 'incomplete';

export async function publishCatalogueEntry(
  db: D1Database,
  sku: string,
  updatedBy: string,
): Promise<PublishResult> {
  const entry = await getCatalogueEntry(db, sku);
  if (entry === null) return 'missing';
  if (!isDraftPublishable(entry.draft)) return 'incomplete';

  await db
    .prepare(
      `UPDATE catalogue_products
       SET published_json = draft_json, status = 'published',
           published_at = unixepoch(), updated_at = unixepoch(), updated_by = ?
       WHERE lower(sku) = lower(?)`,
    )
    .bind(updatedBy, sku)
    .run();

  // `commerce_products` remains the cart's price authority. When a published product
  // has a price, enable it for cart/checkout and keep its title & price in sync.
  if (entry.draft.priceMinor !== null) {
    await db
      .prepare(
        `INSERT INTO commerce_products (sku, title, price_minor, enabled, updated_at)
         VALUES (?, ?, ?, 1, unixepoch())
         ON CONFLICT(sku) DO UPDATE SET
           title = excluded.title, price_minor = excluded.price_minor, enabled = 1, updated_at = unixepoch()`,
      )
      .bind(entry.draft.sku, entry.draft.title, entry.draft.priceMinor)
      .run();
  }
  return 'published';
}

/**
 * Removes a product the editor added by mistake. Only an unpublished row can be
 * deleted: a live product is unpublished first, so removing it is never a single
 * accidental click. Seeded SKUs come back from the code catalogue if deleted, which
 * is why the editor only offers this for rows it created itself.
 */
export async function deleteCatalogueDraft(db: D1Database, sku: string): Promise<boolean> {
  const entry = await getCatalogueEntry(db, sku);
  if (entry === null || entry.status === 'published') return false;
  await db.prepare(`DELETE FROM catalogue_products WHERE lower(sku) = lower(?)`).bind(sku).run();
  return true;
}

export async function unpublishCatalogueEntry(
  db: D1Database,
  sku: string,
  updatedBy: string,
): Promise<void> {
  await db
    .prepare(
      `UPDATE catalogue_products
       SET published_json = NULL, status = 'draft', updated_at = unixepoch(), updated_by = ?
       WHERE lower(sku) = lower(?)`,
    )
    .bind(updatedBy, sku)
    .run();

  await db
    .prepare(
      'UPDATE commerce_products SET enabled = 0, updated_at = unixepoch() WHERE lower(sku) = lower(?)',
    )
    .bind(sku)
    .run();
}

function staticProduct(sku: string): CatalogProduct | null {
  return (
    VERIFIED_PORTFOLIO_PRODUCTS.find(
      (product) => product.sku.toLowerCase() === sku.trim().toLowerCase(),
    ) ?? null
  );
}

function withReferenceImage(product: CatalogProduct): CatalogProduct {
  const media = productCardMedia(product);
  if (product.imageUrl !== undefined || media === null) return product;
  return { ...product, imageUrl: media.src };
}

function staticFallback(exclude: ReadonlySet<string>): readonly CatalogProduct[] {
  return VERIFIED_PORTFOLIO_PRODUCTS.filter(
    (product) => !exclude.has(product.sku.toLowerCase()),
  ).map((product) =>
    withReferenceImage({
      ...product,
      listPriceMinor: null,
      checkoutEnabled: false,
      price: 'Price on enquiry',
      inStock: null,
    }),
  );
}

/** The approved catalogue that ships in code, used where no D1 binding exists. */
export function codeCatalogueProducts(): readonly CatalogProduct[] {
  return staticFallback(new Set());
}

/**
 * Published rows first, then any approved product the editor has never touched.
 * A SKU present in D1 is never also served from code, so unpublishing hides it.
 */
export function mergePublishedCatalogue(
  entries: readonly CatalogueEntry[],
  checkoutEnabledSkus: ReadonlySet<string>,
): readonly CatalogProduct[] {
  const known = new Set(entries.map((entry) => entry.sku.toLowerCase()));
  const published = entries.flatMap((entry) =>
    entry.status === 'published' && entry.published !== null
      ? [
          draftToCatalogProduct(entry.published, {
            checkoutEnabled: checkoutEnabledSkus.has(entry.sku.toLowerCase()),
          }),
        ]
      : [],
  );
  return [...published, ...staticFallback(known)];
}

/** Checkout eligibility stays with `commerce_products`; the editor never opens it. */
async function enabledCheckoutSkus(
  db: D1Database,
  gateEnabled: boolean,
): Promise<ReadonlySet<string>> {
  if (!gateEnabled) return new Set();
  try {
    const result = await db
      .prepare(`SELECT sku FROM commerce_products WHERE enabled = 1`)
      .all<{ sku: string }>();
    return new Set((result.results ?? []).map((row) => row.sku.toLowerCase()));
  } catch {
    return new Set();
  }
}

export async function publishedCatalogProducts(
  db: D1Database,
  checkoutEnabled: boolean,
): Promise<readonly CatalogProduct[]> {
  let entries: readonly CatalogueEntry[] = [];
  try {
    entries = await listCatalogueEntries(db);
  } catch {
    return staticFallback(new Set());
  }
  return mergePublishedCatalogue(entries, await enabledCheckoutSkus(db, checkoutEnabled));
}

export async function getPublishedCatalogProduct(
  db: D1Database,
  sku: string,
  checkoutEnabled: boolean,
): Promise<CatalogProduct | null> {
  try {
    const entry = await getCatalogueEntry(db, sku);
    if (entry !== null) {
      if (entry.status !== 'published' || entry.published === null) return null;
      const enabled = await enabledCheckoutSkus(db, checkoutEnabled);
      return draftToCatalogProduct(entry.published, {
        checkoutEnabled: enabled.has(entry.sku.toLowerCase()),
      });
    }
  } catch {
    // Fall through to the code catalogue when the table is not available yet.
  }
  const fallback = staticProduct(sku);
  return fallback === null ? null : withReferenceImage(fallback);
}
