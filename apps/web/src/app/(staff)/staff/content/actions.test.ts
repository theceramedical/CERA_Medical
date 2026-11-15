import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ session: vi.fn(), database: vi.fn(), create: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));
vi.mock('../../../../lib/auth/session.ts', () => ({ getSession: mocks.session }));
vi.mock('../../../../lib/cloudflare/runtime.ts', () => ({
  getCloudflareDatabase: mocks.database,
  getCloudflareMedia: vi.fn(),
}));
vi.mock('../../../../lib/cms/content-store.ts', () => ({
  createContent: mocks.create,
  getContent: vi.fn(),
  saveContent: vi.fn(),
  hideContent: vi.fn(),
}));

import { createContentAction, hideContentAction, saveContentAction } from './actions.ts';

describe('CMS write authorization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it.each([createContentAction, saveContentAction, hideContentAction])(
    'rejects unsigned requests before accessing D1',
    async (action) => {
      mocks.session.mockResolvedValue(null);
      await expect(action(new FormData())).rejects.toThrow('redirect:/staff/sign-in');
      expect(mocks.database).not.toHaveBeenCalled();
    },
  );
  it.each([createContentAction, saveContentAction, hideContentAction])(
    'rejects read-only staff before accessing D1',
    async (action) => {
      mocks.session.mockResolvedValue({ email: 'reader@example.com', roles: ['auditor'] });
      await expect(action(new FormData())).rejects.toThrow('read_only');
      expect(mocks.database).not.toHaveBeenCalled();
    },
  );
  it('allows an administrator to create a private draft', async () => {
    mocks.session.mockResolvedValue({ email: 'editor@example.com', roles: ['administrator'] });
    mocks.database.mockResolvedValue({});
    mocks.create.mockResolvedValue(true);
    const form = new FormData();
    form.set('kind', 'articles');
    form.set('slug', 'new-note');
    form.set('title', 'New note');
    await expect(createContentAction(form)).rejects.toThrow(
      '/staff/content/articles/new-note?saved=created',
    );
    expect(mocks.create).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ kind: 'articles', title: 'New note' }),
      'editor@example.com',
    );
  });
});
