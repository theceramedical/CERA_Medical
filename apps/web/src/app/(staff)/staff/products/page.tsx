import { Badge } from '@cera/ui/badge';
import { Text } from '@cera/ui/typography';
import { ArrowRight, FlaskConical, Plus } from 'lucide-react';
import { redirect } from 'next/navigation';

import { AppLink } from '../../../../components/link.tsx';
import { PageHeader } from '../../../../components/page-header.tsx';
import { PendingSubmitButton } from '../../../../components/pending-submit-button.tsx';
import { getSession } from '../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../lib/auth/staff-roles.ts';
import {
  ensureCatalogueSeeded,
  listCatalogueEntries,
} from '../../../../lib/catalogue/catalogue-store.ts';
import { getCloudflareDatabase } from '../../../../lib/cloudflare/runtime.ts';

import { createProduct } from './actions.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Products' };

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  invalid_new: 'Enter a SKU and a title. The SKU may use letters, numbers and hyphens only.',
  exists: 'That SKU already exists. Open it from the list below.',
  read_only: 'Your role can view products but not change them.',
  unavailable: 'The catalogue database is not available right now.',
  published_delete: 'Unpublish a product before deleting it.',
};

const SAVED_MESSAGES: Readonly<Record<string, string>> = {
  deleted: 'Draft deleted.',
};

export default async function StaffProductsPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const session = await getSession();
  if (session === null || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');

  const db = await getCloudflareDatabase();
  if (db === null) {
    return (
      <>
        <PageHeader title="Products" lede="Edit catalogue copy, photography and prices." />
        <div className="mx-auto max-w-site px-4 py-8 sm:px-6 md:px-10">
          <Text tone="muted">The catalogue database is not available in this environment.</Text>
        </div>
      </>
    );
  }

  await ensureCatalogueSeeded(db);
  const entries = await listCatalogueEntries(db);
  const { error, saved } = await searchParams;

  return (
    <>
      <PageHeader title="Products" lede="Edit catalogue copy, photography and prices." />
      <div className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 md:px-10">
        {error !== undefined && ERROR_MESSAGES[error] !== undefined ? (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-border bg-surface p-4 text-body-sm text-copy"
          >
            {ERROR_MESSAGES[error]}
          </div>
        ) : null}
        {saved !== undefined && SAVED_MESSAGES[saved] !== undefined ? (
          <div
            role="status"
            className="mb-6 rounded-lg border border-border bg-surface p-4 text-body-sm text-copy"
          >
            {SAVED_MESSAGES[saved]}
          </div>
        ) : null}

        <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <Text tone="muted" className="max-w-xl">
            Saving keeps your edits private. Publish copies them to the public catalogue. Checkout
            stays off, so every product keeps its enquiry action.
          </Text>
        </div>

        <ul className="grid list-none gap-3 p-0">
          {entries.map((entry) => (
            <li key={entry.sku}>
              <AppLink
                href={`/staff/products/${encodeURIComponent(entry.sku.toLowerCase())}`}
                className="group flex items-center gap-4 rounded-lg border border-border bg-surface p-4 no-underline transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:p-5"
              >
                {entry.draft.imageUrl === null ? (
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-md border border-border bg-surface-subtle text-muted">
                    <FlaskConical size={22} aria-hidden="true" />
                  </span>
                ) : (
                  <img
                    src={entry.draft.imageUrl}
                    alt=""
                    className="size-14 shrink-0 rounded-md border border-border object-cover"
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-copy">
                    {entry.draft.title}
                  </span>
                  <span className="mt-1 block font-mono text-caption text-muted">{entry.sku}</span>
                </span>
                <Badge tone={entry.status === 'published' ? 'success' : 'warning'}>
                  {entry.status === 'published' ? 'Published' : 'Draft'}
                </Badge>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                />
              </AppLink>
            </li>
          ))}
        </ul>

        <section
          aria-labelledby="new-product"
          className="mt-10 rounded-lg border border-border bg-surface p-5 sm:p-6"
        >
          <h2 id="new-product" className="text-lg font-semibold text-foreground">
            Add a product
          </h2>
          <Text size="body-sm" tone="muted" className="mt-1">
            New products start as drafts. Add the copy and photography before publishing.
          </Text>
          <form
            action={createProduct}
            className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto]"
          >
            <label className="flex flex-col gap-1 text-caption font-medium text-copy">
              SKU
              <input
                name="sku"
                required
                maxLength={64}
                placeholder="CR-MOL-4001"
                className="h-11 rounded-md border border-border bg-surface px-3 font-mono text-body-sm text-copy"
              />
            </label>
            <label className="flex flex-col gap-1 text-caption font-medium text-copy">
              Title
              <input
                name="title"
                required
                maxLength={200}
                placeholder="Product name"
                className="h-11 rounded-md border border-border bg-surface px-3 text-body-sm text-copy"
              />
            </label>
            <PendingSubmitButton
              pendingLabel="Creating draft…"
              className="inline-flex h-11 items-center justify-center gap-2 self-end rounded-md bg-primary px-4 text-button font-semibold text-on-primary transition-colors hover:bg-primary-hover"
            >
              <Plus size={16} aria-hidden="true" /> Create draft
            </PendingSubmitButton>
          </form>
        </section>
      </div>
    </>
  );
}
