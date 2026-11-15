import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { CONTENT_KINDS, emptyContentDraft, parseContentDraft } from './content-draft.ts';
import { contentSeeds } from './content-seeds.ts';
import { contentDocument, hideContent, saveContent, seedContent } from './content-store.ts';

import type { D1Database } from '../cloudflare/runtime.ts';

function database() {
  const writes: { sql: string; values: unknown[] }[] = [];
  const db = {
    prepare(sql: string) {
      return {
        bind(...values: unknown[]) {
          return {
            run: () => {
              writes.push({ sql, values });
              return Promise.resolve({});
            },
          };
        },
      };
    },
    batch: () => Promise.resolve([]),
  } as unknown as D1Database;
  return { db, writes };
}

describe('CMS publishing lifecycle', () => {
  it('keeps incomplete publish attempts private but saves their draft', async () => {
    const { db, writes } = database();
    expect(
      await saveContent(
        db,
        emptyContentDraft('articles', 'new-note', 'New note'),
        'editor@example.com',
        true,
      ),
    ).toBe(false);
    expect(writes[0]?.sql).not.toContain('published_json =');
  });
  it('publishes the exact saved snapshot and preserves it on later draft saves', async () => {
    const { db, writes } = database();
    const draft = {
      ...emptyContentDraft('articles', 'new-note', 'New note'),
      summary: 'Summary',
      body: 'Complete article.',
    };
    expect(await saveContent(db, draft, 'editor@example.com', true)).toBe(true);
    expect(writes[0]?.values[0]).toBe(writes[0]?.values[1]);
    await saveContent(db, { ...draft, title: 'Unpublished change' }, 'editor@example.com', false);
    expect(writes[1]?.sql).not.toContain('published_json =');
    expect(contentDocument(draft).title).toBe('New note');
  });
  it('retains deletion tombstones so the seed cannot resurrect deleted content', async () => {
    const { db, writes } = database();
    await hideContent(db, 'services', 'my-service', 'editor@example.com', true);
    expect(writes[0]?.sql).toContain('deleted_at = CASE');
    expect(writes[0]?.sql).toContain('published_json = NULL');
    expect(writes[0]?.values[0]).toBe(1);
    await seedContent(db, []);
  });
  it('preserves all approved seed content in valid editable drafts', () => {
    for (const kind of CONTENT_KINDS) {
      const drafts = contentSeeds(kind);
      expect(drafts.length).toBeGreaterThan(0);
      for (const draft of drafts)
        expect(parseContentDraft(draft), `${kind}/${draft.slug}`).toEqual(draft);
    }
  });
});
