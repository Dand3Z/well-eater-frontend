import { expect, test } from '@playwright/test';
import { logInAsNewUser } from './users.js';

test('a person changes the password and deletes the account', async ({ page, browser }) => {
  await logInAsNewUser(page);
  const other = await browser.newContext({ storageState: await page.context().storageState() });
  const otherPage = await other.newPage();
  await otherPage.goto('/my-products');
  await expect(otherPage).toHaveURL(/my-products/);

  await page.goto('/account');
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await expect.poll(() => page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth)).toBe(0);
  }
  await page.getByLabel('Obecne hasło').fill('test-password');
  await page.getByLabel('Nowe hasło').fill('other-password');
  await page.getByRole('button', { name: 'Zmień hasło' }).click();
  await expect(page.getByText('Hasło zostało zmienione.')).toBeVisible();

  // The other device has to log in again, this one does not.
  await otherPage.reload();
  await expect(otherPage).toHaveURL(/auth\?session=expired/);
  await other.close();
  await page.reload();

  await page.getByRole('button', { name: 'Usuń konto' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Obecne hasło').fill('test-password');
  await dialog.getByRole('button', { name: 'Usuń konto' }).click();
  await expect(dialog.getByText('Hasło jest nieprawidłowe.')).toBeVisible();
  await dialog.getByLabel('Obecne hasło').fill('other-password');
  await dialog.getByRole('button', { name: 'Usuń konto' }).click();
  await expect(page.getByText('Twoje konto zostało usunięte')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wyloguj' })).toHaveCount(0);
});
