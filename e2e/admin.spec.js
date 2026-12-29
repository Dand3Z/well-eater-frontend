import { expect, test } from '@playwright/test';
import { expectToFit, tooSmall } from './fit.js';
import { createProducts } from './products.js';
import { logInAsNewUser } from './users.js';

test('reported products are cards on a phone and a table on a computer', async ({ page }) => {
  await logInAsNewUser(page, { admin: true });
  const longName = 'Z'.repeat(60);
  await createProducts(page, ['Zapiekanka', longName]);
  await page.goto('/my-products');
  for (const name of ['Zapiekanka', longName]) {
    await page.getByRole('listitem').filter({ hasText: name }).getByRole('button', { name: 'Usuń' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Usuń' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: name })).toHaveCount(0);
  }
  await page.goto('/admin-panel');
  const product = page.getByRole('row').filter({ hasText: 'Zapiekanka' });
  const keep = product.getByRole('button', { name: 'Zachowaj' });
  await expect(product).toContainText('1234.56');
  await expectToFit(page);

  // One cell under another on a phone, next to each other on a computer.
  const nameAndCategory = async () => {
    const [name, category] = await Promise.all(['Zapiekanka', 'Dania obiadowe'].map((text) => product.getByRole('cell', { name: text }).first().boundingBox()));
    return category.y > name.y ? 'card' : 'row';
  };
  for (const [width, layout] of [[1440, 'row'], [1024, 'row'], [768, 'card'], [320, 'card']]) {
    await page.setViewportSize({ width, height: 568 });
    await expect.poll(nameAndCategory, { message: `layout at ${width} px` }).toBe(layout);
    // The text of the button stays in one line.
    expect((await keep.boundingBox()).height).toBeLessThan(46);
    expect((await product.getByRole('cell', { name: '9999.99' }).locator('span').boundingBox()).height).toBeLessThan(25);
    const sticksOut = await page.getByRole('table').evaluate((table) => [...table.querySelectorAll('td, td *')]
      .filter((element) => element.getBoundingClientRect().right > table.getBoundingClientRect().right + 1).length);
    expect(sticksOut, `cells at ${width} px`).toBe(0);
  }
  expect(await tooSmall(page.getByRole('main'))).toEqual([]);

  await keep.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Zapisz' }).click();
  await expect(product).toHaveCount(0);

  await page.getByLabel('Nazwa produktu').fill('Zapiekanka');
  await page.getByRole('main').getByRole('listitem').getByRole('button', { name: 'Zapiekanka' }).click();
  await page.getByRole('dialog').getByLabel('Nazwa').fill('Zapiekanka z serem');
  await page.getByRole('dialog').getByRole('button', { name: 'Zapisz' }).click();
  await expect(page.getByRole('status')).toBeInViewport();
});
