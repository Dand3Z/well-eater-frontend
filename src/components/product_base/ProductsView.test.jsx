import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { expect, test } from 'vitest';
import { server } from '../../test/server.js';
import { yogurtPage } from '../../test/fixtures.js';
import ProductsView from './ProductsView.jsx';

test('searches through HTTP and displays the selected product', async () => {
  server.use(http.get('http://localhost:8080/api/user/food/search/by-text', ({ request }) => {
    const url = new URL(request.url);
    expect(url.searchParams.get('text')).toBe('jog');
    expect(url.searchParams.get('page')).toBe('0');
    return HttpResponse.json(yogurtPage);
  }));
  const router = createMemoryRouter([{ path: '/', element: <ProductsView /> }]);
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);

  await user.type(screen.getByPlaceholderText('Wpisz co najmniej 3 znaki...'), 'jog');
  await user.click(await screen.findByText('Jogurt naturalny'));
  expect(screen.getByText('Wybrano: Jogurt naturalny')).toBeVisible();
  expect(screen.getByText('Wartości referencyjne dla 100 g')).toBeVisible();
  expect(screen.getByText('60')).toBeVisible();
  router.dispose();
});
