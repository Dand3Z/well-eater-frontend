import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { getMyProducts, getReportedProducts } from '../api/products.js';
import { yogurt } from '../test/fixtures.js';
import { server } from '../test/server.js';
import AdminView from './admin_panel/AdminView.jsx';
import MyProductsContent from './my_products/MyProductsContent.jsx';

const API = 'http://localhost:8080/api';
let products;
let failure;

// A backend with two products on a page.
function page(number) {
  const content = products.slice(number * 2, number * 2 + 2);
  return { content, first: number === 0, last: products.length <= number * 2 + 2 };
}
const list = ({ request }) => failure ?? HttpResponse.json(page(Number(new URL(request.url).searchParams.get('page'))));
const remove = ({ params }) => {
  if (failure) return failure;
  products = products.filter(({ id }) => id !== Number(params.id));
  return new HttpResponse(null, { status: 200 });
};
const change = async ({ request, params }) => {
  if (failure) return failure;
  const { name } = await request.json();
  products = products.map((product) => (product.id === Number(params.id) ? { ...product, name } : product));
  return HttpResponse.json({});
};

beforeEach(() => {
  failure = null;
  products = ['Jogurt', 'Kefir', 'Mleko'].map((name, index) => ({ ...yogurt, id: index + 1, name }));
  server.use(
    http.get(`${API}/user/food/search/created-by-me`, list),
    http.get(`${API}/admin/food/get-all-to-delete`, list),
    http.get(`${API}/user/food/search/by-text`, () => HttpResponse.json({ content: [products[0]], first: true, last: true })),
    http.patch(`${API}/user/food/to-delete/mark/:id`, remove),
    http.delete(`${API}/admin/food/delete/:id`, remove),
    http.put(`${API}/admin/food/to-delete/unmark/:id`, remove),
    http.put(`${API}/user/food/update/:id`, change),
    http.post(`${API}/user/food/create`, async ({ request }) => {
      if (failure) return failure;
      products = [{ ...yogurt, id: 9, name: (await request.json()).name }, ...products];
      return HttpResponse.json({}, { status: 201 });
    }),
  );
});

function show(Component, loadPageFunc) {
  const element = <Component initData={page(0)} loadPageFunc={loadPageFunc} />;
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element }])} />);
  return userEvent.setup();
}
const showMine = () => show(MyProductsContent, getMyProducts);
const showAdmin = () => show(AdminView, getReportedProducts);
const lastButton = (name) => screen.getAllByRole('button', { name }).at(-1);
const formClosed = () => vi.waitFor(() => expect(screen.queryByRole('button', { name: 'Anuluj' })).toBeNull());

it('refreshes the current page after changing own product', async () => {
  const user = showMine();
  await user.click(screen.getByRole('button', { name: 'Następna strona' }));
  await user.click(await within((await screen.findByText('Mleko')).closest('li')).findByRole('button', { name: 'Edytuj' }));
  await user.clear(screen.getByLabelText('Nazwa'));
  await user.type(screen.getByLabelText('Nazwa'), 'Mleko 2%');
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  expect(await screen.findByText('Mleko 2%')).toBeVisible();
  await formClosed();
  expect(screen.queryByText('Jogurt')).toBeNull();
});

it('shows a new product without loading the whole page', async () => {
  const user = showMine();
  await user.click(screen.getByRole('button', { name: '+ Dodaj produkt' }));
  await user.type(screen.getByLabelText('Nazwa'), 'Twaróg');
  await user.click(screen.getByRole('button', { name: 'Dodaj' }));
  expect(await screen.findByText('Twaróg')).toBeVisible();
  await formClosed();
});

it('returns to the previous page after removing the last product of a page', async () => {
  const user = showMine();
  await user.click(screen.getByRole('button', { name: 'Następna strona' }));
  await screen.findByText('Mleko');
  await user.click(screen.getByRole('button', { name: 'Usuń' }));
  await user.click(lastButton('Usuń'));
  expect(await screen.findByText('Jogurt')).toBeVisible();
  expect(screen.queryByText('Mleko')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Następna strona' })).toBeNull();
});

it('refreshes reported products after each decision', async () => {
  const user = showAdmin();
  const row = (name) => within(screen.getByText(name).closest('tr'));
  await user.click(row('Jogurt').getByRole('button', { name: 'Zachowaj' }));
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  expect(await screen.findByText('Mleko')).toBeVisible();
  expect(screen.queryByText('Jogurt')).toBeNull();
  await user.click(row('Kefir').getByRole('button', { name: 'Usuń' }));
  await user.click(lastButton('Usuń'));
  await vi.waitFor(() => expect(screen.queryByText('Kefir')).toBeNull());
  expect(screen.getByText('Mleko')).toBeVisible();
});

it('confirms a change of a found product and refreshes the reported ones', async () => {
  const user = showAdmin();
  await user.type(screen.getByRole('textbox'), 'jogurt');
  await user.click(await screen.findByText('Jogurt', { selector: 'li button' }));
  await user.clear(screen.getByLabelText('Nazwa'));
  await user.type(screen.getByLabelText('Nazwa'), 'Jogurt grecki');
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Zapisano zmiany produktu');
  expect(await screen.findByText('Jogurt grecki', { selector: 'td span' })).toBeVisible();
});

it('explains a failed save in the form and hides the message during the next attempt', async () => {
  const user = showMine();
  await user.click(screen.getAllByRole('button', { name: 'Edytuj' })[0]);
  failure = HttpResponse.json({ code: 'VALIDATION_FAILED',
    fieldErrors: [{ field: 'name', code: 'TOO_LONG', message: 'Nazwa jest za długa.' }] }, { status: 400 });
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('Popraw wprowadzone dane.');
  expect(alert).toHaveTextContent('Nazwa jest za długa.');

  failure = null;
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  await formClosed();
  expect(screen.queryByRole('alert')).toBeNull();
});

it.each([['own', showMine], ['reported', showAdmin]])('explains a failed change of page of %s products', async (_, open) => {
  const user = open();
  failure = HttpResponse.error();
  await user.click(screen.getByRole('button', { name: 'Następna strona' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Nie udało się połączyć z serwerem');
  expect(screen.getByText('Jogurt')).toBeVisible();

  failure = null;
  await user.click(screen.getByRole('button', { name: 'Następna strona' }));
  expect(await screen.findByText('Mleko')).toBeVisible();
  await act(async () => {});
  expect(screen.queryByRole('alert')).toBeNull();
});
