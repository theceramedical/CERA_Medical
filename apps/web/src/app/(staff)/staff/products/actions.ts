'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getSession } from '../../../../lib/auth/session.ts';
import { rolesIncludeStaff } from '../../../../lib/auth/staff-roles.ts';
import {
  createCatalogueDraft,
  deleteCatalogueDraft,
  getCatalogueEntry,
  publishCatalogueEntry,
  saveCatalogueDraft,
  unpublishCatalogueEntry,
} from '../../../../lib/catalogue/catalogue-store.ts';
import {
  normalizeSku,
  parseProductDraftInput,
  priceInputToMinor,
  type ProductDraft,
} from '../../../../lib/catalogue/product-draft.ts';
import { getCloudflareDatabase, getCloudflareMedia } from '../../../../lib/cloudflare/runtime.ts';

import type { WebSession } from '../../../../lib/auth/session.ts';

const WRITE_ROLES = ['operations_manager', 'administrator'] as const;
const IMAGE_TYPES: Readonly<Record<string, string>> = {
  'image/avif': 'avif',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

async function requireWriter(): Promise<WebSession> {
  const session = await getSession();
  if (session === null || !rolesIncludeStaff(session.roles)) redirect('/staff/sign-in');
  if (!session.roles.some((role) => (WRITE_ROLES as readonly string[]).includes(role))) {
    redirect('/staff/products?error=read_only');
  }
  return session;
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function readDraft(formData: FormData): ProductDraft | null {
  const specs = text(formData, 'specs')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return parseProductDraftInput({
    sku: text(formData, 'sku'),
    title: text(formData, 'title'),
    description: text(formData, 'description'),
    category: text(formData, 'category'),
    categoryLabel: text(formData, 'categoryLabel'),
    packLabel: text(formData, 'packLabel'),
    specs,
    priceMinor: priceInputToMinor(text(formData, 'price')),
    availability: text(formData, 'availability'),
    imageUrl: text(formData, 'currentImageUrl') || null,
    imageAlt: text(formData, 'imageAlt') || null,
    isMouseModel: formData.get('isMouseModel') === 'on',
    bsl:
      text(formData, 'bsl') === '1' || text(formData, 'bsl') === '2' ? text(formData, 'bsl') : null,
  });
}

function refresh(sku: string): void {
  revalidatePath('/');
  revalidatePath('/products');
  revalidatePath(`/products/${sku.toLowerCase()}`);
  revalidatePath('/staff/products');
  revalidatePath(`/staff/products/${sku.toLowerCase()}`);
}

export async function createProduct(formData: FormData): Promise<void> {
  const session = await requireWriter();
  const sku = text(formData, 'sku').toUpperCase();
  const title = text(formData, 'title');
  const parsedSku = normalizeSku(sku);
  if (parsedSku === null || title.length === 0) {
    redirect('/staff/products?error=invalid_new');
  }

  const db = await getCloudflareDatabase();
  if (db === null) redirect('/staff/products?error=unavailable');
  if ((await getCatalogueEntry(db, sku)) !== null) {
    redirect(`/staff/products/${encodeURIComponent(sku.toLowerCase())}?error=exists`);
  }

  await createCatalogueDraft(db, parsedSku, title, session.email);
  refresh(parsedSku);
  redirect(`/staff/products/${encodeURIComponent(parsedSku.toLowerCase())}?saved=created`);
}

export async function saveProduct(formData: FormData): Promise<void> {
  const session = await requireWriter();
  const draft = readDraft(formData);
  if (draft === null) {
    redirect(
      `/staff/products/${encodeURIComponent(text(formData, 'sku').toLowerCase())}?error=invalid`,
    );
  }

  const db = await getCloudflareDatabase();
  if (db === null) redirect('/staff/products?error=unavailable');

  let nextDraft = draft;
  const media = await getCloudflareMedia();
  const upload = formData.get('image');
  if (upload instanceof File && upload.size > 0) {
    const extension = IMAGE_TYPES[upload.type];
    if (extension === undefined || upload.size > MAX_IMAGE_BYTES) {
      redirect(
        `/staff/products/${encodeURIComponent(draft.sku.toLowerCase())}?error=invalid_image`,
      );
    }
    if (media !== null) {
      const key = `catalogue/${draft.sku.toLowerCase()}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
      await media.put(key, await upload.arrayBuffer(), {
        httpMetadata: {
          contentType: upload.type,
          cacheControl: 'public, max-age=31536000, immutable',
        },
      });
      nextDraft = { ...draft, imageUrl: `/media/${key}` };
    }
  }

  const displayOrder = Number.parseInt(text(formData, 'displayOrder'), 10);
  await saveCatalogueDraft(
    db,
    nextDraft,
    Number.isFinite(displayOrder) ? displayOrder : 0,
    session.email,
  );

  if (text(formData, 'intent') === 'publish') {
    const result = await publishCatalogueEntry(db, nextDraft.sku, session.email);
    refresh(nextDraft.sku);
    redirect(
      `/staff/products/${encodeURIComponent(nextDraft.sku.toLowerCase())}${
        result === 'published' ? '?saved=published' : '?error=incomplete'
      }`,
    );
  }

  refresh(nextDraft.sku);
  redirect(`/staff/products/${encodeURIComponent(nextDraft.sku.toLowerCase())}?saved=draft`);
}

export async function deleteDraft(formData: FormData): Promise<void> {
  await requireWriter();
  const sku = text(formData, 'sku');
  const db = await getCloudflareDatabase();
  if (db === null) redirect('/staff/products?error=unavailable');
  const deleted = await deleteCatalogueDraft(db, sku);
  refresh(sku);
  redirect(deleted ? '/staff/products?saved=deleted' : '/staff/products?error=published_delete');
}

export async function unpublishProduct(formData: FormData): Promise<void> {
  const session = await requireWriter();
  const sku = text(formData, 'sku');
  const db = await getCloudflareDatabase();
  if (db === null) redirect('/staff/products?error=unavailable');
  await unpublishCatalogueEntry(db, sku, session.email);
  refresh(sku);
  redirect(`/staff/products/${encodeURIComponent(sku.toLowerCase())}?saved=unpublished`);
}
