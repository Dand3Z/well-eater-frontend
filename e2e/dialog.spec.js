import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const user = `dialog${Date.now()}`;
  await page.goto('/auth?action=signup');
  for (const button of ['Zarejestruj się', 'Zaloguj się']) {
    await page.getByLabel('Nazwa użytkownika').fill(user);
    await page.getByLabel('Hasło').fill('test-password');
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByText('Rejestracja zakończona sukcesem!')).toBeVisible({ visible: button === 'Zarejestruj się' });
  }
  await expect(page).toHaveURL(/\/diet\//);
});

test('a product is added to a meal and removed with the keyboard only', async ({ page }) => {
  await page.getByRole('button', { name: /zainicjalizować/ }).first().click();
  await page.locator('a[href*="/day/"]').first().click();
  await page.locator('a[href*="/meal/"]').first().click();
  const dialog = page.getByRole('dialog');
  const add = page.getByRole('button', { name: '+' });

  await add.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveAccessibleName('Dodaj produkt');
  await page.keyboard.type('chleb');
  await expect(dialog.getByRole('button', { name: 'Chleb żytni' })).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(dialog.getByLabel('Ilość w gramach')).toBeFocused();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('100');
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Chleb żytni' })).toBeVisible();
  await expect(add).toBeFocused();

  const remove = page.getByRole('button', { name: 'Usuń' });
  await remove.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('button', { name: 'Anuluj' })).toBeFocused();
  // Focus never reaches the page behind the dialog.
  for (let step = 0; step < 5; step++) {
    await page.keyboard.press('Tab');
    expect(await page.locator('main :focus:not(dialog *), header :focus').count()).toBe(0);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(remove).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Chleb żytni' })).toHaveCount(0);
});

test('a dialog fills the width of a phone and scrolls to its buttons', async ({ page }) => {
  await page.goto('/my-products');
  await page.setViewportSize({ width: 320, height: 400 });
  await page.getByRole('button', { name: '+' }).click();
  const dialog = page.getByRole('dialog');
  expect(await dialog.boundingBox()).toMatchObject({ x: 0, width: 320 });
  expect((await dialog.boundingBox()).height).toBeLessThanOrEqual(400);
  expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);

  await dialog.getByRole('button', { name: 'Anuluj' }).scrollIntoViewIfNeeded();
  await expect(dialog.getByRole('button', { name: 'Anuluj' })).toBeInViewport();
  const position = () => page.locator('html').evaluate((html) => html.scrollTop);
  const before = await position();
  await dialog.hover();
  await page.mouse.wheel(0, 2000);
  // Time for a smooth scroll of the page, which must not happen.
  await page.waitForTimeout(300);
  expect(await position()).toBe(before);
});
