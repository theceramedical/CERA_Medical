import { notFound } from 'next/navigation';

import { AppLink } from '../../../../components/link.tsx';
import { ProductPurchaseActions } from '../../../../components/products/product-purchase-actions.tsx';
import { productMediaFor } from '../../../../content/catalogue-products.ts';
import { productDetailPath, productEnquiryHref } from '../../../../content/products-catalog.ts';
import { storefrontProducts } from '../../../../lib/catalogue/merged-catalog-products.ts';
import { pageMetadata } from '../../../../lib/seo.ts';

import type { Metadata } from 'next';

export const dynamicParams = true;
export const dynamic = 'force-dynamic';

export async function generateStaticParams(): Promise<{ sku: string }[]> {
  return (await storefrontProducts()).map((p) => ({ sku: p.sku.toLowerCase() }));
}
async function publishedProduct(sku: string) {
  return (await storefrontProducts()).find((p) => p.sku.toLowerCase() === sku.toLowerCase());
}
export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ sku: string }>;
}): Promise<Metadata> {
  const { sku } = await params;
  const item = await publishedProduct(sku);
  return pageMetadata({
    title: item?.title ?? 'Product not found',
    description: item?.description ?? 'This catalogue SKU is not listed.',
    path: productDetailPath(sku),
    noIndex: !item,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  readonly params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const item = await publishedProduct(sku);
  if (!item) notFound();
  const { title, description, packLabel, specs } = item;
  const ingredients = item.ingredients ?? [];
  const keyBenefits = item.keyBenefits ?? [];
  const directions = item.directions ?? '';

  const categoryLabel = item.categoryLabel;

  const media = productMediaFor(sku);
  const imageSrc = item.imageUrl ?? media?.imageSrc;

  return (
    <article className="mx-auto max-w-site px-5 py-8 sm:px-8 sm:py-12">
      <AppLink href="/products">← Back to products</AppLink>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="min-w-0">
          <div
            id="product-view"
            className="grid min-h-[420px] place-items-center bg-surface sm:min-h-[560px]"
          >
            {imageSrc ? (
              <img
                className="max-h-[680px] aspect-[4/5] w-full object-contain"
                src={imageSrc}
                alt={imageSrc === media?.imageSrc ? media.imageAlt : title}
              />
            ) : (
              <p className="p-12 text-center text-muted">Product image unavailable</p>
            )}
          </div>
          <nav
            aria-label="Product details"
            className="mt-3 flex w-full snap-x gap-1 overflow-x-auto rounded-full bg-surface-subtle p-1.5 text-caption font-semibold"
          >
            <a
              href="#product-view"
              className="shrink-0 rounded-full bg-surface px-4 py-2.5 text-foreground no-underline"
            >
              Product view
            </a>
            {(keyBenefits.length > 0 || specs.length > 0) && (
              <a
                href="#benefits"
                className="shrink-0 rounded-full px-4 py-2.5 text-muted no-underline hover:bg-surface"
              >
                Benefits
              </a>
            )}
            {specs.length > 0 && (
              <a
                href="#specifications"
                className="shrink-0 rounded-full px-4 py-2.5 text-muted no-underline hover:bg-surface"
              >
                Specifications
              </a>
            )}
            {ingredients.length > 0 && (
              <a
                href="#ingredients"
                className="shrink-0 rounded-full px-4 py-2.5 text-muted no-underline hover:bg-surface"
              >
                Ingredients
              </a>
            )}
            {directions && (
              <a
                href="#protocol"
                className="shrink-0 rounded-full px-4 py-2.5 text-muted no-underline hover:bg-surface"
              >
                Protocol
              </a>
            )}
          </nav>
        </div>
        <div>
          <p className="text-caption font-bold uppercase tracking-widest text-accent-hover">
            {categoryLabel}
          </p>
          <h1 className="mt-3 text-balance text-3xl font-bold sm:text-4xl">{title}</h1>
          <p className="my-4 text-2xl font-bold">{item.price ?? 'Price on enquiry'}</p>
          <p className="mt-3 font-mono text-caption text-muted">SKU: {sku.toUpperCase()}</p>
          <p id="benefits" className="mt-6 font-semibold">
            Product overview
          </p>
          <p className="mt-2 leading-relaxed text-copy">{description}</p>
          {(keyBenefits.length > 0 || specs.length > 0) && (
            <div className="mt-6">
              <h2 className="text-body-sm font-bold">Highlights</h2>
              <ul className="mt-3 list-disc space-y-2.5 ps-5 text-body-sm leading-relaxed text-copy">
                {(keyBenefits.length > 0 ? keyBenefits : specs).slice(0, 6).map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
            </div>
          )}
          {packLabel && (
            <p className="mt-6 border-t border-border pt-4 text-body-sm text-muted">
              Pack size: <strong className="text-foreground">{packLabel}</strong>
            </p>
          )}
          <div id="product-enquiry" className="mt-6 border-t border-border pt-5">
            <ProductPurchaseActions
              sku={item.sku}
              enquiryHref={productEnquiryHref(sku)}
              checkoutAvailable={item.checkoutEnabled === true}
              label="Enquire about this product"
              showBuyNow
            />
          </div>
          <div id="product-details" className="mt-7 divide-y divide-border border-y border-border">
            {(
              [
                ['Specifications', specs, 'specifications'],
                ['Ingredients', ingredients, 'ingredients'],
                ['Key benefits', keyBenefits, 'key-benefits'],
                ['Directions', directions ? [directions] : [], 'protocol'],
                ['Shipping', item.shippingNote ? [item.shippingNote] : [], 'shipping'],
              ] as const
            ).map(
              ([label, values, id]) =>
                values.length > 0 && (
                  <details id={id} key={label} open={label === 'Specifications'} className="py-4">
                    <summary className="cursor-pointer font-semibold">{label}</summary>
                    <ul className="mt-3 list-disc space-y-2 ps-5">
                      {values.map((value) => (
                        <li key={value}>{value}</li>
                      ))}
                    </ul>
                  </details>
                ),
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
