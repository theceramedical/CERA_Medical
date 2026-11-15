import { Icon } from '@cera/ui/icon';
import { Heading, Text } from '@cera/ui/typography';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

import { productCardMedia } from '../../content/product-card-media.ts';
import {
  filterCatalog,
  productCatalogAnchorId,
  productDetailPath,
  productEnquiryHref,
  type CatalogProduct,
} from '../../content/products-catalog.ts';
import { FacilityMedia } from '../facility-media.tsx';
import { LabMouseIcon } from '../icons/lab-mouse-icon.tsx';
import { AppButtonLink, AppLink } from '../link.tsx';

export function ProductsCatalog({
  products,
  query,
  category,
}: {
  readonly products: readonly CatalogProduct[];
  readonly query?: string;
  readonly category?: string;
}) {
  const filtered = filterCatalog(products, {
    ...(query === undefined ? {} : { q: query }),
    category: category ?? 'all',
  });

  return (
    <div className="mx-auto max-w-site px-4 py-6 sm:px-6 md:px-10">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-caption text-muted">
        <AppLink href="/">Home</AppLink>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-foreground">Research Products</span>
      </nav>

      <section className="relative mb-10 overflow-hidden border-b border-border bg-gradient-to-br from-surface-tint via-surface to-surface-tint-2 px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full border border-primary/10 sm:size-96"
        />
        <div className="relative z-10 max-w-4xl">
          <p className="mb-4 border-s-2 border-accent ps-3 text-caption font-semibold uppercase tracking-[0.16em] text-accent">
            Research-use catalogue
          </p>
          <Heading
            level={1}
            size="display-1"
            className="mb-4 max-w-3xl text-balance tracking-tight"
          >
            Research Products
          </Heading>
          <Text size="body-lg" tone="muted" className="max-w-2xl leading-relaxed">
            Research-use reagents, kits and cell preparations. Prices and availability are confirmed
            on enquiry.
          </Text>
          <div className="mt-6 inline-flex items-center gap-2 border border-border bg-surface/80 px-3 py-2 text-caption font-medium text-muted">
            <span className="size-2 rounded-full bg-accent" />
            Research use only · Price on enquiry
          </div>
        </div>
      </section>

      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <Heading level={2} size="h3">
            Available research products
          </Heading>
          <Text size="caption" tone="muted" className="mt-1">
            Select a product and send a request; we confirm availability and terms by email.
          </Text>
        </div>
      </div>

      <section
        id="catalog-grid"
        className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface p-10 text-center md:col-span-2 lg:col-span-3">
            <Heading level={3} size="h4" className="mb-2">
              No catalogue entries match your filter
            </Heading>
            <Text tone="muted">
              Try adjusting your search keywords or select &quot;All Products&quot; to browse the
              full formulation range.
            </Text>
            <AppButtonLink href="/products" variant="outline" className="mt-4">
              Reset Filters
            </AppButtonLink>
          </div>
        ) : null}

        {filtered.map((product) => {
          const isPreclinical = product.category === 'preclinical' || product.isMouseModel;
          const media = productCardMedia(product);

          return (
            <article
              key={product.sku}
              id={productCatalogAnchorId(product.sku)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-shadow hover:shadow-md"
            >
              {/* Category-coded Accent Top Stripe */}
              <div className={`h-1.5 w-full ${isPreclinical ? 'bg-primary' : 'bg-accent'}`} />

              {media ? (
                <figure className="m-0 border-b border-border">
                  <AppLink
                    href={productDetailPath(product.sku)}
                    aria-label={`View ${product.title}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-focus"
                  >
                    <FacilityMedia
                      src={media.src}
                      alt={media.alt}
                      className={media.kind === 'product' ? 'object-contain p-4' : 'object-cover'}
                    />
                  </AppLink>
                  {media.kind === 'laboratory-reference' ? (
                    <figcaption className="bg-surface-subtle px-4 py-2 text-[0.7rem] leading-relaxed text-muted sm:px-6">
                      Laboratory reference · not product packaging
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}

              <div className="flex flex-1 flex-col p-4 sm:p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-md bg-surface-subtle px-2 py-0.5 font-mono text-[0.7rem] font-bold text-muted">
                    {product.sku}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-bold ${
                      isPreclinical
                        ? 'border border-primary/20 bg-primary-50 text-primary'
                        : 'border border-accent/20 bg-surface-tint text-accent'
                    }`}
                  >
                    {isPreclinical ? <LabMouseIcon size={12} /> : null}
                    {product.categoryLabel}
                  </span>
                </div>

                <Heading level={3} size="h4" className="mb-2 text-foreground">
                  <AppLink
                    href={productDetailPath(product.sku)}
                    className="no-underline hover:text-primary transition-colors"
                  >
                    {product.title}
                  </AppLink>
                </Heading>

                <Text size="body-sm" tone="muted" className="mb-4 leading-relaxed">
                  {product.description}
                </Text>

                {/* Key Specifications / Benefits */}
                <ul className="mb-5 list-none space-y-1.5 p-0 text-caption">
                  {product.specs.slice(0, 4).map((spec) => (
                    <li key={spec} className="flex items-start gap-2 text-muted">
                      <Icon
                        icon={CheckCircle2}
                        size="sm"
                        className={`mt-0.5 shrink-0 ${'text-primary'}`}
                      />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>

                {product.directions ? (
                  <p className="mt-auto mb-4 text-[0.75rem] text-muted border-t border-border/50 pt-2 italic">
                    <span className="font-semibold not-italic">Directions:</span>{' '}
                    {product.directions}
                  </p>
                ) : null}
              </div>

              {/* Bottom Action & Pricing Row */}
              <div className="border-t border-border bg-surface-subtle/50 p-4 sm:p-5 flex items-center justify-between">
                <div>
                  <div className="font-bold text-foreground text-body-sm sm:text-body">
                    Price on enquiry
                  </div>
                  {product.packLabel ? (
                    <span className="block text-[0.75rem] text-muted">{product.packLabel}</span>
                  ) : null}
                </div>
                <AppButtonLink
                  href={productEnquiryHref(product.sku)}
                  variant="primary"
                  size="sm"
                  iconEnd={<ArrowRight size={16} aria-hidden="true" />}
                >
                  Request
                </AppButtonLink>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
