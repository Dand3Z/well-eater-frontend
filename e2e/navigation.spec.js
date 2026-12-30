import { expect, test } from '@playwright/test';
import { logInAsNewUser } from './users.js';

const LINKS = ['Baza Produktów', 'Moja Dieta', 'Moje Produkty', 'Moje Konto', 'Panel Admina'];

test('the whole admin menu fits a 320 px screen and closes after a choice', async ({ page }) => {
  await logInAsNewUser(page, { admin: true });
  await page.goto('/products');
  await page.setViewportSize({ width: 320, height: 568 });
  const menu = page.getByRole('button', { name: 'Menu' });
  const header = page.getByRole('banner');
  await expect(header.getByRole('link')).toHaveCount(0);
  expect((await header.boundingBox()).height).toBeLessThanOrEqual(80);

  await menu.focus();
  await page.keyboard.press('Enter');
  for (const name of LINKS) {
    const box = await header.getByRole('link', { name }).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(box.y + box.height).toBeLessThanOrEqual(568);
  }
  await page.keyboard.press('Escape');
  await expect(header.getByRole('link')).toHaveCount(0);
  await expect(menu).toBeFocused();

  await menu.click();
  await header.getByRole('link', { name: 'Moje Produkty' }).click();
  await expect(page).toHaveURL(/my-products/);
  await expect(header.getByRole('link')).toHaveCount(0);
  await expect(header.getByRole('button', { name: 'Wyloguj' })).toBeVisible();
});

test('the admin menu is one row from 1024 px', async ({ page }) => {
  await logInAsNewUser(page, { admin: true });
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  const rows = await page.getByRole('banner').getByRole('link').evaluateAll((links) => links.map((link) => link.getBoundingClientRect().top));
  expect(rows).toHaveLength(LINKS.length);
  expect(new Set(rows).size).toBe(1);
  const logout = await page.getByRole('button', { name: 'Wyloguj' }).boundingBox();
  expect(logout.y).toBeLessThan(rows[0] + 44);
});
