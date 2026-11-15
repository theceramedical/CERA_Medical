import { notFound, redirect } from 'next/navigation';

import { AppLink } from '../../../../../../components/link.tsx';
import { PageHeader } from '../../../../../../components/page-header.tsx';
import { PendingSubmitButton } from '../../../../../../components/pending-submit-button.tsx';
import { getSession } from '../../../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../../../lib/auth/staff-roles.ts';
import { getCloudflareDatabase } from '../../../../../../lib/cloudflare/runtime.ts';
import { isContentKind, PROJECT_CATEGORIES } from '../../../../../../lib/cms/content-draft.ts';
import { getContent } from '../../../../../../lib/cms/content-store.ts';
import { hideContentAction, saveContentAction } from '../../actions.ts';

const INPUT =
  'mt-1 block w-full rounded-md border border-border-control bg-surface px-3 py-2 text-copy';
const BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-on-primary disabled:cursor-wait';
const ERRORS: Readonly<Record<string, string>> = {
  incomplete:
    'Draft saved. Publishing requires a title, summary, article/service body, and alternative text for any image.',
  invalid: 'Check field lengths, category, display order and publication URL (HTTPS only).',
  image: 'Use a JPEG, PNG, WebP or AVIF image up to 8 MB.',
  unavailable: 'Media storage is unavailable. Please try again.',
  confirm: 'Tick the confirmation box before deleting.',
};

export default async function ContentEditor({
  params,
  searchParams,
}: {
  readonly params: Promise<{ kind: string; slug: string }>;
  readonly searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const session = await getSession();
  if (!session || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');
  const { kind, slug } = await params;
  if (!isContentKind(kind)) notFound();
  const db = await getCloudflareDatabase();
  if (!db) redirect('/staff/content');
  const entry = await getContent(db, kind, slug);
  if (!entry) notFound();
  const { draft: d } = entry;
  const { saved, error } = await searchParams;
  const writable = session.roles.some((r) => r === 'administrator' || r === 'operations_manager');
  return (
    <>
      <PageHeader
        title={d.title}
        lede={`${entry.published ? 'Published' : 'Private draft'} · /${kind}/${slug}`}
      />
      <div className="mx-auto max-w-site space-y-6 px-4 py-8">
        <div className="flex flex-wrap gap-5">
          <AppLink href={`/staff/content/${kind}`}>← All {kind}</AppLink>
          <AppLink href={`/staff/content/${kind}/${slug}/preview`}>Preview saved draft</AppLink>
          {entry.published ? <AppLink href={`/${kind}/${slug}`}>View public page</AppLink> : null}
        </div>
        {saved ? (
          <p role="status">
            {saved === 'published'
              ? 'Published. Your changes are live.'
              : saved === 'unpublished'
                ? 'Unpublished. This item is no longer public.'
                : 'Draft saved privately.'}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="rounded border border-danger-500 p-4">
            {ERRORS[error] ?? 'Unable to save. Please try again.'}
          </p>
        ) : null}
        <form action={saveContentAction}>
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="slug" value={slug} />
          <fieldset
            disabled={!writable}
            className="grid gap-6 rounded-lg border border-border bg-surface p-5 sm:p-8"
          >
            <label>
              Title
              <input
                name="title"
                required
                maxLength={200}
                defaultValue={d.title}
                className={INPUT}
              />
            </label>
            <label>
              Summary / introduction
              <textarea
                name="summary"
                maxLength={2000}
                rows={4}
                defaultValue={d.summary}
                className={INPUT}
              />
            </label>
            <label>
              Body / sections
              <textarea
                name="body"
                maxLength={60000}
                rows={18}
                defaultValue={d.body}
                className={INPUT}
              />
              <span className="text-caption text-muted">
                Use “## Heading”, blank lines between paragraphs, and “- ” for bullet points. HTML
                is not rendered. Save before previewing.
              </span>
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label>
                Category
                {kind === 'projects' ? (
                  <select name="category" defaultValue={d.category} className={INPUT}>
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    name="category"
                    maxLength={100}
                    defaultValue={d.category}
                    className={INPUT}
                  />
                )}
              </label>
              <label>
                Display order
                <input
                  name="displayOrder"
                  type="number"
                  min={0}
                  max={100000}
                  step={1}
                  defaultValue={d.displayOrder}
                  className={INPUT}
                />
              </label>
              {kind === 'projects' ? (
                <>
                  <label>
                    Project status
                    <select name="projectStatus" defaultValue={d.projectStatus} className={INPUT}>
                      <option>Running</option>
                      <option>Completed</option>
                    </select>
                  </label>
                  <label>
                    Publication URL
                    <input
                      name="publicationUrl"
                      type="url"
                      maxLength={1000}
                      defaultValue={d.publicationUrl}
                      placeholder="https://…"
                      className={INPUT}
                    />
                  </label>
                </>
              ) : null}
            </div>
            <section className="space-y-4">
              <h2 className="text-h3">Cover image</h2>
              {d.imageUrl ? (
                <>
                  <img
                    src={d.imageUrl}
                    alt={d.imageAlt}
                    className="max-h-64 max-w-full rounded object-contain"
                  />
                  <label className="block">
                    <input type="checkbox" name="removeImage" /> Remove current image
                  </label>
                </>
              ) : null}
              <label className="block">
                Upload image (up to 8 MB)
                <input
                  type="file"
                  name="image"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className={INPUT}
                />
              </label>
              <label className="block">
                Image description
                <input
                  name="imageAlt"
                  maxLength={300}
                  defaultValue={d.imageAlt}
                  className={INPUT}
                />
              </label>
            </section>
            <section className="space-y-4">
              <h2 className="text-h3">Search appearance</h2>
              <label className="block">
                SEO title (optional)
                <input name="seoTitle" maxLength={70} defaultValue={d.seoTitle} className={INPUT} />
              </label>
              <label className="block">
                SEO description (optional)
                <textarea
                  name="seoDescription"
                  rows={3}
                  maxLength={180}
                  defaultValue={d.seoDescription}
                  className={INPUT}
                />
              </label>
              <label className="block">
                <input type="checkbox" name="noIndex" defaultChecked={d.noIndex} /> Ask search
                engines not to index this page
              </label>
            </section>
            <div className="flex flex-wrap gap-4">
              <PendingSubmitButton
                name="intent"
                value="draft"
                pendingLabel="Saving…"
                className={BUTTON}
              >
                Save draft
              </PendingSubmitButton>
              <PendingSubmitButton
                name="intent"
                value="publish"
                pendingLabel="Publishing…"
                className={BUTTON}
              >
                Save and publish
              </PendingSubmitButton>
            </div>
          </fieldset>
        </form>
        {writable ? (
          <form
            action={hideContentAction}
            className="space-y-4 rounded-lg border border-border p-5"
          >
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="slug" value={slug} />
            {entry.published ? (
              <PendingSubmitButton
                name="intent"
                value="unpublish"
                pendingLabel="Unpublishing…"
                className={BUTTON}
              >
                Unpublish
              </PendingSubmitButton>
            ) : null}
            <label className="block">
              <input type="checkbox" name="confirmDelete" /> I confirm that this item should be
              deleted from the website and editor.
            </label>
            <PendingSubmitButton
              name="intent"
              value="delete"
              pendingLabel="Deleting…"
              className="inline-flex items-center gap-2 rounded border border-danger-500 px-4 py-3 text-danger-700"
            >
              Delete content
            </PendingSubmitButton>
          </form>
        ) : (
          <p>Read-only access. Ask an administrator to make changes.</p>
        )}
      </div>
    </>
  );
}
