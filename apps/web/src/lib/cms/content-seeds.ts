import { SERVICE_CATEGORY_PAGES } from '../../components/services/category-service-details.tsx';
import { extendedArticleSections } from '../../content/article-extended-copy.ts';
import { HOMEPAGE_ARTICLES } from '../../content/homepage.ts';
import { FALLBACK_CLIENT_PROJECTS } from '../projects/listPublishedProjects.ts';

import { emptyContentDraft } from './content-draft.ts';

import type { ContentDraft, ContentKind } from './content-draft.ts';

export function contentSeeds(kind: ContentKind): readonly ContentDraft[] {
  if (kind === 'projects')
    return FALLBACK_CLIENT_PROJECTS.map((p, index) => ({
      ...emptyContentDraft(kind, p.slug, p.title),
      summary: p.summary,
      category: p.category,
      projectStatus: p.status,
      imageUrl: p.imageUrl ?? '',
      imageAlt: p.imageAlt ?? '',
      publicationUrl: p.publicationUrl ?? '',
      displayOrder: index,
    }));
  if (kind === 'articles')
    return HOMEPAGE_ARTICLES.map((p, index) => ({
      ...emptyContentDraft(kind, p.slug, p.title),
      summary: p.excerpt,
      category: p.category,
      imageUrl: p.coverSrc,
      imageAlt: p.title,
      displayOrder: index,
      body:
        (extendedArticleSections(p.slug) ?? [])
          .map(
            (s) =>
              `## ${s.heading}\n\n${s.paragraphs.join('\n\n')}${s.bullets ? `\n\n${s.bullets.map((b) => `- ${b}`).join('\n')}` : ''}`,
          )
          .join('\n\n') || p.excerpt,
    }));
  return Object.entries(SERVICE_CATEGORY_PAGES).map(([slug, p], index) => ({
    ...emptyContentDraft(kind, slug, p.title),
    summary: p.intro,
    displayOrder: index,
    body: p.sections
      .map(
        (s) =>
          `## ${s.heading}\n\n${s.description ?? ''}${s.points ? `\n\n${s.points.map((b) => `- ${b}`).join('\n')}` : ''}`,
      )
      .join('\n\n'),
  }));
}
