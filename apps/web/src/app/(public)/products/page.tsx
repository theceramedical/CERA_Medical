import { ProductsCatalog } from '../../../components/products/products-catalog.tsx';
import {
  listMergedCatalogProducts,
  mergePortfolioDisplayProducts,
} from '../../../lib/catalogue/merged-catalog-products.ts';
import { pageMetadata } from '../../../lib/seo.ts';

import type { Metadata } from 'next';

export const revalidate = 30;

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Research Products',
    description:
      'Research-use reagents, kits and cell preparations. All products are for research use only and are priced on enquiry.',
    path: '/products',
  });
}

export default async function ProductsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
}) {
  const params = await searchParams;
  const apiProducts = await listMergedCatalogProducts();
  const mergedProducts = mergePortfolioDisplayProducts(apiProducts);

  return (
    <ProductsCatalog
      products={mergedProducts}
      {...(params.q === undefined ? {} : { query: params.q })}
      {...(params.category === undefined ? {} : { category: params.category })}
    />
  );
}
