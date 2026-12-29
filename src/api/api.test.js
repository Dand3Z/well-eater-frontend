import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { server } from '../test/server.js';
import * as auth from './auth.js';
import * as diet from './diet.js';
import * as products from './products.js';

const data = { name: 'Jogurt' };

it.each([
  ['POST /api/auth/login', () => auth.logIn(data), data],
  ['POST /api/auth/signup', () => auth.signUp(data), data],
  ['GET /api/user/diet-day/get/by-date?startDate=2026-12-28&endDate=2027-01-03', () => diet.getDays('2026-12-28', '2027-01-03')],
  ['GET /api/user/diet-day/get/7', () => diet.getDay('7')],
  ['POST /api/user/diet-day/create', () => diet.createDay('2026-12-28'), { dietDate: '2026-12-28' }],
  ['GET /api/user/meal/get/8', () => diet.getMeal('8')],
  ['POST /api/user/meal/add-food', () => diet.addFoodToMeal(8, 12, '0.5'), { mealId: 8, foodId: 12, amount: '0.5' }],
  ['PATCH /api/user/meal/edit-food/91', () => diet.changeFoodAmount(91, '200'), { amount: '200' }],
  ['DELETE /api/user/meal/delete-food/91', () => diet.removeFoodFromMeal(91)],
  ['GET /api/user/food/search/by-text?text=jog&page=1&size=6', () => products.searchProducts('jog', 1, 6)],
  ['GET /api/user/food/search/created-by-me?page=0&size=14', () => products.getMyProducts()],
  ['POST /api/user/food/create', () => products.saveProduct(data), data],
  ['PUT /api/user/food/update/12', () => products.saveProduct(data, 12), data],
  ['PATCH /api/user/food/to-delete/mark/12', () => products.reportProduct(12)],
  ['GET /api/admin/food/get-all-to-delete?page=0&size=9', () => products.getReportedProducts()],
  ['PUT /api/admin/food/to-delete/unmark/12', () => products.keepReportedProduct(data, 12), data],
  ['DELETE /api/admin/food/delete/12', () => products.archiveProduct(12)],
])('sends %s', async (expected, send, body) => {
  let sent;
  server.use(http.all('http://localhost:8080/*', async ({ request }) => {
    const { pathname, search } = new URL(request.url);
    const text = await request.text();
    sent = { line: `${request.method} ${pathname}${search}`, body: text ? JSON.parse(text) : undefined };
    return new HttpResponse(null, { status: 200 });
  }));
  await send();
  expect(sent).toEqual({ line: expected, body });
});
