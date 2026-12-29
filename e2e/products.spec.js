import { expect, test } from '@playwright/test';
import { BACKEND_URL } from './environment.js';
import { expectToFit, tooSmall } from './fit.js';
import { logInAsNewUser } from './users.js';

async function createProducts(page, names) {
  const token = await page.evaluate("localStorage.getItem('token')");
  for (const name of names) {
    const response = await page.request.post(`${BACKEND_URL}/api/user/food/create`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { name, category: 'DISH', type: 'SIMPLE_PRODUCT', unit: 'G', carbs: 1234.56, fats: 999.99, proteins: 888.88, kcal: 9999.99 },
    });
    expect(response.ok()).toBe(true);
  }
}

test('own products take from one to five columns', async ({ page }) => {
  await logInAsNewUser(page);
  await createProducts(page, [...Array.from({ length: 14 }, (_, index) => `Zupa ${index}`), 'Z'.repeat(60)]);
  await page.goto('/my-products');
  const products = page.getByRole('main').getByRole('listitem');
  await expect(products).toHaveCount(14);
  for (const [width, columns] of [[320, 1], [375, 1], [768, 3], [1024, 4], [1440, 5]]) {
    await page.setViewportSize({ width, height: 640 });
    const firstRow = () => products.evaluateAll((all) => {
      const tops = all.map((product) => product.getBoundingClientRect().top);
      return tops.filter((top) => top === tops[0]).length;
    });
    await expect.poll(firstRow, { message: `columns at ${width} px` }).toBe(columns);
  }
  await expectToFit(page);
  await page.getByRole('button', { name: 'Następna strona' }).click();
  await expect(products).toHaveCount(1);
  await expectToFit(page);
});

test('a product is created on the smallest phone', async ({ page }) => {
  await logInAsNewUser(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/my-products');
  await expect(page.getByText('Nie masz jeszcze własnych produktów')).toBeVisible();
  await page.getByRole('button', { name: 'Dodaj produkt' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nazwa').fill('Owsianka');
  await dialog.getByLabel('Białka').fill('abc');
  await expect(dialog.getByText('Podaj liczbę, np. 12,5')).toBeVisible();
  expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  await dialog.getByLabel('Białka').fill('12,5');
  expect(await tooSmall(dialog)).toEqual([]);
  const save = dialog.getByRole('button', { name: 'Dodaj' });
  await expect(save).toBeInViewport({ ratio: 1 });
  await save.click();
  await expect(page.getByRole('listitem').filter({ hasText: 'Owsianka' })).toContainText('12.5');
  await expect(page.getByRole('button', { name: 'Dodaj produkt' })).toBeInViewport({ ratio: 1 });
  expect(await tooSmall(page.getByRole('main'))).toEqual([]);
});

test('the catalogue fits every screen with a chosen product', async ({ page }) => {
  await page.goto('/products');
  await page.getByLabel('Nazwa produktu').fill('jogurt');
  await expect(page.getByRole('button', { name: 'Jogurt naturalny' })).toBeVisible();
  await expectToFit(page);
  expect(await tooSmall(page.getByRole('main'))).toEqual([]);
  await page.getByRole('button', { name: 'Jogurt naturalny' }).click();
  await expect(page.getByText('Wybrano: Jogurt naturalny')).toBeVisible();
  await expectToFit(page);
});
