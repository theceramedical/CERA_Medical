import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ video: 'off' });

test('research services can be explored with mouse and keyboard', async ({ page }) => {
  await page.goto('/');
  const services = page.locator('section[aria-labelledby="services-heading"]');
  const tabs = services.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(1).click();
  const panel = services.getByRole('tabpanel');
  await expect(panel.getByRole('heading', { name: 'Molecular Research' })).toBeVisible();
  await expect(panel.getByRole('link', { name: 'PCR and RT-qPCR' })).toBeVisible();
  await tabs.nth(1).press('ArrowRight');
  await expect(tabs.nth(2)).toBeFocused();
  await expect(panel.getByRole('heading', { name: 'Biomedical Data Analysis' })).toBeVisible();
  await tabs.nth(2).press('Home');
  await expect(tabs.nth(0)).toBeFocused();
  await expect(panel.getByRole('heading', { name: 'Preclinical Studies' })).toBeVisible();
  await tabs.nth(0).press('End');
  await expect(tabs.nth(2)).toBeFocused();
  await tabs.nth(2).press('ArrowRight');
  await expect(tabs.nth(0)).toBeFocused();
  await tabs.nth(0).press('ArrowLeft');
  await expect(tabs.nth(2)).toBeFocused();
  await tabs.nth(2).press('ArrowUp');
  await expect(tabs.nth(1)).toBeFocused();
  await tabs.nth(1).press('ArrowDown');
  await expect(tabs.nth(2)).toBeFocused();
});

test('service destinations are available without JavaScript', async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error('A baseURL is required for the browser checks');
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/');
  const services = page.locator('section[aria-labelledby="services-heading"]');
  for (const title of ['Preclinical Studies', 'Molecular Research', 'Biomedical Data Analysis']) {
    await expect(services.getByRole('link', { name: title, exact: true })).toBeVisible();
  }
  await context.close();
});

test('each service selection passes automated accessibility checks', async ({ page }) => {
  await page.goto('/');
  const services = page.locator('section[aria-labelledby="services-heading"]');
  for (const tab of await services.getByRole('tab').all()) {
    await tab.click();
    const results = await new AxeBuilder({ page })
      .include('main > section')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  }
});

test('mobile service selection and section shortcuts remain usable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const shortcuts = page.getByRole('navigation', { name: 'Explore this page' });
  await shortcuts.getByRole('link', { name: 'Services', exact: true }).click();
  await expect(page).toHaveURL(/#services-heading$/);
  const services = page.locator('section[aria-labelledby="services-heading"]');
  await services.getByRole('tab', { name: /Biomedical Data Analysis/ }).click();
  await expect(
    services.getByRole('tabpanel').getByRole('link', { name: 'Metagenomics', exact: true }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
