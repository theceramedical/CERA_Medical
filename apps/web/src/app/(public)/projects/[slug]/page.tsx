import { notFound } from 'next/navigation';

import { AppLink } from '../../../../components/link.tsx';
import { MarketingPageHeader } from '../../../../components/marketing-page-header.tsx';
import { RichText } from '../../../../components/rich-text.tsx';
import { contentBody } from '../../../../lib/cms/content-draft.ts';
import { contentSeeds } from '../../../../lib/cms/content-seeds.ts';
import { liveContent } from '../../../../lib/cms/live-content.ts';
import { pageMetadata } from '../../../../lib/seo.ts';

async function project(slug: string) {
  const rows = await liveContent('projects');
  return rows === null
    ? contentSeeds('projects').find((p) => p.slug === slug)
    : rows.find((r) => r.published?.slug === slug)?.published;
}
export async function generateMetadata({ params }: { readonly params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await project(slug);
  return pageMetadata({
    title: p ? p.seoTitle || p.title : 'Project not found',
    description: p ? p.seoDescription || p.summary : 'This project is unavailable.',
    path: `/projects/${slug}`,
    noIndex: !p || p.noIndex,
  });
}
export default async function ProjectDetail({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = await project(slug);
  if (!p) notFound();
  return (
    <>
      <MarketingPageHeader
        title={p.title}
        lede={p.summary}
        eyebrow={`${p.category} · ${p.projectStatus}`}
      />
      <article className="mx-auto max-w-site space-y-6 px-4 py-10">
        <AppLink href="/projects">← All projects</AppLink>
        {p.imageUrl ? (
          <img
            src={p.imageUrl}
            alt={p.imageAlt}
            className="max-h-96 w-full rounded-lg object-cover"
          />
        ) : null}
        <RichText body={contentBody(p.body)} />
        {p.publicationUrl ? (
          <a href={p.publicationUrl} rel="noreferrer" target="_blank">
            View publication →
          </a>
        ) : null}
      </article>
    </>
  );
}
