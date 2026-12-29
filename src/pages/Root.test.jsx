import { setImmediate } from 'node:timers';
import { act, render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { changeFoodAmount } from '../api/diet.js';
import { server } from '../test/server.js';
import { clearSession, saveSession, tokenLoader } from '../util/auth.js';
import AuthenticationPage from './Authentication.jsx';
import { loadDiet } from './DietWeek.api.js';
import ErrorPage from './Error.jsx';
import RootLayout from './Root.jsx';

const DAYS = 'http://localhost:8080/api/user/diet-day/get/by-date';
const HOUR = 3_600_000;
let router;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], now: new Date('2026-12-28T10:00:00Z') });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(http.get(DAYS, () => HttpResponse.json([])));
});
afterEach(() => { router.dispose(); vi.restoreAllMocks(); });

function store(token, expiresIn) {
  localStorage.setItem('token', token);
  localStorage.setItem('roles', '["ROLE_USER"]');
  localStorage.setItem('expiration', new Date(Date.now() + expiresIn).toISOString());
}

async function open(address) {
  router = createMemoryRouter([{
    id: 'root', path: '/', element: <RootLayout />, errorElement: <ErrorPage />, loader: tokenLoader,
    children: [
      { index: true, element: <p>Start</p> },
      { path: 'auth', element: <AuthenticationPage /> },
      { path: 'products', element: <p>Baza</p> },
      { path: 'diet/:date?', element: <p>Tydzień</p>, loader: loadDiet, shouldRevalidate: () => true },
    ],
  }], { initialEntries: [address] });
  render(<RouterProvider router={router} />);
  await settle();
}

const settle = () => act(async () => { for (let i = 0; i < 20; i++) await new Promise((resolve) => setImmediate(resolve)); });
const pass = async (time) => { await act(async () => { vi.advanceTimersByTime(time); }); await settle(); };
const address = () => router.state.location.pathname + router.state.location.search;

it('asks to log in again exactly when the session ends', async () => {
  store('test-token', HOUR);
  await open('/diet/2026-12-28');
  await pass(HOUR - 1000);
  expect(screen.getByText('Tydzień')).toBeVisible();
  await pass(1000);
  expect(address()).toBe('/auth?session=expired');
  expect(screen.getByText('Twoja sesja wygasła. Zaloguj się ponownie')).toBeVisible();
  expect(screen.queryByText('Wyloguj')).toBeNull();
});

it('leaves a public page open when the session ends', async () => {
  store('test-token', HOUR);
  await open('/products');
  expect(screen.getByText('Wyloguj')).toBeVisible();
  await pass(HOUR);
  expect(address()).toBe('/products');
  expect(screen.getByText('Logowanie')).toBeVisible();
});

it('does not end a new session when the old one would expire', async () => {
  store('old-token', HOUR);
  await open('/diet/2026-12-28');
  // The router reloads data after the logout and login forms; Node 22 cannot send those forms from jsdom.
  clearSession();
  await act(() => router.revalidate());
  await settle();
  expect(address()).toBe('/auth');
  saveSession({ token: 'new-token', roles: ['ROLE_USER'], expiresAt: '2026-12-28T13:00:00Z' });
  await act(() => router.navigate('/diet/2026-12-28'));
  await act(() => router.revalidate());
  await settle();

  await pass(2 * HOUR);
  expect(localStorage.getItem('token')).toBe('new-token');
  expect(address()).toBe('/diet/2026-12-28');
  await pass(HOUR);
  expect(address()).toBe('/auth?session=expired');
});

it('keeps a session started meanwhile in another tab', async () => {
  store('old-token', HOUR);
  await open('/diet/2026-12-28');
  store('token-from-other-tab', 3 * HOUR);
  await pass(HOUR);
  expect(address()).toBe('/diet/2026-12-28');
  expect(localStorage.getItem('token')).toBe('token-from-other-tab');
});

it('reacts to logging out in another tab', async () => {
  store('test-token', HOUR);
  await open('/diet/2026-12-28');
  localStorage.clear();
  window.dispatchEvent(new StorageEvent('storage', { key: 'token' }));
  await settle();
  expect(address()).toBe('/auth');
});

it('does not end a very long session at once', async () => {
  store('test-token', 60 * 24 * HOUR);
  await open('/diet/2026-12-28');
  await pass(30 * 24 * HOUR);
  expect(address()).toBe('/diet/2026-12-28');
  await pass(30 * 24 * HOUR);
  expect(address()).toBe('/auth?session=expired');
});

it('asks to log in when the server rejects the token of a page', async () => {
  server.use(http.get(DAYS, () => HttpResponse.json({ code: 'INVALID_TOKEN' }, { status: 401 })));
  store('test-token', HOUR);
  await open('/diet/2026-12-28');
  expect(address()).toBe('/auth?session=expired');
  expect(screen.getByText('Twoja sesja wygasła. Zaloguj się ponownie')).toBeVisible();
});

it('asks to log in when the server rejects the token of a change', async () => {
  server.use(http.patch('http://localhost:8080/api/user/meal/edit-food/1', () => HttpResponse.json({ code: 'INVALID_TOKEN' }, { status: 401 })));
  store('test-token', HOUR);
  await open('/diet/2026-12-28');
  await act(async () => { await changeFoodAmount(1, 5).catch(() => {}); });
  await settle();
  expect(address()).toBe('/auth?session=expired');
});

it('ignores a late rejection of the previous token', async () => {
  server.use(http.patch('http://localhost:8080/api/user/meal/edit-food/1', () => {
    store('new-token', HOUR);
    return HttpResponse.json({ code: 'INVALID_TOKEN' }, { status: 401 });
  }));
  store('old-token', HOUR);
  await open('/diet/2026-12-28');
  await act(async () => { await changeFoodAmount(1, 5).catch(() => {}); });
  await settle();
  expect(address()).toBe('/diet/2026-12-28');
});
