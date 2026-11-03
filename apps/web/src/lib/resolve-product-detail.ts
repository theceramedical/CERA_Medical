import type { PublicProduct } from '@cera/contracts/projections';

import { catalogueProductBySku } from '../content/catalogue-products.ts';

import { getPublishedCatalogProduct } from './catalogue/catalogue-store.ts';
import { getPublicProduct } from './catalogue/client.ts';
import { checkoutEnabled } from './checkout-enabled.ts';
import { getCloudflareDatabase } from './cloudflare/runtime.ts';

import type { CatalogProduct } from '../content/products-catalog.ts';

export interface ResolvedProductDetail {
  readonly kind: 'catalogue';
  readonly product: PublicProduct;
  /** Editorial fields (specs, pack size, category, image) from the catalogue editor. */
  readonly catalog: CatalogProduct | null;
}

export function isProductCheckoutAvailable(
  product: Pick<PublicProduct, 'checkoutEnabled'> | undefined,
  checkoutGateEnabled: boolean,
): boolean {
  return checkoutGateEnabled && product?.checkoutEnabled === true;
}

export async function resolveProductDetail(sku: string): Promise<ResolvedProductDetail | null> {
  const db = await getCloudflareDatabase();
  const catalog =
    db === null
      ? null
      : await getPublishedCatalogProduct(db, sku, checkoutEnabled()).catch(() => null);

  const catalogue = await getPublicProduct(sku);
  if (catalogue !== null) return { kind: 'catalogue', product: catalogue, catalog };
  const listed = catalogueProductBySku(sku);
  if (listed === null) return null;
  return { kind: 'catalogue', product: listed, catalog };
}
