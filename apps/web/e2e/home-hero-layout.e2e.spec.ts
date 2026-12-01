import { expect, test } from '@playwright/test';

test.use({ video: 'off' });

test('homepage hero keeps desktop copy and photography in two columns', async ({ page }) => {
  for (const width of [1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1080 });
    await page.goto('/');
    const hero = page.locator('section[aria-labelledby="home-heading"]');
    const heading = hero.locator('#home-heading');
    const image = hero.getByRole('img', { name: /Leica STELLARIS 8/ });
    await expect(heading).toBeVisible();
    await expect(image).toBeVisible();
    const copyBox = await heading.boundingBox();
    const imageBox = await image.boundingBox();
    expect(copyBox).not.toBeNull();
    expect(imageBox).not.toBeNull();
    if (!copyBox || !imageBox) throw new Error('Hero geometry unavailable');
    expect(imageBox.x).toBeGreaterThan(copyBox.x + copyBox.width);
    expect(imageBox.y).toBeLessThan(copyBox.y + copyBox.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test('homepage hero fits a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const hero = page.locator('section[aria-labelledby="home-heading"]');
  await expect(hero.locator('#home-heading')).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Explore products' })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Make an Enquiry' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('all landing sections fit responsive viewports and their images load', async ({ page }) => {
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    const sections = page.locator('main > section');
    await expect(sections).toHaveCount(5);
    for (const section of await sections.all()) {
      await section.scrollIntoViewIfNeeded();
      await expect(section.getByRole('heading').first()).toBeVisible();
      for (const image of await section.locator('img:visible').all()) {
        await expect(image).toHaveJSProperty('complete', true);
        await expect
          .poll(() => image.evaluate((element) => (element as HTMLImageElement).naturalWidth))
          .toBeGreaterThan(0);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});
