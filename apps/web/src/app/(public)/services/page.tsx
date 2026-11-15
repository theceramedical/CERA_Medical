import { ServicePortfolio } from '../../../components/services/service-portfolio.tsx';
import { serviceSections } from '../../../lib/cms/content-draft.ts';
import { liveContent } from '../../../lib/cms/live-content.ts';
import { pageMetadata } from '../../../lib/seo.ts';

import type { Metadata } from 'next';

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: 'Our Services',
    description:
      'Preclinical studies, molecular research and biomedical data analysis from CERA Medical.',
    path: '/services',
  });
}
export default async function ServicesPage() {
  const rows = await liveContent('services');
  if (rows === null) return <ServicePortfolio />;
  const pillars = rows.flatMap(({ published: p }) =>
    p
      ? [
          {
            slug: p.slug,
            title: p.title,
            summary: p.summary,
            anchors: serviceSections(p.body).map((s) => ({ label: s.heading, anchor: s.anchor })),
          },
        ]
      : [],
  );
  return <ServicePortfolio pillars={pillars} />;
}
