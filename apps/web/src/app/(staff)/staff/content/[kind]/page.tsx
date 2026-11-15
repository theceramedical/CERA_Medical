import { notFound, redirect } from 'next/navigation';

import { AppLink } from '../../../../../components/link.tsx';
import { PageHeader } from '../../../../../components/page-header.tsx';
import { PendingSubmitButton } from '../../../../../components/pending-submit-button.tsx';
import { getSession } from '../../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../../lib/auth/staff-roles.ts';
import { isContentKind } from '../../../../../lib/cms/content-draft.ts';
import { liveContent } from '../../../../../lib/cms/live-content.ts';
import { createContentAction } from '../actions.ts';

export default async function ContentList({
  params,
  searchParams,
}: {
  readonly params: Promise<{ kind: string }>;
  readonly searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  const session = await getSession();
  if (!session || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');
  const { kind } = await params;
  if (!isContentKind(kind)) notFound();
  const entries = await liveContent(kind);
  const { error, saved } = await searchParams;
  const writable = session.roles.some((r) => r === 'administrator' || r === 'operations_manager');
  return (
    <>
      <PageHeader
        title={`Manage ${kind}`}
        lede="Save privately as a draft, preview, then publish when ready."
      />
      <div className="mx-auto max-w-site space-y-6 px-4 py-8">
        <AppLink href="/staff/content">← All website content</AppLink>
        {error ? (
          <p role="alert">
            {error === 'exists'
              ? 'That URL is already in use or was previously deleted. Choose a new slug.'
              : 'The request could not be completed. Check your fields and try again.'}
          </p>
        ) : null}
        {saved ? <p role="status">Content deleted.</p> : null}
        {entries === null ? (
          <p>Content database unavailable in this environment.</p>
        ) : (
          <>
            <ul className="space-y-3">
              {entries.map((e) => (
                <li key={e.draft.slug}>
                  <AppLink
                    href={`/staff/content/${kind}/${e.draft.slug}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface p-5"
                  >
                    <span>
                      <strong>{e.draft.title}</strong>
                      <span className="block text-caption text-muted">
                        /{kind}/{e.draft.slug}
                      </span>
                    </span>
                    <span>{e.published ? 'Published' : 'Draft'} →</span>
                  </AppLink>
                </li>
              ))}
            </ul>
            {entries.length === 0 ? <p>No content yet. Create your first draft below.</p> : null}
            {writable ? (
              <section className="rounded-lg border border-border bg-surface p-6">
                <h2 className="mb-4 text-h3">
                  Add{' '}
                  {kind === 'articles'
                    ? 'an article'
                    : kind === 'services'
                      ? 'a service'
                      : 'a project'}
                </h2>
                <form action={createContentAction} className="grid gap-4 sm:grid-cols-2">
                  <input type="hidden" name="kind" value={kind} />
                  <label>
                    URL slug
                    <input
                      name="slug"
                      required
                      maxLength={64}
                      pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      placeholder="my-new-entry"
                      className="mt-1 block w-full rounded border border-border-control p-3"
                    />
                    <span className="text-caption text-muted">
                      Lowercase letters, numbers and hyphens. Fixed after creation.
                    </span>
                  </label>
                  <label>
                    Title
                    <input
                      name="title"
                      required
                      maxLength={200}
                      className="mt-1 block w-full rounded border border-border-control p-3"
                    />
                  </label>
                  <PendingSubmitButton
                    pendingLabel="Creating draft…"
                    className="inline-flex items-center justify-center gap-2 rounded bg-primary p-3 text-on-primary"
                  >
                    Create draft
                  </PendingSubmitButton>
                </form>
              </section>
            ) : (
              <p>Your account has read-only access.</p>
            )}
          </>
        )}
      </div>
    </>
  );
}
