import 'server-only';

import type { ContentDocument } from '@cera/contracts';

import { contentBody, contentReady, parseContentDraft, serviceSections } from './content-draft.ts';

import type { ContentDraft, ContentKind } from './content-draft.ts';
import type { D1Database } from '../cloudflare/runtime.ts';

export interface ContentEntry {
  readonly draft: ContentDraft;
  readonly published: ContentDraft | null;
  readonly updatedAt: number;
  readonly publishedAt: number | null;
}
interface Row {
  draftJson: string;
  publishedJson: string | null;
  updatedAt: number;
  publishedAt: number | null;
}
const SELECT = `SELECT draft_json AS draftJson, published_json AS publishedJson, updated_at AS updatedAt, published_at AS publishedAt FROM cms_content`;
function parse(json: string): ContentDraft | null {
  try {
    return parseContentDraft(JSON.parse(json));
  } catch {
    return null;
  }
}
function entry(row: Row): ContentEntry | null {
  const draft = parse(row.draftJson);
  return draft === null
    ? null
    : {
        draft,
        published: row.publishedJson === null ? null : parse(row.publishedJson),
        updatedAt: row.updatedAt,
        publishedAt: row.publishedAt,
      };
}
export async function seedContent(db: D1Database, drafts: readonly ContentDraft[]): Promise<void> {
  const first = drafts[0];
  if (!first) return;
  const initialized = await db
    .prepare('SELECT slug FROM cms_content WHERE kind = ? LIMIT 1')
    .bind(first.kind)
    .first();
  if (initialized !== null) return;
  // Tombstones are retained: deleted seed content must never reappear on a later visit.
  await db.batch(
    drafts.map((draft) =>
      db
        .prepare(
          `INSERT OR IGNORE INTO cms_content (kind, slug, draft_json, published_json, published_at) VALUES (?, ?, ?, ?, unixepoch())`,
        )
        .bind(draft.kind, draft.slug, JSON.stringify(draft), JSON.stringify(draft)),
    ),
  );
}
export async function listContent(
  db: D1Database,
  kind: ContentKind,
): Promise<readonly ContentEntry[]> {
  const rows = await db
    .prepare(`${SELECT} WHERE kind = ? AND deleted_at IS NULL ORDER BY slug`)
    .bind(kind)
    .all<Row>();
  return (rows.results ?? [])
    .map(entry)
    .filter((v): v is ContentEntry => v !== null)
    .sort((a, b) => a.draft.displayOrder - b.draft.displayOrder);
}
export async function getContent(
  db: D1Database,
  kind: ContentKind,
  slug: string,
): Promise<ContentEntry | null> {
  const row = await db
    .prepare(`${SELECT} WHERE kind = ? AND slug = ? AND deleted_at IS NULL`)
    .bind(kind, slug)
    .first<Row>();
  return row === null ? null : entry(row);
}
export async function createContent(
  db: D1Database,
  draft: ContentDraft,
  email: string,
): Promise<boolean> {
  const exists = await db
    .prepare('SELECT slug FROM cms_content WHERE kind = ? AND slug = ?')
    .bind(draft.kind, draft.slug)
    .first();
  if (exists !== null) return false;
  await db
    .prepare('INSERT INTO cms_content (kind, slug, draft_json, updated_by) VALUES (?, ?, ?, ?)')
    .bind(draft.kind, draft.slug, JSON.stringify(draft), email)
    .run();
  return true;
}
export async function saveContent(
  db: D1Database,
  draft: ContentDraft,
  email: string,
  publish: boolean,
): Promise<boolean> {
  const ready = contentReady(draft);
  const json = JSON.stringify(draft);
  if (publish && ready) {
    await db
      .prepare(
        `UPDATE cms_content SET draft_json = ?, published_json = ?, published_at = unixepoch(), updated_at = unixepoch(), updated_by = ? WHERE kind = ? AND slug = ? AND deleted_at IS NULL`,
      )
      .bind(json, json, email, draft.kind, draft.slug)
      .run();
  } else {
    await db
      .prepare(
        `UPDATE cms_content SET draft_json = ?, updated_at = unixepoch(), updated_by = ? WHERE kind = ? AND slug = ? AND deleted_at IS NULL`,
      )
      .bind(json, email, draft.kind, draft.slug)
      .run();
  }
  return !publish || ready;
}
export async function hideContent(
  db: D1Database,
  kind: ContentKind,
  slug: string,
  email: string,
  remove: boolean,
): Promise<void> {
  await db
    .prepare(
      `UPDATE cms_content SET published_json = NULL, deleted_at = CASE WHEN ? = 1 THEN unixepoch() ELSE NULL END, updated_at = unixepoch(), updated_by = ? WHERE kind = ? AND slug = ?`,
    )
    .bind(remove ? 1 : 0, email, kind, slug)
    .run();
}
export function contentDocument(draft: ContentDraft, stamp: number | null = null): ContentDocument {
  const date = new Date((stamp ?? 1792022400) * 1000).toISOString();
  return {
    id: `cms-${draft.kind}-${draft.slug}`,
    type: draft.kind === 'articles' ? 'post' : 'servicePresentation',
    slug: draft.slug,
    title: draft.title,
    excerpt: draft.summary,
    body: { ...contentBody(draft.body), category: draft.category },
    ...(draft.kind === 'services'
      ? {
          layout: [
            { blockType: 'serviceSections', sections: serviceSections(draft.body) },
          ] as unknown,
        }
      : {}),
    ...(draft.imageUrl ? { coverImageUrl: draft.imageUrl, coverImageAlt: draft.imageAlt } : {}),
    seo: {
      title: draft.seoTitle || draft.title.slice(0, 70),
      description: draft.seoDescription || draft.summary.slice(0, 180),
      canonicalUrl: null,
      ogImageId: null,
      noIndex: draft.noIndex,
    },
    mediaIds: [],
    status: 'published',
    authorId: null,
    approverId: null,
    publishedAt: date,
    createdAt: date,
    updatedAt: date,
  };
}
