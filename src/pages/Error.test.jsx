import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { server } from '../test/server.js';
import { loadDiet } from './DietWeek.api.js';
import ErrorPage from './Error.jsx';

it.each([
  [() => HttpResponse.json({ code: 'INTERNAL_ERROR', requestId: 'req-7' }, { status: 500 }), 'Coś poszło nie tak. Spróbuj ponownie za chwilę.', 'Numer błędu: req-7'],
  [() => HttpResponse.error(), 'Nie udało się połączyć z serwerem. Sprawdź połączenie i spróbuj ponownie.', null],
])('explains in Polish why the week cannot be loaded', async (response, message, number) => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  localStorage.setItem('token', 'test-token');
  localStorage.setItem('expiration', new Date(Date.now() + 60_000).toISOString());
  server.use(http.get('http://localhost:8080/api/user/diet-day/get/by-date', response));

  const router = createMemoryRouter([{ id: 'root', path: '/diet/:date', loader: loadDiet, element: null, errorElement: <ErrorPage /> }], { initialEntries: ['/diet/2026-12-28'] });
  render(<RouterProvider router={router} />);

  expect(await screen.findByText(message)).toBeVisible();
  if (number) expect(screen.getByText(number)).toBeVisible();
  else expect(screen.queryByText(/Numer błędu/)).toBeNull();
  router.dispose();
  vi.restoreAllMocks();
});
