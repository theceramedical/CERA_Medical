import 'server-only';

import type { PublicProduct } from '@cera/contracts/projections';

import {
  catalogueProducts,
  getVerifiedPortfolioProductBySku,
  productMediaFor,
} from '../../content/catalogue-products.ts';
import { VERIFIED_PORTFOLIO_PRODUCTS } from '../../content/products-catalog.ts';
import { checkoutEnabled } from '../checkout-enabled.ts';
import { getCloudflareDatabase } from '../cloudflare/runtime.ts';

import { publishedCatalogProducts } from './catalogue-store.ts';
import { listPublicProducts } from './client.ts';

import type { CatalogProduct } from '../../content/products-catalog.ts';

function catalogRowFromApi(product: PublicProduct): CatalogProduct {
  const verifiedPortfolioProduct = getVerifiedPortfolioProductBySku(product.sku);
  return {
    ...(verifiedPortfolioProduct ?? {}),
    sku: product.sku,
    category: verifiedPortfolioProduct?.category ?? 'catalogue',
    categoryLabel: verifiedPortfolioProduct?.categoryLabel ?? 'Catalogue product',
    title: verifiedPortfolioProduct?.title ?? product.title,
    description:
      verifiedPortfolioProduct?.description ??
      (product.summary.length > 0 ? product.summary : product.description),
    specs:
      verifiedPortfolioProduct?.specs ??
      (product.availabilityText === null ? [] : [product.availabilityText]),
    packLabel: verifiedPortfolioProduct?.packLabel ?? '',
    listPriceMinor: product.listPriceMinor,
    checkoutEnabled: product.checkoutEnabled,
    price: product.displayPrice ?? 'Price on enquiry',
    inStock: null,
    fulfillment: verifiedPortfolioProduct?.fulfillment ?? 'physical',
    ...(() => {
      const imageUrl = product.imageUrl ?? productMediaFor(product.sku)?.imageSrc;
      return imageUrl === undefined ? {} : { imageUrl };
    })(),
  };
}

/**
 * Live API rows win. Catalogue entries fill SKUs the API has not published yet
 * and never replace a live product with the same SKU.
 */
export async function listMergedCatalogProducts(): Promise<readonly CatalogProduct[]> {
  // On the Worker the editor's published snapshots are the catalogue; the API path
  // remains for local development and for any deployment without D1.
  const db = await getCloudflareDatabase();
  if (db !== null) {
    return publishedCatalogProducts(db, checkoutEnabled());
  }

  const { items } = await listPublicProducts({ revalidateSeconds: 30 });
  const publicItems = items.filter(isPublicProduct);
  const known = new Set(publicItems.map((product) => product.sku.toLowerCase()));
  const listed = [
    ...publicItems,
    ...catalogueProducts().filter((product) => !known.has(product.sku.toLowerCase())),
  ].filter(isPublicProduct);
  return listed.map(catalogRowFromApi).sort((a, b) => a.sku.localeCompare(b.sku));
}

/**
 * Keeps verified portfolio copy visible when the runtime catalogue has not
 * published a SKU, while ensuring static prices and stock flags never open
 * checkout or imply current availability.
 */
export function mergePortfolioDisplayProducts(
  apiProducts: readonly CatalogProduct[],
): readonly CatalogProduct[] {
  const known = new Set(apiProducts.map((product) => product.sku.toLowerCase()));
  const portfolio = VERIFIED_PORTFOLIO_PRODUCTS.filter(
    (product) => !known.has(product.sku.toLowerCase()) && isPublicProduct(product),
  ).map((product) => {
    const imageUrl = product.imageUrl ?? productMediaFor(product.sku)?.imageSrc;
    return {
      ...product,
      ...(imageUrl ? { imageUrl } : {}),
      listPriceMinor: null,
      checkoutEnabled: false,
      price: 'Price on enquiry',
      inStock: null,
    };
  });

  return [...apiProducts, ...portfolio];
}

function isPublicProduct(product: Pick<CatalogProduct, 'sku' | 'title'>): boolean {
  return (
    product.sku.toUpperCase() !== 'CERA-GLIO-01' &&
    !product.title.toLowerCase().includes('authenticated human glioblastoma')
  );
}

/** Local preview includes approved reference products; D1 publication state is authoritative. */
export async function storefrontProducts(): Promise<readonly CatalogProduct[]> {
  const rows = await listMergedCatalogProducts();
  const visible = (await getCloudflareDatabase()) ? rows : mergePortfolioDisplayProducts(rows);
  return visible.filter(isPublicProduct);
}
