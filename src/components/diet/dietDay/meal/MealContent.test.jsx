import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { yogurt, yogurtPage } from '../../../../test/fixtures.js';
import { server } from '../../../../test/server.js';
import MealContent from './MealContent.jsx';

const stats = { kcal: 90, proteins: 6, fats: 3, carbs: 9 };
const position = { ...yogurt, foodId: 12, mealFoodId: 91, foodType: yogurt.type, amount: 150 };
const meal = (foods) => ({ mealId: 8, mealType: 'BREAKFAST', stats, foods });
let sent;
let respond;

beforeEach(() => {
  sent = [];
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(
    http.get('http://localhost:8080/api/user/food/search/by-text', () => HttpResponse.json(yogurtPage)),
    http.all('http://localhost:8080/api/user/meal/*', ({ request }) => {
      sent.push(request.method);
      return new Promise((resolve) => { respond = (response) => act(async () => { resolve(response); await new Promise((done) => setTimeout(done, 20)); }); });
    }),
  );
});
afterEach(() => vi.restoreAllMocks());

function show(foods) {
  const element = <MealContent responseData={meal(foods)} mondayDate="2026-12-28" dietDayId="7" />;
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element }])} />);
  return userEvent.setup();
}
const button = (name) => screen.getAllByRole('button', { name }).at(-1);

it.each([['Edytuj', 'Zapisz', 'PATCH'], ['Usuń', 'Usuń', 'DELETE']])('sends %s once, and nothing after Anuluj', async (open, save, method) => {
  const user = show([position]);
  await user.click(button(open));
  await user.click(button('Anuluj'));
  expect(sent).toEqual([]);

  await user.click(button(open));
  await user.dblClick(button(save));
  expect(sent).toEqual([method]);
  expect(button('Anuluj')).toBeDisabled();
  await respond(new HttpResponse(null, { status: 500 }));
  expect(screen.getByRole('alert')).toHaveTextContent('Coś poszło nie tak');

  await user.click(button(save));
  expect(sent).toEqual([method, method]);
  await respond(HttpResponse.json(meal([])));
  expect(screen.queryByRole('button', { name: 'Anuluj' })).toBeNull();
  expect(screen.queryByText(yogurt.name)).toBeNull();
});

it('adds a selected product once', async () => {
  const user = show([]);
  await user.click(button('+ Dodaj produkt'));
  await user.type(screen.getByPlaceholderText('Wyszukaj produkt'), 'jogurt{Enter}');
  expect(button('Zapisz')).toBeDisabled();
  await user.click(await screen.findByText(yogurt.name));
  await user.clear(screen.getByRole('spinbutton'));
  await user.type(screen.getByRole('spinbutton'), '150');
  await user.dblClick(button('Zapisz'));
  expect(sent).toEqual(['POST']);
  await respond(HttpResponse.json(meal([position])));
  expect(screen.getByText('Ilość: 150 g')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Anuluj' })).toBeNull();
});

it.each([
  [HttpResponse.json({ code: 'RESOURCE_CONFLICT' }, { status: 409 }), 'Ten produkt jest już w tym posiłku'],
  [HttpResponse.json({ code: 'PRODUCT_UNAVAILABLE' }, { status: 409 }), 'Ten produkt jest już niedostępny'],
  [HttpResponse.error(), 'Nie udało się połączyć z serwerem'],
])('explains why a product was not added', async (response, message) => {
  const user = show([]);
  await user.click(button('+ Dodaj produkt'));
  await user.type(screen.getByPlaceholderText('Wyszukaj produkt'), 'jogurt');
  await user.click(await screen.findByText(yogurt.name));
  await user.clear(screen.getByRole('spinbutton'));
  await user.type(screen.getByRole('spinbutton'), '150');
  await user.click(button('Zapisz'));
  await respond(response);
  expect(screen.getByRole('alert')).toHaveTextContent(message);
});
