export const CONTENT_KINDS = ['projects', 'articles', 'services'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];
export const PROJECT_CATEGORIES = [
  'Preclinical Studies',
  'Molecular Research',
  'Biomedical Data Analysis',
] as const;

export interface ContentDraft {
  readonly kind: ContentKind;
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly body: string;
  readonly category: string;
  readonly projectStatus: 'Running' | 'Completed';
  readonly publicationUrl: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly seoTitle: string;
  readonly seoDescription: string;
  readonly noIndex: boolean;
  readonly displayOrder: number;
}

export function isContentKind(value: string): value is ContentKind {
  return (CONTENT_KINDS as readonly string[]).includes(value);
}

export function emptyContentDraft(kind: ContentKind, slug: string, title: string): ContentDraft {
  return {
    kind,
    slug,
    title,
    summary: '',
    body: '',
    category: kind === 'projects' ? PROJECT_CATEGORIES[0] : '',
    projectStatus: 'Running',
    publicationUrl: '',
    imageUrl: '',
    imageAlt: '',
    seoTitle: '',
    seoDescription: '',
    noIndex: false,
    displayOrder: 0,
  };
}

export function parseContentDraft(input: unknown): ContentDraft | null {
  if (input === null || typeof input !== 'object') return null;
  const v = input as Record<string, unknown>;
  if (typeof v.kind !== 'string' || !isContentKind(v.kind)) return null;
  const limits: Readonly<Record<string, number>> = {
    slug: 64,
    title: 200,
    summary: 2000,
    body: 60000,
    category: 100,
    publicationUrl: 1000,
    imageUrl: 1000,
    imageAlt: 300,
    seoTitle: 70,
    seoDescription: 180,
  };
  for (const [key, limit] of Object.entries(limits)) {
    if (typeof v[key] !== 'string' || v[key].length > limit) return null;
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v.slug as string) || !(v.title as string).trim())
    return null;
  if (v.projectStatus !== 'Running' && v.projectStatus !== 'Completed') return null;
  if (v.kind === 'projects' && !(PROJECT_CATEGORIES as readonly unknown[]).includes(v.category))
    return null;
  if (
    typeof v.noIndex !== 'boolean' ||
    !Number.isInteger(v.displayOrder) ||
    Number(v.displayOrder) < 0 ||
    Number(v.displayOrder) > 100000
  )
    return null;
  if (v.publicationUrl && !safeHttps(v.publicationUrl as string)) return null;
  if (v.imageUrl && !/^\/(?:media|images)\/[A-Za-z0-9/_.-]+$/.test(v.imageUrl as string))
    return null;
  if ((v.imageUrl as string).includes('..')) return null;
  return v as unknown as ContentDraft;
}

function safeHttps(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function contentReady(draft: ContentDraft): boolean {
  return Boolean(
    draft.title.trim() &&
    draft.summary.trim() &&
    (draft.kind === 'projects' || draft.body.trim()) &&
    (!draft.imageUrl || draft.imageAlt.trim()),
  );
}

/** Constrained Markdown: headings, paragraphs and bullet lists. Never interprets HTML. */
export function contentBody(text: string) {
  return {
    managed: true,
    root: {
      children: text
        .split(/\n\s*\n/)
        .filter((part) => part.trim())
        .map((part) => {
          const heading = /^(#{2,4}) (.+)$/.exec(part.trim());
          if (heading)
            return {
              type: 'heading',
              tag: `h${heading[1]?.length ?? 2}`,
              children: [{ type: 'text', text: heading[2] ?? '' }],
            };
          if (part.split('\n').every((line) => line.startsWith('- ')))
            return {
              type: 'list',
              tag: 'ul',
              children: part.split('\n').map((line) => ({
                type: 'listitem',
                children: [{ type: 'text', text: line.slice(2) }],
              })),
            };
          return { type: 'paragraph', children: [{ type: 'text', text: part.trim() }] };
        }),
    },
  };
}

export function serviceSections(text: string) {
  return text
    .split(/^## /m)
    .filter((part) => part.trim())
    .map((part, index) => {
      const [heading = 'Overview', ...lines] = part.trim().split('\n');
      return {
        anchor:
          heading
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || `section-${index}`,
        heading,
        description: lines
          .filter((line) => !line.startsWith('- '))
          .join('\n')
          .trim(),
        points: lines
          .filter((line) => line.startsWith('- '))
          .map((line) => ({ text: line.slice(2) })),
      };
    });
}
