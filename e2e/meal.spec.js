import { expect, test } from '@playwright/test';
import { expectToFit, tooSmall } from './fit.js';
import { logInAsNewUser } from './users.js';

test('a product is added with a thumb on the smallest phone', async ({ page }) => {
  await logInAsNewUser(page);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.getByRole('button', { name: /zainicjalizować/ }).first().click();
  await page.locator('a[href*="/day/"]').first().click();
  await expect(page.getByRole('heading', { name: 'Śniadanie', exact: true })).toBeVisible();
  expect(await tooSmall(page.getByRole('main'))).toEqual([]);
  await page.locator('a[href*="/meal/"]').first().click();

  const add = page.getByRole('button', { name: 'Dodaj produkt' });
  await expect(add).toBeInViewport({ ratio: 1 });
  await add.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Wyszukaj produkt').fill('jogurt');
  const result = dialog.getByRole('button', { name: 'Jogurt żurawinowy' });
  await expect(result).toBeVisible();
  // The upper half stays above the keyboard.
  const { y, height } = await result.boundingBox();
  expect(y + height).toBeLessThan(568 / 2);
  await result.click();
  await dialog.getByLabel('Ilość w gramach').fill('1234.56');
  expect(await tooSmall(dialog)).toEqual([]);
  expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  const save = dialog.getByRole('button', { name: 'Zapisz' });
  await expect(save).toBeInViewport({ ratio: 1 });
  expect((await save.boundingBox()).y).toBeGreaterThan(568 / 2);
  await save.click();

  await expect(page.getByText('Ilość: 1234.56 g')).toBeVisible();
  await expect(add).toBeInViewport({ ratio: 1 });
  expect(await tooSmall(page.getByRole('main'))).toEqual([]);
  await page.getByRole('button', { name: 'Edytuj' }).click();
  await expect(dialog.getByRole('button', { name: 'Zapisz' })).toBeInViewport({ ratio: 1 });
  expect(await tooSmall(dialog)).toEqual([]);
  await page.keyboard.press('Escape');

  await expectToFit(page);
  await page.getByRole('link', { name: 'Wróć do dnia' }).click();
  await expect(page.getByRole('heading', { name: 'Śniadanie', exact: true })).toBeVisible();
  await expectToFit(page);
  await page.getByRole('link', { name: 'Wróć do tygodnia' }).click();
  await expect(page).toHaveURL(/\/diet\/[\d-]+$/);
});
