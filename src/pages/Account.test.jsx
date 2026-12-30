import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { expect, it } from 'vitest';
import { server } from '../test/server.js';
import { checkAuthLoader, getAuthToken, saveSession, tokenLoader } from '../util/auth.js';
import AccountPage from './Account.jsx';
import AuthenticationPage from './Authentication.jsx';
import RootLayout from './Root.jsx';

const API = 'http://localhost:8080/api/user/account';
const later = () => new Date(Date.now() + 3_600_000).toISOString();
const wrongPassword = () => HttpResponse.json({
  code: 'VALIDATION_FAILED', fieldErrors: [{ field: 'currentPassword', code: 'INVALID', message: 'Hasło jest nieprawidłowe.' }],
}, { status: 400 });

async function open(roles = ['ROLE_USER']) {
  saveSession({ token: 'old-token', roles, expiresAt: later() });
  const router = createMemoryRouter([{
    path: '/', element: <RootLayout />, loader: tokenLoader, children: [
      { path: 'account', element: <AccountPage />, loader: checkAuthLoader },
      { path: 'auth', element: <AuthenticationPage /> },
    ],
  }], { initialEntries: ['/account'] });
  render(<RouterProvider router={router} />);
  await screen.findByRole('heading', { name: 'Moje konto' });
  return { user: userEvent.setup(), router };
}

it('changes the password and continues with the new session', async () => {
  let sent;
  server.use(http.post(`${API}/change-password`, async ({ request }) => {
    sent = { body: await request.json(), token: request.headers.get('Authorization') };
    return HttpResponse.json({ token: 'new-token', roles: ['ROLE_USER'], expiresAt: later() });
  }));
  const { user } = await open();
  const submit = screen.getByRole('button', { name: 'Zmień hasło' });
  await user.type(screen.getByLabelText('Obecne hasło'), 'old');
  await user.type(screen.getByLabelText('Nowe hasło'), '1234567');
  expect(screen.getByText('Hasło musi mieć co najmniej 8 znaków')).toBeVisible();
  expect(submit).toBeDisabled();
  await user.type(screen.getByLabelText('Nowe hasło'), '8');
  await user.click(submit);

  expect(await screen.findByText(/Hasło zostało zmienione/)).toBeVisible();
  expect(sent).toEqual({ body: { currentPassword: 'old', newPassword: '12345678' }, token: 'Bearer old-token' });
  expect(getAuthToken()).toBe('new-token');
  expect(screen.getByLabelText('Obecne hasło')).toHaveValue('');
});

it('keeps the session and the form after a wrong current password', async () => {
  server.use(http.post(`${API}/change-password`, wrongPassword));
  const { user } = await open();
  await user.type(screen.getByLabelText('Obecne hasło'), 'wrong');
  await user.type(screen.getByLabelText('Nowe hasło'), 'new-password');
  await user.click(screen.getByRole('button', { name: 'Zmień hasło' }));
  expect(await screen.findByText('Obecne hasło: Hasło jest nieprawidłowe.')).toBeVisible();
  expect(screen.getByLabelText('Nowe hasło')).toHaveValue('new-password');
  expect(getAuthToken()).toBe('old-token');
});

it('deletes the account only after the password and ends the session', async () => {
  server.use(http.post(`${API}/delete`, wrongPassword, { once: true }), http.post(`${API}/delete`, async ({ request }) =>
    new HttpResponse(null, { status: (await request.json()).currentPassword === 'right' ? 204 : 500 })));
  const { user, router } = await open();
  await user.click(screen.getByRole('button', { name: 'Usuń konto' }));
  const dialog = within(screen.getByRole('dialog'));
  const submit = dialog.getByRole('button', { name: 'Usuń konto' });
  expect(submit).toBeDisabled();
  await user.type(dialog.getByLabelText('Obecne hasło'), 'wrong');
  await user.click(submit);
  expect(await dialog.findByText('Obecne hasło: Hasło jest nieprawidłowe.')).toBeVisible();
  expect(getAuthToken()).toBe('old-token');

  await user.clear(dialog.getByLabelText('Obecne hasło'));
  await user.type(dialog.getByLabelText('Obecne hasło'), 'right');
  await user.click(submit);
  expect(await screen.findByText('Twoje konto zostało usunięte')).toBeVisible();
  expect(localStorage.getItem('token')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Wyloguj' })).toBeNull();
  await act(() => router.navigate('/account'));
  expect(router.state.location.pathname).toBe('/auth');
});

it('does not offer deleting to an administrator', async () => {
  await open(['ROLE_USER', 'ROLE_ADMIN']);
  expect(screen.queryByRole('button', { name: 'Usuń konto' })).toBeNull();
  expect(screen.getByText('Konta administratora nie można usunąć w aplikacji.')).toBeVisible();
});
