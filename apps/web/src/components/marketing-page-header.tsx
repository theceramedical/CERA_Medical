import { Breadcrumbs } from '@cera/ui/breadcrumbs';
import { Heading, Text } from '@cera/ui/typography';
import { Info } from 'lucide-react';

import type { Crumb } from '@cera/ui/breadcrumbs';

import { AppLink } from './link.tsx';

import type { ReactNode } from 'react';

export interface MarketingPageHeaderProps {
  readonly title: string;
  readonly lede?: string;
  readonly eyebrow?: string;
  readonly badges?: readonly string[];
  readonly notice?: { readonly title: string; readonly body: string };
  readonly breadcrumbs?: readonly Crumb[];
  readonly availability?: string | null;
  readonly children?: ReactNode;
}

/**
 * Stitch Clinical Precision page hero: breadcrumb bar, eyebrow pill, title, lede, badges, notice.
 */
export function MarketingPageHeader({
  title,
  lede,
  eyebrow,
  badges,
  notice,
  breadcrumbs,
  availability,
  children,
}: MarketingPageHeaderProps) {
  return (
    <>
      {breadcrumbs !== undefined && breadcrumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="border-b border-border bg-surface">
          <div className="mx-auto max-w-site px-4 py-2.5 sm:px-6 md:px-10">
            <Breadcrumbs items={breadcrumbs} linkAs={AppLink} />
          </div>
        </nav>
      ) : null}
      <div className="relative isolate overflow-hidden border-b border-border bg-linear-to-br from-surface-tint via-surface to-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 size-80 rounded-full border border-primary/10 sm:size-[26rem]"
        />
        <div className="mx-auto min-w-0 max-w-site px-4 py-10 sm:px-6 sm:py-14 md:px-10 lg:py-20">
          {children}
          {eyebrow ? (
            <Text
              as="p"
              size="eyebrow"
              className="inline-flex items-center gap-2 border-s-2 border-accent ps-3 font-semibold uppercase tracking-[0.16em] text-accent"
            >
              {eyebrow}
            </Text>
          ) : null}
          <Heading
            level={1}
            size="h1"
            className={`max-w-4xl text-balance tracking-tight ${eyebrow ? 'mt-4' : ''}`}
          >
            {title}
          </Heading>
          {lede ? (
            <Text size="body-lg" tone="muted" measure className="mt-5 max-w-3xl leading-relaxed">
              {lede}
            </Text>
          ) : null}
          {availability ? (
            <Text
              size="body-sm"
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-tint px-3 py-2 font-medium text-primary"
            >
              {availability}
            </Text>
          ) : null}
          {badges !== undefined && badges.length > 0 ? (
            <ul className="mt-4 flex list-none flex-wrap gap-2 p-0">
              {badges.map((label) => (
                <li
                  key={label}
                  className="rounded border border-border bg-surface px-2.5 py-1 text-caption text-muted"
                >
                  {label}
                </li>
              ))}
            </ul>
          ) : null}
          {notice ? (
            <div
              className="mt-6 flex gap-3 rounded-lg border border-border border-l-4 border-l-accent bg-surface p-4 shadow-md"
              role="note"
            >
              <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <Text className="font-semibold text-foreground">{notice.title}</Text>
                <Text size="body-sm" tone="muted" className="mt-1">
                  {notice.body}
                </Text>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
