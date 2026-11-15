import { notFound, redirect } from 'next/navigation';

import { AppLink } from '../../../../../../../components/link.tsx';
import { PageHeader } from '../../../../../../../components/page-header.tsx';
import { RichText } from '../../../../../../../components/rich-text.tsx';
import { getSession } from '../../../../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../../../../lib/auth/staff-roles.ts';
import { getCloudflareDatabase } from '../../../../../../../lib/cloudflare/runtime.ts';
import { contentBody, isContentKind } from '../../../../../../../lib/cms/content-draft.ts';
import { getContent } from '../../../../../../../lib/cms/content-store.ts';

export default async function Preview({
  params,
}: {
  readonly params: Promise<{ kind: string; slug: string }>;
}) {
  const session = await getSession();
  if (!session || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');
  const { kind, slug } = await params;
  if (!isContentKind(kind)) notFound();
  const db = await getCloudflareDatabase();
  if (!db) notFound();
  const entry = await getContent(db, kind, slug);
  if (!entry) notFound();
  const d = entry.draft;
  return (
    <>
      <PageHeader title={d.title} lede={d.summary} />
      <article className="mx-auto max-w-site space-y-6 px-4 py-8">
        <p className="rounded bg-surface-tint p-4">
          Private preview of your saved draft. This does not publish it.
        </p>
        <AppLink href={`/staff/content/${kind}/${slug}`}>← Back to editor</AppLink>
        {d.imageUrl ? (
          <img
            src={d.imageUrl}
            alt={d.imageAlt}
            className="max-h-96 max-w-full rounded object-contain"
          />
        ) : null}
        <RichText body={contentBody(d.body)} />
      </article>
    </>
  );
}
