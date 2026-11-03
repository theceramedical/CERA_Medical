import type { PublicProduct } from '@cera/contracts/projections';

import {
  codeCatalogueProducts,
  getPublishedCatalogProduct,
  publishedCatalogProducts,
} from '../catalogue/catalogue-store.ts';

import type { D1Database } from './runtime.ts';
import type { CatalogProduct } from '../../content/products-catalog.ts';

/**
 * The public projection is the contract `apps/api` also serves. Editorial copy,
 * price and availability come from D1; the projection only adds the fields the
 * API contract requires.
 */
function publicProduct(product: CatalogProduct): PublicProduct {
  return {
    sku: product.sku,
    title: product.title,
    summary: product.description,
    description: product.description,
    displayPrice: product.listPriceMinor === null ? null : (product.price ?? null),
    availabilityText:
      product.inStock === true
        ? 'In stock'
        : product.inStock === false
          ? 'Out of stock'
          : 'Price and availability on enquiry',
    listPriceMinor: product.listPriceMinor,
    checkoutEnabled: product.checkoutEnabled === true,
    enquiryEnabled: true,
    // R2 media is served same-origin; the contract asks for an absolute URL and the
    // display layer reads `imageUrl` from the catalogue product instead.
    imageUrl: null,
  };
}

export async function listCloudflarePublicProducts(
  db: D1Database | null,
  checkoutGateEnabled: boolean,
): Promise<readonly PublicProduct[]> {
  if (db === null) return codeCatalogueProducts().map(publicProduct);
  const products = await publishedCatalogProducts(db, checkoutGateEnabled);
  return products.map(publicProduct);
}

export async function getCloudflarePublicProduct(
  db: D1Database | null,
  sku: string,
  checkoutGateEnabled: boolean,
): Promise<PublicProduct | null> {
  const product =
    db === null
      ? (codeCatalogueProducts().find(
          (candidate) => candidate.sku.toLowerCase() === sku.trim().toLowerCase(),
        ) ?? null)
      : await getPublishedCatalogProduct(db, sku, checkoutGateEnabled);
  return product === null ? null : publicProduct(product);
}
