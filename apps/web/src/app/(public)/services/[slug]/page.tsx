import { notFound } from 'next/navigation';

import {
  CategoryServiceDetails,
  serviceCategoryMetadata,
} from '../../../../components/services/category-service-details.tsx';
import { getCloudflareDatabase } from '../../../../lib/cloudflare/runtime.ts';
import { getPublishedDocument } from '../../../../lib/cms/client.ts';
import { pageMetadata } from '../../../../lib/seo.ts';

import type { Metadata } from 'next';

export async function generateMetadata({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const presentation = await getPublishedDocument('servicePresentation', slug);
  const page =
    (await getCloudflareDatabase()) && presentation === null
      ? null
      : serviceCategoryMetadata(slug, presentation);
  if (page === null) {
    return pageMetadata({
      title: 'Service not found',
      description: 'That service could not be found.',
      path: `/services/${slug}`,
      noIndex: true,
    });
  }
  return pageMetadata({
    title: presentation?.seo.title ?? page.title,
    description: presentation?.seo.description ?? page.intro,
    path: `/services/${slug}`,
    noIndex: presentation?.seo.noIndex === true,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  readonly params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const presentation = await getPublishedDocument('servicePresentation', slug);
  if ((await getCloudflareDatabase()) && presentation === null) notFound();
  if (serviceCategoryMetadata(slug, presentation) === null) notFound();
  return <CategoryServiceDetails slug={slug} document={presentation} />;
}
