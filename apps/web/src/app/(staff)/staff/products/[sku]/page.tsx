import { Badge } from '@cera/ui/badge';
import { Text } from '@cera/ui/typography';
import { ArrowLeft, ImageUp } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';

import { AppLink } from '../../../../../components/link.tsx';
import { PageHeader } from '../../../../../components/page-header.tsx';
import { PendingSubmitButton } from '../../../../../components/pending-submit-button.tsx';
import { getSession } from '../../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../../lib/auth/staff-roles.ts';
import { getCatalogueEntry } from '../../../../../lib/catalogue/catalogue-store.ts';
import {
  priceMinorToInput,
  PRODUCT_AVAILABILITIES,
  PRODUCT_AVAILABILITY_LABELS,
} from '../../../../../lib/catalogue/product-draft.ts';
import { getCloudflareDatabase } from '../../../../../lib/cloudflare/runtime.ts';
import { deleteDraft, saveProduct, unpublishProduct } from '../actions.ts';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Edit product' };

const SAVED_MESSAGES: Readonly<Record<string, string>> = {
  created: 'Draft created. Add the copy and photography, then publish.',
  draft: 'Draft saved. The public catalogue still shows the last published version.',
  published: 'Published. The public catalogue now shows these changes.',
  unpublished: 'Unpublished. The product is hidden from the public catalogue.',
};

const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  exists: 'That SKU already exists.',
  incomplete: 'Add a title and a description before publishing. The draft was saved.',
  invalid: 'Check the required fields and the price, then save again.',
  invalid_image: 'Use a JPEG, PNG, WebP or AVIF image under 8 MB.',
};

const CATEGORY_OPTIONS = [
  { value: 'reagents', label: 'Laboratory Reagents & Kits' },
  { value: 'preclinical', label: 'Preclinical & Animal Research' },
  { value: 'catalogue', label: 'Catalogue product' },
] as const;

export default async function StaffProductEditorPage({
  params,
  searchParams,
}: {
  readonly params: Promise<{ sku: string }>;
  readonly searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const session = await getSession();
  if (session === null || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');

  const { sku } = await params;
  const db = await getCloudflareDatabase();
  if (db === null) redirect('/staff/products?error=unavailable');

  const entry = await getCatalogueEntry(db, sku);
  if (entry === null) notFound();

  const draft = entry.draft;
  const { saved, error } = await searchParams;

  return (
    <>
      <PageHeader title={draft.title} lede={`SKU ${entry.sku}`}>
        <AppLink
          href="/staff/products"
          className="mb-4 inline-flex items-center gap-2 text-caption font-semibold text-primary no-underline hover:underline"
        >
          <ArrowLeft size={15} aria-hidden="true" /> All products
        </AppLink>
      </PageHeader>

      <div className="mx-auto max-w-site px-4 py-8 sm:px-6 sm:py-12 md:px-10">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Badge tone={entry.status === 'published' ? 'success' : 'warning'}>
            {entry.status === 'published' ? 'Published' : 'Draft'}
          </Badge>
          {entry.publishedAt === null ? null : (
            <Text size="caption" tone="muted">
              Last published{' '}
              {new Date(entry.publishedAt * 1000).toLocaleString('en-GB', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </Text>
          )}
        </div>

        {saved !== undefined && SAVED_MESSAGES[saved] !== undefined ? (
          <div
            role="status"
            className="mb-6 rounded-lg border border-success-500/30 bg-success-50 p-4 text-body-sm text-success-700"
          >
            {SAVED_MESSAGES[saved]}
          </div>
        ) : null}
        {error !== undefined && ERROR_MESSAGES[error] !== undefined ? (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-danger-500/30 bg-danger-50 p-4 text-body-sm text-danger-700"
          >
            {ERROR_MESSAGES[error]}
          </div>
        ) : null}

        <form action={saveProduct} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <input type="hidden" name="sku" value={entry.sku} />
          <input type="hidden" name="currentImageUrl" value={draft.imageUrl ?? ''} />

          <div className="grid gap-6 rounded-lg border border-border bg-surface p-5 sm:p-6">
            <Field label="Title" htmlFor="title">
              <input
                id="title"
                name="title"
                required
                maxLength={200}
                defaultValue={draft.title}
                className={INPUT}
              />
            </Field>

            <Field
              label="Description"
              htmlFor="description"
              hint="Required before publishing. You can save a draft without it."
            >
              <textarea
                id="description"
                name="description"
                rows={6}
                maxLength={4000}
                defaultValue={draft.description}
                className={cn(INPUT, 'h-auto py-2.5 leading-relaxed')}
              />
            </Field>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Category" htmlFor="category">
                <select
                  id="category"
                  name="category"
                  defaultValue={draft.category}
                  className={INPUT}
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Category label" htmlFor="categoryLabel">
                <input
                  id="categoryLabel"
                  name="categoryLabel"
                  required
                  maxLength={80}
                  defaultValue={draft.categoryLabel}
                  className={INPUT}
                />
              </Field>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Pack size" htmlFor="packLabel">
                <input
                  id="packLabel"
                  name="packLabel"
                  maxLength={120}
                  defaultValue={draft.packLabel}
                  placeholder="96 reactions"
                  className={INPUT}
                />
              </Field>

              <Field
                label="Price (PKR)"
                htmlFor="price"
                hint="Leave blank to show Price on enquiry."
              >
                <input
                  id="price"
                  name="price"
                  inputMode="decimal"
                  defaultValue={priceMinorToInput(draft.priceMinor)}
                  placeholder="Price on enquiry"
                  className={INPUT}
                />
              </Field>
            </div>

            <Field label="Specifications" htmlFor="specs" hint="One per line. Up to twelve.">
              <textarea
                id="specs"
                name="specs"
                rows={5}
                defaultValue={draft.specs.join('\n')}
                className={cn(INPUT, 'h-auto py-2.5 leading-relaxed')}
              />
            </Field>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Availability" htmlFor="availability">
                <select
                  id="availability"
                  name="availability"
                  defaultValue={draft.availability}
                  className={INPUT}
                >
                  {PRODUCT_AVAILABILITIES.map((value) => (
                    <option key={value} value={value}>
                      {PRODUCT_AVAILABILITY_LABELS[value]}
                    </option>
                  ))}
                </select>
              </Field>

              <Field
                label="Display order"
                htmlFor="displayOrder"
                hint="Lower numbers appear first."
              >
                <input
                  id="displayOrder"
                  name="displayOrder"
                  type="number"
                  min={0}
                  max={9999}
                  defaultValue={entry.displayOrder}
                  className={INPUT}
                />
              </Field>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Biosafety level" htmlFor="bsl">
                <select id="bsl" name="bsl" defaultValue={draft.bsl ?? ''} className={INPUT}>
                  <option value="">Not specified</option>
                  <option value="1">BSL-1</option>
                  <option value="2">BSL-2</option>
                </select>
              </Field>

              <label className="flex items-start gap-3 self-end pb-1 text-body-sm text-copy">
                <input
                  type="checkbox"
                  name="isMouseModel"
                  defaultChecked={draft.isMouseModel}
                  className="mt-0.5 size-4 accent-primary"
                />
                Rodent or in vivo product
              </label>
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="text-base font-semibold text-foreground">Photography</h2>
              {draft.imageUrl === null ? (
                <div className="mt-3 flex aspect-[16/10] items-center justify-center rounded-md border border-dashed border-border bg-surface-subtle text-muted">
                  <ImageUp size={26} aria-hidden="true" />
                </div>
              ) : (
                <img
                  src={draft.imageUrl}
                  alt={draft.imageAlt ?? ''}
                  className="mt-3 aspect-[16/10] w-full rounded-md border border-border object-cover"
                />
              )}
              <label className="mt-4 flex flex-col gap-1 text-caption font-medium text-copy">
                Replace image
                <input
                  type="file"
                  name="image"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="mt-1 block w-full text-caption text-muted file:mr-3 file:rounded-md file:border file:border-border file:bg-surface-subtle file:px-3 file:py-2 file:text-caption file:font-semibold file:text-copy"
                />
              </label>
              <Field label="Image description" htmlFor="imageAlt" className="mt-4">
                <input
                  id="imageAlt"
                  name="imageAlt"
                  maxLength={300}
                  defaultValue={draft.imageAlt ?? ''}
                  placeholder="What the photograph shows"
                  className={INPUT}
                />
              </Field>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5">
              <PendingSubmitButton
                pendingLabel="Publishing…"
                name="intent"
                value="publish"
                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-4 text-button font-semibold text-on-primary transition-colors hover:bg-primary-hover"
              >
                Save and publish
              </PendingSubmitButton>
              <PendingSubmitButton
                pendingLabel="Saving draft…"
                name="intent"
                value="draft"
                className="inline-flex h-11 items-center justify-center rounded-md border border-border bg-surface px-4 text-button font-semibold text-copy transition-colors hover:bg-surface-subtle"
              >
                Save draft
              </PendingSubmitButton>
            </div>
          </aside>
        </form>

        {entry.status === 'published' ? (
          <form action={unpublishProduct} className="mt-6">
            <input type="hidden" name="sku" value={entry.sku} />
            <PendingSubmitButton
              pendingLabel="Unpublishing…"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border px-4 text-button font-semibold text-danger-700 transition-colors hover:bg-danger-50"
            >
              Unpublish
            </PendingSubmitButton>
            <Text size="caption" tone="muted" className="mt-2 block">
              Unpublishing removes this product from the public catalogue immediately.
            </Text>
          </form>
        ) : (
          <form action={deleteDraft} className="mt-6">
            <input type="hidden" name="sku" value={entry.sku} />
            <PendingSubmitButton
              pendingLabel="Deleting draft…"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border px-4 text-button font-semibold text-danger-700 transition-colors hover:bg-danger-50"
            >
              Delete draft
            </PendingSubmitButton>
            <Text size="caption" tone="muted" className="mt-2 block">
              Removes this unpublished product. A seeded catalogue product returns to its original
              copy.
            </Text>
          </form>
        )}
      </div>
    </>
  );
}

const INPUT =
  'h-11 w-full rounded-md border border-border bg-surface px-3 text-body-sm text-copy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function cn(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(' ');
}

function Field({
  label,
  htmlFor,
  hint,
  className,
  children,
}: {
  readonly label: string;
  readonly htmlFor: string;
  readonly hint?: string;
  readonly className?: string;
  readonly children: ReactNode;
}) {
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={htmlFor} className="text-caption font-medium text-copy">
        {label}
      </label>
      {children}
      {hint === undefined ? null : (
        <Text size="caption" tone="muted">
          {hint}
        </Text>
      )}
    </div>
  );
}
