import { expect, test } from '@playwright/test';
import { logInAsNewUser } from './users.js';

/** Links, buttons and fields smaller than a finger. */
const tooSmall = (container) => container.evaluate((element) => [...element.querySelectorAll('a, button, input')]
  .map((control) => ({ name: control.textContent || control.getAttribute('aria-label') || control.id, box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.width < 44 || box.height < 44)
  .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`));

/** Cards that stick out of their list, and anything that sticks out of its card. */
const sticksOut = (page) => page.getByRole('main').evaluate((main) => [...main.querySelectorAll('li, li *')]
  .filter((element) => {
    const card = element.parentElement.closest('li, ul').getBoundingClientRect();
    const box = element.getBoundingClientRect();
    return box.right > card.right + 1 || box.left < card.left - 1 || box.bottom > card.bottom + 1;
  }).map((element) => element.textContent));

async function expectToFit(page) {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 640 });
    const overflow = () => page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth);
    await expect.poll(overflow, { message: `overflow at ${width} px` }).toBe(0);
    expect(await sticksOut(page), `cards at ${width} px`).toEqual([]);
  }
}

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
