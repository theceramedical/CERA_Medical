import { expect, test } from '@playwright/test';

test('catalogue rail scrolls on mobile and opens the selected product', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#services-heading')).toHaveCount(0);
  const rail = page.locator('#catalogue-rail');
  await page.getByRole('button', { name: 'Next product' }).click();
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Previous product' }).press('Enter');
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeLessThanOrEqual(1);
  const link = rail.locator('a[href^="/products/"]').first();
  const title = await link.getByRole('heading').innerText();
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(page.getByRole('link', { name: 'Enquire about this product' })).toHaveAttribute(
    'href',
    /contact/,
  );
});

test('visible carousel advances one product and pauses rotation on request', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const rail = page.locator('#catalogue-rail');
  await rail.scrollIntoViewIfNeeded();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft), { timeout: 9000 })
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Pause product rotation' }).click();
  await page.clock.install();
  await page.clock.runFor(1000);
  const stopped = await rail.evaluate((el) => el.scrollLeft);
  await page.clock.runFor(5000);
  expect(await rail.evaluate((el) => el.scrollLeft)).toBe(stopped);
});
