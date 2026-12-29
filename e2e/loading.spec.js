import { expect, test } from '@playwright/test';
import { BACKEND_URL } from './environment.js';

test('the home page loads only what it needs, from its own server', async ({ page, baseURL }) => {
  const responses = [];
  page.on('response', (response) => responses.push(response));
  await page.goto('/');
  for (const image of await page.getByRole('main').getByRole('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
  }
  await page.waitForLoadState('networkidle');

  const other = responses.map((response) => response.url()).filter((url) => ![new URL(baseURL).origin, BACKEND_URL].includes(new URL(url).origin));
  expect(other).toEqual([]);
  expect(await page.evaluate("document.fonts.check('16px \"Rubik Variable\"', 'Zażółć')")).toBe(true);

  const sizes = await Promise.all(responses.map(async (response) => [new URL(response.url()).pathname, (await response.body()).length]));
  // Not compressed; the drawing library alone has about 200 KB.
  const scripts = sizes.filter(([path]) => path.endsWith('.js')).reduce((sum, [, size]) => sum + size, 0);
  expect(scripts).toBeLessThan(270_000);
  expect(sizes.filter(([path, size]) => size > 100_000 && !path.endsWith('.js'))).toEqual([]);
});

test('a view that cannot be loaded says how to get it back', async ({ page }) => {
  await page.goto('/');
  // Files of the previous version disappear after a deployment.
  await page.route('**/assets/ProductBase-*.js', (route) => route.fulfill({ status: 404 }));
  await page.getByRole('link', { name: 'Baza Produktów' }).click();
  await expect(page.getByText('Nie udało się wczytać tej części aplikacji.')).toBeVisible();
  await page.unroute('**/assets/ProductBase-*.js');
  await page.getByRole('link', { name: 'Odśwież stronę' }).click();
  await expect(page.getByLabel('Nazwa produktu')).toBeVisible();
});
