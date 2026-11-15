import { listPublicServicesForIndex } from './catalogue/client.ts';
import { getCloudflareDatabase } from './cloudflare/runtime.ts';
import { listPublishedDocumentsForSitemap } from './cms/client.ts';
import { liveContent } from './cms/live-content.ts';
import { listIndexableProductSkus } from './indexable-products.ts';
import {
  buildCmsPageSitemapEntries,
  buildPolicySitemapEntries,
  buildProductSitemapEntries,
  buildServiceSitemapEntries,
  dedupeSitemapByPath,
  indexableServiceSlugs,
  STATIC_SITEMAP_ENTRIES,
  type IndexableSitemapEntry,
} from './indexable-sitemap-builders.ts';

export type { IndexableSitemapEntry } from './indexable-sitemap-builders.ts';

/**
 * Indexable URLs for `sitemap.xml` and the HTML sitemap.
 *
 * - Static marketing routes (about, contact, …) are always listed.
 * - CMS pages, articles, policies, and service presentations come from Payload
 *   when published and not marked no index.
 * - Service detail URLs follow the live catalogue API plus any CMS-only
 *   presentations (new Vendure services appear after the catalogue cache TTL).
 * - Product detail URLs come from `GET /v1/products`
 *   (Vendure `physical-products` collection).
 */
export async function listSitemapEntries(): Promise<readonly IndexableSitemapEntry[]> {
  const [pages, presentations, policies, catalogue, productSkus, articles, projects, db] =
    await Promise.all([
      listPublishedDocumentsForSitemap('page').catch(() => []),
      listPublishedDocumentsForSitemap('servicePresentation').catch(() => []),
      listPublishedDocumentsForSitemap('policy').catch(() => []),
      listPublicServicesForIndex().catch(() => ({ items: [], degraded: true })),
      listIndexableProductSkus().catch(() => []),
      listPublishedDocumentsForSitemap('post'),
      liveContent('projects'),
      getCloudflareDatabase(),
    ]);

  const serviceSlugs = db
    ? presentations.filter((p) => !p.seo.noIndex).map((p) => p.slug)
    : indexableServiceSlugs(catalogue.items, presentations);

  return dedupeSitemapByPath([
    ...STATIC_SITEMAP_ENTRIES,
    ...buildCmsPageSitemapEntries(pages),
    ...buildPolicySitemapEntries(policies),
    ...buildServiceSitemapEntries(serviceSlugs, presentations),
    ...buildProductSitemapEntries(productSkus),
    ...articles.filter((p) => !p.seo.noIndex).map((p) => ({ path: `/articles/${p.slug}` })),
    ...(projects ?? []).flatMap(({ published: p }) =>
      p && !p.noIndex ? [{ path: `/projects/${p.slug}` }] : [],
    ),
  ]);
}
