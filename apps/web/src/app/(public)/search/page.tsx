import { EmptyState } from '@cera/ui/empty-state';
import { Text } from '@cera/ui/typography';
import { Search as SearchIcon } from 'lucide-react';

import { AppLink } from '../../../components/link.tsx';
import { MarketingPageHeader } from '../../../components/marketing-page-header.tsx';
import { WELLNESS_PORTFOLIO_PRODUCTS } from '../../../content/catalogue-products.ts';
import { VERIFIED_PORTFOLIO_PRODUCTS } from '../../../content/products-catalog.ts';
import { listPublicServices } from '../../../lib/catalogue/client.ts';
import { getCurrentDocument, listPublishedDocuments } from '../../../lib/cms/client.ts';
import { sectionHeadingFromLayout } from '../../../lib/cms-page-hero.ts';
import { pageMetadata } from '../../../lib/seo.ts';

import type { Metadata } from 'next';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Search',
    description: 'Search CERA Medical products, research reagents, services, and articles.',
    path: '/search',
    noIndex: true,
  });
}

interface Hit {
  readonly href: string;
  readonly title: string;
  readonly excerpt: string;
  readonly category: string;
  readonly price?: string;
}

export default async function SearchPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? '';

  const [page, { items: services }, posts] = await Promise.all([
    getCurrentDocument('page', 'search').catch(() => null),
    listPublicServices().catch(() => ({ items: [] })),
    listPublishedDocuments('post').catch(() => []),
  ]);

  const hero = page ? sectionHeadingFromLayout(page.layout) : null;
  const presentations = await listPublishedDocuments('servicePresentation').catch(() => []);
  const presentationBySlug = new Map(presentations.map((item) => [item.slug, item]));

  const allProducts = [...WELLNESS_PORTFOLIO_PRODUCTS, ...VERIFIED_PORTFOLIO_PRODUCTS];
  const lowerQuery = query.toLowerCase();

  const hits: Hit[] =
    query.length >= 2
      ? [
          ...allProducts
            .filter((item) => {
              const text =
                `${item.sku} ${item.title} ${item.categoryLabel} ${item.description}`.toLowerCase();
              return text.includes(lowerQuery);
            })
            .map((item) => ({
              href: `/products/${item.sku.toLowerCase()}`,
              title: item.title,
              excerpt: item.description,
              category: item.categoryLabel,
              price: item.price,
            })),
          ...services
            .filter((item) => {
              const copy = presentationBySlug.get(item.slug);
              const text = `${item.title} ${copy?.excerpt ?? item.summary}`.toLowerCase();
              return text.includes(lowerQuery);
            })
            .map((item) => ({
              href: `/services/${item.slug}`,
              title: presentationBySlug.get(item.slug)?.title ?? item.title,
              excerpt: presentationBySlug.get(item.slug)?.excerpt ?? item.summary,
              category: 'Research Service',
            })),
          ...posts
            .filter((item) => {
              const text = `${item.title} ${item.excerpt ?? ''}`.toLowerCase();
              return text.includes(lowerQuery);
            })
            .map((item) => ({
              href: `/articles/${item.slug}`,
              title: item.title,
              excerpt: item.excerpt ?? '',
              category: 'Article',
            })),
        ]
      : [];

  return (
    <>
      <MarketingPageHeader
        title={hero?.title ?? page?.title ?? 'Search Products & Research'}
        lede={
          hero?.lede ??
          page?.excerpt ??
          'Find CERA Medical botanical wellness formulations, molecular reagents, preclinical services, and articles.'
        }
        eyebrow={hero?.eyebrow ?? 'Site Search'}
      />
      <div className="mx-auto max-w-site px-6 py-12 md:px-10 lg:py-16">
        <form method="get" className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex flex-1 flex-col gap-1.5">
            <Text size="caption" className="font-bold text-foreground">
              Search by product name, SKU, or keyword
            </Text>
            <input
              name="q"
              type="search"
              placeholder="e.g. Activ-P, Mosscent, qPCR, Zest, CR-CEL-3091..."
              defaultValue={query}
              minLength={2}
              maxLength={120}
              className="min-h-11 rounded-xl border border-border-control bg-surface px-4 py-2.5 text-body text-foreground focus:border-primary focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-button font-bold text-on-primary transition-colors hover:bg-primary-hover"
          >
            <SearchIcon size={16} aria-hidden="true" />
            Search
          </button>
        </form>

        <p className="sr-only" aria-live="polite">
          {query.length < 2 ? 'Enter at least two characters.' : `${String(hits.length)} results`}
        </p>

        {query.length < 2 ? (
          <div className="rounded-2xl border border-border bg-surface-subtle p-6">
            <p className="text-body-sm font-bold text-foreground">Popular Searches</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {['Activ-P', 'Mosscent', 'Zest', 'qPCR', 'Neural', 'Extraction'].map((term) => (
                <AppLink
                  key={term}
                  href={`/search?q=${encodeURIComponent(term)}`}
                  className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-caption font-bold text-primary no-underline transition-colors hover:border-primary hover:bg-primary-50"
                >
                  {term}
                </AppLink>
              ))}
            </div>
          </div>
        ) : null}

        {query.length >= 2 && hits.length === 0 ? (
          <EmptyState
            heading="No matching results"
            description="Try a different keyword or browse our full product catalogue."
            action={
              <AppLink href="/products" className="font-bold text-primary">
                Browse all products →
              </AppLink>
            }
          />
        ) : null}

        {hits.length > 0 ? (
          <ul className="grid list-none gap-4 p-0 md:grid-cols-2">
            {hits.map((hit) => (
              <li
                key={hit.href}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-2xs transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[0.7rem] font-extrabold text-accent-hover uppercase">
                      {hit.category}
                    </span>
                    {hit.price ? (
                      <span className="text-caption font-extrabold text-primary">{hit.price}</span>
                    ) : null}
                  </div>
                  <AppLink
                    href={hit.href}
                    className="mt-2.5 block text-body font-extrabold text-foreground no-underline hover:text-primary"
                  >
                    {hit.title}
                  </AppLink>
                  <Text tone="muted" size="body-sm" className="mt-1.5 line-clamp-2">
                    {hit.excerpt}
                  </Text>
                </div>
                <div className="mt-4">
                  <AppLink
                    href={hit.href}
                    className="text-caption font-bold text-primary no-underline hover:underline"
                  >
                    View details →
                  </AppLink>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}
