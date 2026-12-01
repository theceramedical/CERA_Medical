import { ArrowUpRight, FlaskConical } from 'lucide-react';

import { productCardMedia } from '../../content/product-card-media.ts';
import { productDetailPath, type CatalogProduct } from '../../content/products-catalog.ts';
import { AppLink } from '../link.tsx';

import { RailControls } from './rail-controls.client.tsx';

export function ProductRail({
  products,
  heading,
  description,
}: {
  readonly products: readonly CatalogProduct[];
  readonly heading: string;
  readonly description: string;
}) {
  return (
    <section
      aria-labelledby="products-heading"
      className="overflow-hidden bg-surface py-8 sm:py-10"
    >
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="text-center">
          <p className="mb-1 text-caption font-semibold uppercase tracking-widest text-accent-hover">
            CERA Medical · Research Catalogue
          </p>
          <h2 id="products-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
            {heading}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">{description}</p>
        </div>
        {products.length ? (
          <RailControls>
            {products.map((p) => {
              const media = productCardMedia(p);
              return (
                <li
                  key={p.sku}
                  className="w-[82%] shrink-0 snap-start sm:w-[310px] lg:w-[calc((100%-4.5rem)/4)]"
                >
                  <AppLink
                    href={productDetailPath(p.sku)}
                    className="group flex h-full flex-col overflow-hidden bg-surface text-foreground no-underline focus-visible:outline-offset-2"
                  >
                    <div className="relative grid aspect-[0.94/1] place-items-center overflow-hidden bg-surface">
                      {media ? (
                        <img
                          src={media.src}
                          alt=""
                          loading="lazy"
                          className={
                            media.kind === 'product'
                              ? 'size-full object-contain transition-transform duration-300 group-hover:scale-[1.03]'
                              : 'size-full object-cover transition-transform duration-300 group-hover:scale-105'
                          }
                        />
                      ) : (
                        <div className="grid size-full place-items-center bg-primary-50 text-primary">
                          <span className="font-mono text-caption font-bold">{p.sku}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-1 pb-4 pt-3">
                      <span className="self-start rounded-md bg-teal-600 px-3 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wide text-on-primary">
                        {p.categoryLabel}
                      </span>
                      <h3 className="mt-3 line-clamp-2 min-h-[3.5rem] text-lg font-semibold leading-snug">
                        {p.title}
                      </h3>
                      <p className="mt-1 line-clamp-1 text-body-sm text-muted">
                        {p.packLabel || p.sku}
                      </p>
                      <span className="mt-auto pt-4 text-xl font-extrabold tabular-nums text-foreground">
                        {p.price ?? 'Price on enquiry'}
                      </span>
                    </div>
                  </AppLink>
                </li>
              );
            })}
            <li
              aria-label="Upcoming product placeholder"
              className="w-[82%] shrink-0 snap-start sm:w-[310px] lg:w-[calc((100%-4.5rem)/4)]"
            >
              <div className="flex h-full flex-col overflow-hidden bg-surface text-foreground">
                <div className="grid aspect-[0.94/1] place-items-center bg-surface text-primary">
                  <FlaskConical size={46} strokeWidth={1.4} aria-hidden="true" />
                </div>
                <div className="flex flex-1 flex-col px-1 pb-4 pt-3">
                  <span className="self-start rounded-md bg-teal-600 px-3 py-1.5 text-[0.68rem] font-extrabold uppercase tracking-wide text-on-primary">
                    Coming soon
                  </span>
                  <h3 className="mt-3 text-lg font-semibold">DUMMYPRDCT</h3>
                  <p className="mt-1 text-body-sm text-muted">Product details to be announced</p>
                </div>
              </div>
            </li>
          </RailControls>
        ) : (
          <p className="my-6">No published products are currently available.</p>
        )}
        <div className="mt-2 text-center">
          <AppLink
            href="/products"
            className="inline-flex min-h-10 items-center gap-2 font-semibold text-primary"
          >
            View all products <ArrowUpRight size={16} aria-hidden="true" />
          </AppLink>
        </div>
      </div>
    </section>
  );
}

export function WhatsAppLink() {
  const number = process.env.CERA_WHATSAPP_NUMBER?.trim().replace(/^\+/, '');
  if (!number || !/^[1-9]\d{6,14}$/.test(number)) return null;
  const message =
    'Hello CERA, I have a general question about your website. Could you please help me?';
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
      className="fixed right-5 bottom-20 z-30 grid size-14 place-items-center rounded-full bg-success-500 text-on-primary shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Ask CERA a general website question on WhatsApp (opens in a new tab)"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-9" fill="currentColor">
        <path
          fillRule="evenodd"
          d="M12 2a9.8 9.8 0 0 0-8.5 14.7L2 22l5.5-1.4A9.8 9.8 0 1 0 12 2Zm0 1.9a7.9 7.9 0 1 1-4.2 14.6l-.4-.2-2.7.7.7-2.6-.3-.5A7.9 7.9 0 0 1 12 3.9Zm-3.6 3c-.4 0-1.4.6-1.4 2.1 0 2.1 3.3 6.8 7.6 7.6 1.3.2 2.6-.7 2.8-1.5l.1-1-2.6-1.3-.9 1.2c-.2.3-.5.2-.8.1a7.2 7.2 0 0 1-3.3-3l.8-1c.2-.3.2-.5.1-.8l-.9-2.2c-.1-.3-.3-.3-.6-.3Z"
        />
      </svg>
    </a>
  );
}
