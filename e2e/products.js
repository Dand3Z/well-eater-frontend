import { expect } from '@playwright/test';
import { BACKEND_URL } from './environment.js';

/** Creates products of the logged-in user with long values. */
export async function createProducts(page, names) {
  const token = await page.evaluate("localStorage.getItem('token')");
  for (const name of names) {
    const response = await page.request.post(`${BACKEND_URL}/api/user/food/create`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { name, category: 'DISH', type: 'SIMPLE_PRODUCT', unit: 'G', carbs: 1234.56, fats: 999.99, proteins: 888.88, kcal: 9999.99 },
    });
    expect(response.ok()).toBe(true);
  }
}
