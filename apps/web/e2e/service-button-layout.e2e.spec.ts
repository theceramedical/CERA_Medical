import { expect, test } from '@playwright/test';

test.use({ video: 'off' });

test('service actions use one consistent icon with room inside every button', async ({ page }) => {
  for (const width of [390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto('/services');
    const buttons = page.getByRole('link', { name: /^(Learn More|Request Scoping)$/ });
    await expect(buttons).toHaveCount(6);
    for (const button of await buttons.all()) {
      await expect(button.locator('svg')).toHaveCount(1);
      await expect(button.locator('svg')).toHaveClass(/lucide-arrow-right/);
      const geometry = await button.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const icon = element.querySelector('svg')!.getBoundingClientRect();
        return {
          left: icon.left - box.left,
          right: box.right - icon.right,
          height: box.height,
          fits: element.scrollWidth <= element.clientWidth,
        };
      });
      expect(geometry.left).toBeGreaterThanOrEqual(12);
      expect(geometry.right).toBeGreaterThanOrEqual(12);
      expect(geometry.height).toBeGreaterThanOrEqual(44);
      expect(geometry.fits).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});
