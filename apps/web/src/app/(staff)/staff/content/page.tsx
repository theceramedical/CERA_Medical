import { redirect } from 'next/navigation';

import { AppLink } from '../../../../components/link.tsx';
import { PageHeader } from '../../../../components/page-header.tsx';
import { getSession } from '../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../lib/auth/staff-roles.ts';
import { CONTENT_KINDS } from '../../../../lib/cms/content-draft.ts';

export default async function ContentHome() {
  const session = await getSession();
  if (!session || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');
  return (
    <>
      <PageHeader
        title="Website content"
        lede="Create and publish projects, articles and services without editing code."
      />
      <div className="mx-auto grid max-w-site gap-6 px-4 py-10 sm:grid-cols-3">
        {CONTENT_KINDS.map((kind) => (
          <AppLink
            key={kind}
            href={`/staff/content/${kind}`}
            className="rounded-lg border border-border bg-surface p-6 text-xl font-semibold capitalize text-primary"
          >
            Manage {kind} →
          </AppLink>
        ))}
        <p className="sm:col-span-3 text-muted">
          Drafts stay private until published. Deleting removes content from the website. Products
          have their own catalogue editor.
        </p>
        <AppLink href="/staff/products">Manage products →</AppLink>
      </div>
    </>
  );
}
