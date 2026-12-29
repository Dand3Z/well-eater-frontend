import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { yogurt } from '../../test/fixtures.js';
import { server } from '../../test/server.js';
import ActionModal from '../admin_panel/ActionModal.jsx';
import DeleteProductForm from './DeleteProductForm.jsx';
import ProductForm from './ProductForm.jsx';

let sent;
let respond;

beforeEach(() => {
  sent = [];
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.stubGlobal('location', { ...window.location, reload: vi.fn() });
  server.use(http.all('http://localhost:8080/*', async ({ request }) => {
    const text = await request.text();
    sent.push({ line: `${request.method} ${new URL(request.url).pathname}`, body: text && JSON.parse(text) });
    return new Promise((resolve) => { respond = (status) => act(async () => { resolve(new HttpResponse(null, { status })); await new Promise((done) => setTimeout(done, 20)); }); });
  }));
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

function show(element) {
  render(<RouterProvider router={createMemoryRouter([{ path: '/', element }])} />);
  return userEvent.setup();
}
const field = (label) => screen.getByText(label, { selector: 'label' }).parentElement.querySelector('input');
const button = (name) => screen.getByRole('button', { name });
async function type(user, label, value) {
  await user.clear(field(label));
  if (value) await user.type(field(label), value);
}

it('checks what is currently visible in the fields', async () => {
  const user = show(<ProductForm product={null} action="ADD_EDIT" onCancel={vi.fn()} />);
  expect(button('Dodaj')).toBeDisabled();
  await type(user, 'Nazwa', 'J');
  expect(button('Dodaj')).toBeEnabled();

  for (const [label, invalid, valid] of [['Nazwa', '   ', 'Jogurt'], ['Kalorie', '', '60'], ['Białka', '-1', '4'], ['Tłuszcze', 'abc', '2,5'], ['Węglowodany', '0x10', '6.25']]) {
    await type(user, label, invalid || null);
    expect(button('Dodaj')).toBeDisabled();
    await type(user, label, valid);
    expect(button('Dodaj')).toBeEnabled();
  }

  await user.click(button('Dodaj'));
  expect(sent).toEqual([{ line: 'POST /api/user/food/create',
    body: { name: 'Jogurt', category: 'VEGETABLE', type: 'SIMPLE_PRODUCT', unit: 'G', carbs: 6.25, fats: 2.5, proteins: 4, kcal: 60 } }]);
  await respond(200);
  expect(window.location.reload).toHaveBeenCalledOnce();
});

it('lets the administrator keep a reported product without changing it', async () => {
  const user = show(<ProductForm product={yogurt} action="KEEP" onCancel={vi.fn()} />);
  await user.click(button('Zapisz'));
  expect(sent.map(({ line }) => line)).toEqual(['PUT /api/admin/food/to-delete/unmark/12']);
});

const FORMS = [
  ['product', <ProductForm key="p" product={yogurt} action="ADD_EDIT" onCancel={() => cancel()} />, 'Zapisz'],
  ['reporting', <DeleteProductForm key="r" product={yogurt} onCancel={() => cancel()} />, 'Usuń'],
  ['archiving', <ActionModal key="a" product={yogurt} onCancel={() => cancel()} />, 'Usuń'],
];
let cancel;

it.each(FORMS)('does not send %s after Anuluj', async (_, element, save) => {
  cancel = vi.fn();
  const user = show(element);
  expect(button(save)).toBeEnabled();
  await user.click(button('Anuluj'));
  expect(cancel).toHaveBeenCalledOnce();
  expect(sent).toEqual([]);
});

it.each(FORMS)('sends %s once and allows another attempt after a failure', async (_, element, save) => {
  cancel = vi.fn();
  const user = show(element);
  await user.dblClick(button(save));
  expect(sent).toHaveLength(1);
  expect(button(save)).toBeDisabled();
  expect(button('Anuluj')).toBeDisabled();

  await respond(500);
  expect(window.location.reload).not.toHaveBeenCalled();
  await user.click(button(save));
  expect(sent).toHaveLength(2);
  await respond(200);
  expect(window.location.reload).toHaveBeenCalledOnce();
  expect(button(save)).toBeDisabled();
});
