import { expect, test } from '@playwright/test';

test.use({ video: 'off' });

test('catalogue cards show labelled reference images without overflowing', async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/products');
    const cards = page.locator('#catalog-grid article');
    expect(await cards.count()).toBeGreaterThanOrEqual(6);
    for (const card of await cards.all()) {
      await card.scrollIntoViewIfNeeded();
      const image = card.getByRole('img');
      await expect(image).toHaveCount(1);
      await expect(image).toHaveAttribute('alt', /\S/);
      await expect
        .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
        .toBeGreaterThan(0);
      await expect(card.locator('figcaption')).toContainText('Laboratory reference');
      await expect(card.getByText('Price on enquiry', { exact: true })).toBeVisible();
      await expect(card.getByRole('link', { name: 'Request', exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});
