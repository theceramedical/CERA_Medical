import 'server-only';

import { getCloudflareDatabase } from '../cloudflare/runtime.ts';

import { contentSeeds } from './content-seeds.ts';
import { listContent, seedContent } from './content-store.ts';

import type { ContentKind } from './content-draft.ts';
import type { ContentEntry } from './content-store.ts';

/** null means no D1 runtime; [] means intentionally empty. Never resurrect unpublished content. */
export async function liveContent(kind: ContentKind): Promise<readonly ContentEntry[] | null> {
  const db = await getCloudflareDatabase();
  if (db === null) return null;
  await seedContent(db, contentSeeds(kind));
  return listContent(db, kind);
}
