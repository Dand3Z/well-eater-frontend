import { expect, test } from '@playwright/test';

test('guest finds a product in the public catalogue', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).tap();
  await page.getByRole('link', { name: 'Baza Produktów' }).click();
  await page.getByRole('textbox').fill('jogurt');

  await expect(page.getByRole('listitem').filter({ hasText: 'Jogurt' })).toHaveText(['Jogurt naturalny', 'Jogurt żurawinowy']);
  await page.getByText('Jogurt żurawinowy').click();

  await expect(page.getByText('Wybrano: Jogurt żurawinowy')).toBeVisible();
  await expect(page.getByText('73', { exact: true })).toBeVisible();
});
