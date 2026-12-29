import { expect, test } from '@playwright/test';
import { logInAsNewUser } from './users.js';

test('the week and its chart fit every screen', async ({ page }) => {
  await logInAsNewUser(page);
  const week = page.url();
  await page.getByRole('button', { name: /zainicjalizować/ }).first().click();
  await page.locator('a[href*="/day/"]').first().click();
  await page.locator('a[href*="/meal/"]').first().click();
  await page.getByRole('button', { name: '+' }).click();
  await page.getByLabel('Wyszukaj produkt').fill('chleb');
  await page.getByRole('button', { name: 'Chleb żytni' }).click();
  await page.getByLabel('Ilość w gramach').fill('1000');
  await page.getByRole('button', { name: 'Zapisz' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto(week);

  const days = page.getByRole('heading', { name: /^(Poniedziałek|Wtorek|Środa|Czwartek|Piątek|Sobota|Niedziela)$/ });
  const chart = page.getByRole('img', { name: 'Udział makroskładników' });
  await expect(days).toHaveCount(7);
  await expect(chart).toBeVisible();
  // From the widest screen, because a chart does not always shrink with its container.
  for (const [width, columns] of [[1440, 4], [1024, 3], [768, 2], [375, 1], [320, 1], [1440, 4]]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = () => page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth);
    await expect.poll(overflow, { message: `overflow at ${width} px` }).toBe(0);
    const firstRow = () => days.evaluateAll((all) => {
      const tops = all.map((day) => day.getBoundingClientRect().top);
      return tops.filter((top) => top === tops[0]).length;
    });
    await expect.poll(firstRow, { message: `days in a row at ${width} px` }).toBe(columns);
    const size = async () => { const { width: w, height: h } = await chart.boundingBox(); return Math.round(w - h); };
    await expect.poll(size, { message: `chart is square at ${width} px` }).toBe(0);
    expect((await chart.boundingBox()).width).toBeGreaterThan(250);
  }
  // Nothing inside a card sticks out of it.
  await page.setViewportSize({ width: 320, height: 800 });
  const outside = await page.getByRole('main').evaluate((main) => [...main.querySelectorAll('li *')]
    .filter((element) => element.getBoundingClientRect().right > element.closest('li').getBoundingClientRect().right + 1).length);
  expect(outside).toBe(0);
});
