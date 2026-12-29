import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { yogurt } from '../test/fixtures.js';
import { server } from '../test/server.js';
import FindAndEditForm from './admin_panel/FindAndEditForm.jsx';
import AddFoodForm from './diet/dietDay/meal/AddFoodForm.jsx';
import ProductsView from './product_base/ProductsView.jsx';

let requests;

beforeEach(() => {
  requests = [];
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(http.get('http://localhost:8080/api/user/food/search/by-text', ({ request }) => {
    const { text, page } = Object.fromEntries(new URL(request.url).searchParams);
    return new Promise((resolve) => {
      const answer = (names, last = true) => resolve(HttpResponse.json({
        content: names.map((name, index) => ({ ...yogurt, id: index + 1, name })), first: page === '0', last,
      }));
      requests.push({ text, page, answer, fail: () => resolve(HttpResponse.error()), signal: request.signal });
    });
  }));
});
afterEach(() => vi.restoreAllMocks());

const wait = (time) => act(() => new Promise((resolve) => setTimeout(resolve, time)));
const write = (value) => fireEvent.change(screen.getByRole('textbox'), { target: { value } });
const sent = (count) => waitFor(() => expect(requests).toHaveLength(count));
const names = () => screen.queryAllByRole('listitem').map((item) => item.textContent);

describe.each([
  ['product base', <ProductsView key="1" />],
  ['adding to a meal', <AddFoodForm key="2" mealId={1} onSubmit={vi.fn()} onCancel={vi.fn()} />],
  ['admin panel', <FindAndEditForm key="3" onSaved={vi.fn()} />],
])('search in %s', (_, element) => {
  beforeEach(() => { render(<RouterProvider router={createMemoryRouter([{ path: '/', element }])} />); });

  it('asks once after the user stops writing, from three characters', async () => {
    for (const text of ['ż', 'żu', 'żur', 'żur ', 'żur &', 'żur & 50%_#+']) write(text);
    await sent(1);
    await wait(350);
    expect(requests.map(({ text, page }) => [text, page])).toEqual([['żur & 50%_#+', '0']]);
    requests[0].answer(['Żur & 50%_#+']);
    expect(await screen.findByText('Żur & 50%_#+')).toBeVisible();

    write('  a  ');
    expect(names()).toEqual([]);
    await wait(350);
    expect(requests).toHaveLength(1);
  });

  it('does not replace newer results with older ones', async () => {
    write('jog');
    await sent(1);
    write('kefir');
    await sent(2);
    requests[1].answer(['Kefir']);
    expect(await screen.findByText('Kefir')).toBeVisible();
    requests[0].answer(['Jogurt']);
    await wait(50);
    expect(names()).toEqual(['Kefir']);
  });

  it('does not show results after the text was cleared', async () => {
    write('jog');
    await sent(1);
    write('');
    requests[0].answer(['Jogurt']);
    await wait(50);
    expect(names()).toEqual([]);
  });

  it('changes pages one at a time and starts a new text from the first page', async () => {
    write('jog');
    await sent(1);
    requests[0].answer(['Jogurt 1'], false);
    const next = await screen.findByRole('button', { name: 'Następna strona' });
    fireEvent.click(next);
    fireEvent.click(next);
    await sent(2);
    expect(requests[1].page).toBe('1');
    requests[1].answer(['Jogurt 2'], true);
    expect(await screen.findByText('Jogurt 2')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Następna strona' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Poprzednia strona' })).toBeVisible();

    write('kefir');
    await sent(3);
    expect(requests[2]).toMatchObject({ text: 'kefir', page: '0' });
  });

  it('distinguishes missing products from a failure', async () => {
    write('brak');
    await sent(1);
    requests[0].answer([]);
    expect(await screen.findByText(/nie znaleźliśmy|nie został znaleziony|Nie znaleziono/)).toBeVisible();

    write('awaria');
    expect(screen.queryByText(/nie znaleźliśmy|nie został znaleziony|Nie znaleziono/)).toBeNull();
    await sent(2);
    requests[1].fail();
    expect(await screen.findByText(/Nie udało się połączyć z serwerem/)).toBeVisible();
    expect(screen.queryByText(/nie znaleźliśmy|nie został znaleziony|Nie znaleziono/)).toBeNull();
  });
});
