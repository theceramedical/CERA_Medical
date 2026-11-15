'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getSession } from '../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../lib/auth/staff-roles.ts';
import { getCloudflareDatabase, getCloudflareMedia } from '../../../../lib/cloudflare/runtime.ts';
import {
  emptyContentDraft,
  isContentKind,
  parseContentDraft,
} from '../../../../lib/cms/content-draft.ts';
import {
  createContent,
  getContent,
  hideContent,
  saveContent,
} from '../../../../lib/cms/content-store.ts';

function text(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === 'string' ? value.trim() : '';
}
async function writer() {
  const session = await getSession();
  if (!session || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');
  if (!session.roles.some((role) => role === 'administrator' || role === 'operations_manager'))
    redirect('/staff/content?error=read_only');
  return session;
}
function location(data: FormData) {
  const kind = text(data, 'kind');
  const slug = text(data, 'slug');
  if (!isContentKind(kind) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 64)
    redirect('/staff/content?error=invalid');
  return { kind, slug, path: `/staff/content/${kind}/${slug}` };
}
function refresh(kind: string, slug: string) {
  for (const path of [
    '/',
    `/${kind}`,
    `/${kind}/${slug}`,
    '/sitemap.xml',
    '/staff/content',
    `/staff/content/${kind}`,
    `/staff/content/${kind}/${slug}`,
  ])
    revalidatePath(path);
}

export async function createContentAction(data: FormData): Promise<void> {
  const session = await writer();
  const { kind, slug, path } = location(data);
  const draft = parseContentDraft(emptyContentDraft(kind, slug, text(data, 'title')));
  if (!draft) redirect(`/staff/content/${kind}?error=invalid`);
  const db = await getCloudflareDatabase();
  if (!db) redirect('/staff/content?error=unavailable');
  if (!(await createContent(db, draft, session.email)))
    redirect(`/staff/content/${kind}?error=exists`);
  refresh(kind, slug);
  redirect(`${path}?saved=created`);
}

export async function saveContentAction(data: FormData): Promise<void> {
  const session = await writer();
  const { kind, slug, path } = location(data);
  const db = await getCloudflareDatabase();
  if (!db) redirect('/staff/content?error=unavailable');
  const previous = await getContent(db, kind, slug);
  if (!previous) redirect(`/staff/content/${kind}?error=missing`);
  const draft = parseContentDraft({
    ...previous.draft,
    title: text(data, 'title'),
    summary: text(data, 'summary'),
    body: text(data, 'body'),
    category: text(data, 'category'),
    projectStatus: text(data, 'projectStatus') || 'Running',
    publicationUrl: text(data, 'publicationUrl'),
    imageAlt: text(data, 'imageAlt'),
    seoTitle: text(data, 'seoTitle'),
    seoDescription: text(data, 'seoDescription'),
    noIndex: data.get('noIndex') === 'on',
    displayOrder: Number(text(data, 'displayOrder')),
    imageUrl: data.get('removeImage') === 'on' ? '' : previous.draft.imageUrl,
  });
  if (!draft) redirect(`${path}?error=invalid`);
  let next = draft;
  const file = data.get('image');
  if (file instanceof File && file.size > 0) {
    const types: Readonly<Record<string, string>> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/avif': 'avif',
    };
    const ext = types[file.type];
    if (!ext || file.size > 8 * 1024 * 1024) redirect(`${path}?error=image`);
    const bucket = await getCloudflareMedia();
    if (!bucket) redirect(`${path}?error=unavailable`);
    const key = `content/${kind}/${slug}/${crypto.randomUUID()}.${ext}`;
    await bucket.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
    next = { ...draft, imageUrl: `/media/${key}` };
  }
  const publish = text(data, 'intent') === 'publish';
  const ok = await saveContent(db, next, session.email, publish);
  refresh(kind, slug);
  redirect(`${path}?${ok ? `saved=${publish ? 'published' : 'draft'}` : 'error=incomplete'}`);
}

export async function hideContentAction(data: FormData): Promise<void> {
  const session = await writer();
  const { kind, slug, path } = location(data);
  const db = await getCloudflareDatabase();
  if (!db) redirect('/staff/content?error=unavailable');
  const remove = text(data, 'intent') === 'delete';
  if (remove && data.get('confirmDelete') !== 'on') redirect(`${path}?error=confirm`);
  await hideContent(db, kind, slug, session.email, remove);
  refresh(kind, slug);
  redirect(remove ? `/staff/content/${kind}?saved=deleted` : `${path}?saved=unpublished`);
}
