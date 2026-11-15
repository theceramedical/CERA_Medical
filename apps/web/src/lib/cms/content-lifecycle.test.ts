import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { emptyContentDraft } from './content-draft.ts';
import {
  createContent,
  getContent,
  hideContent,
  listContent,
  saveContent,
  seedContent,
} from './content-store.ts';

import type { D1Database } from '../cloudflare/runtime.ts';

function sqliteDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(
    readFileSync(
      new URL('../../../../../packages/db/d1/0006_content_cms.sql', import.meta.url),
      'utf8',
    ),
  );
  const db = {
    prepare(sql: string) {
      const values: (string | number | null)[] = [];
      const statement = {
        bind(...args: (string | number | null)[]) {
          values.push(...args);
          return statement;
        },
        first() {
          return Promise.resolve(sqlite.prepare(sql).get(...values) ?? null);
        },
        all() {
          return Promise.resolve({ results: sqlite.prepare(sql).all(...values) });
        },
        run() {
          return Promise.resolve(sqlite.prepare(sql).run(...values));
        },
      };
      return statement;
    },
    batch(statements: { run(): Promise<unknown> }[]) {
      return Promise.all(statements.map((s) => s.run()));
    },
  } as unknown as D1Database;
  return { db, sqlite };
}

describe('CMS SQL lifecycle', () => {
  it.each(['projects', 'articles', 'services'] as const)(
    'supports complete %s CRUD without draft leaks or resurrected deletions',
    async (kind) => {
      const { db, sqlite } = sqliteDatabase();
      try {
        const seed = {
          ...emptyContentDraft(kind, 'approved-entry', 'Approved entry'),
          summary: 'Approved summary',
          body: '## Overview\n\nApproved copy.',
        };
        await seedContent(db, [seed]);
        const changed = { ...seed, title: 'Private title' };
        await saveContent(db, changed, 'editor@example.com', false);
        expect((await getContent(db, kind, seed.slug))?.published?.title).toBe('Approved entry');
        expect((await getContent(db, kind, seed.slug))?.draft.title).toBe('Private title');
        await saveContent(db, changed, 'editor@example.com', true);
        expect((await getContent(db, kind, seed.slug))?.published?.title).toBe('Private title');
        await hideContent(db, kind, seed.slug, 'editor@example.com', false);
        await seedContent(db, [seed]);
        expect((await getContent(db, kind, seed.slug))?.published).toBeNull();
        await hideContent(db, kind, seed.slug, 'editor@example.com', true);
        await seedContent(db, [seed]);
        expect(await listContent(db, kind)).toHaveLength(0);
        expect(await createContent(db, seed, 'editor@example.com')).toBe(false);
        const newDraft = { ...seed, slug: 'new-entry' };
        expect(await createContent(db, newDraft, 'editor@example.com')).toBe(true);
        expect((await getContent(db, kind, 'new-entry'))?.published).toBeNull();
      } finally {
        sqlite.close();
      }
    },
  );
});
