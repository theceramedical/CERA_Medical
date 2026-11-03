import { expect, test } from '@playwright/test';

test.use({ video: 'off' });

test('catalogue media is served from R2 and rejects unknown or unsafe keys', async ({
  request,
}) => {
  const missing = await request.get('/media/catalogue/does-not-exist.jpg');
  expect(missing.status()).toBe(404);

  const traversal = await request.get('/media/..%2F..%2Fetc%2Fpasswd');
  expect(traversal.status()).toBe(404);
});

test('the product editor is not reachable without a staff session', async ({ page }) => {
  await page.goto('/staff/products');
  await expect(page).toHaveURL(/\/staff\/sign-in/);
});
