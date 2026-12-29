import { expect } from '@playwright/test';

/** Links, buttons and fields smaller than a finger. */
export const tooSmall = (container) => container.evaluate((element) => [...element.querySelectorAll('a, button, input:not([type=hidden]), select')]
  .map((control) => ({ name: control.textContent || control.getAttribute('aria-label') || control.id, box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.width < 44 || box.height < 44)
  .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`));

/** Cards that stick out of their list, and anything that sticks out of its card. */
const sticksOut = (page) => page.getByRole('main').evaluate((main) => [...main.querySelectorAll('li, li *')]
  // Hidden fields of forms have no box.
  .filter((element) => element.getClientRects().length > 0)
  .filter((element) => {
    const card = element.parentElement.closest('li, ul').getBoundingClientRect();
    const box = element.getBoundingClientRect();
    return box.right > card.right + 1 || box.left < card.left - 1 || box.bottom > card.bottom + 1;
  }).map((element) => element.textContent));

export async function expectToFit(page) {
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 640 });
    const overflow = () => page.locator('html').evaluate((html) => html.scrollWidth - html.clientWidth);
    await expect.poll(overflow, { message: `overflow at ${width} px` }).toBe(0);
    expect(await sticksOut(page), `cards at ${width} px`).toEqual([]);
  }
}
