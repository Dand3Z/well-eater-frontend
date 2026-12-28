import { expect, test } from '@playwright/test';

test('guest finds a product in the public catalogue', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Baza Produktów' }).click();
  await page.getByRole('textbox').fill('jogurt');

  await expect(page.getByRole('listitem').filter({ hasText: 'Jogurt' })).toHaveText(['Jogurt naturalny', 'Jogurt żurawinowy']);
  await page.getByText('Jogurt żurawinowy').click();

  await expect(page.getByText('Wybrano: Jogurt żurawinowy')).toBeVisible();
  await expect(page.getByText('73', { exact: true })).toBeVisible();
});

test('new user signs up, logs in and opens the current week', async ({ page }) => {
  await page.goto('/auth?action=signup');
  await fillCredentials(page);
  await page.getByRole('button', { name: 'Zarejestruj się' }).click();

  await expect(page.getByText('Rejestracja zakończona sukcesem!')).toBeVisible();
  await fillCredentials(page);
  await page.getByRole('button', { name: 'Zaloguj się' }).click();

  await expect(page).toHaveURL(/\/diet\/\d{4}-\d{2}-\d{2}$/);
  await expect(page.getByRole('heading', { name: 'Poniedziałek' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Kliknij by zainicjalizować' })).toHaveCount(7);
});

async function fillCredentials(page) {
  await page.getByLabel('Nazwa użytkownika').fill('tester');
  await page.getByLabel('Hasło').fill('test-password');
}
