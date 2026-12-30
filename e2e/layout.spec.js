import { expect, test } from '@playwright/test';

for (const address of ['/', '/auth?action=signup', '/products', '/privacy']) {
  test(`${address} fits the screen from 320 px`, async ({ page }) => {
    await page.goto(address);
    await expect(page.getByRole('main')).toBeVisible();
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = () => page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth);
      await expect.poll(overflow, { message: `overflow at ${width} px` }).toBe(0);
    }
  });
}
