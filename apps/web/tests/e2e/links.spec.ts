import { expect, test } from '@playwright/test';

test('Link Netmarket su mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto('/links/');
  const links = page.getByRole('navigation', { name: 'Link Netmarket' }).getByRole('link');
  await expect(links).toHaveCount(6);
  expect(
    await links.evaluateAll((items) =>
      items.map((item) => new URL(item.getAttribute('href')!, document.baseURI).hostname)
    )
  ).toEqual([
    new URL(page.url()).hostname,
    new URL(page.url()).hostname,
    'www.google.com',
    'www.linkedin.com',
    'www.instagram.com',
    'www.facebook.com'
  ]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await links.first().click();
  await expect(page).toHaveURL(/\/contatti\//);
  await expect(page.locator('main form').first()).toBeVisible();
});
