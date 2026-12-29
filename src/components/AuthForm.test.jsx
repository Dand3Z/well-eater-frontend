import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { expect, test, vi } from 'vitest';
import AuthForm from './AuthForm.jsx';

test('dismisses the signup confirmation after five seconds', () => {
  vi.useFakeTimers();
  const router = createMemoryRouter([{ path: '/auth', element: <AuthForm /> }], {
    initialEntries: ['/auth?action=login&signup=success'],
  });
  render(<RouterProvider router={router} />);
  expect(screen.getByText(/Rejestracja zakończona sukcesem!/)).toBeVisible();

  act(() => { vi.advanceTimersByTime(4999); });
  expect(screen.getByText(/Rejestracja zakończona sukcesem!/)).toBeVisible();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.queryByText(/Rejestracja zakończona sukcesem!/)).not.toBeInTheDocument();
  router.dispose();
});

function show(address) {
  vi.useRealTimers();
  render(<RouterProvider router={createMemoryRouter([{ path: '/auth', element: <AuthForm /> }], { initialEntries: [address] })} />);
  return userEvent.setup();
}

async function fill(user, username, password) {
  for (const [label, value] of [['Nazwa użytkownika', username], ['Hasło', password]]) {
    await user.clear(screen.getByLabelText(label));
    await user.type(screen.getByLabelText(label), value);
  }
}

test('explains rules for a new account', async () => {
  const user = show('/auth?action=signup');
  const submit = screen.getByRole('button', { name: 'Zarejestruj się' });
  expect(submit).toBeDisabled();
  expect(screen.queryByText(/musi mieć/)).not.toBeInTheDocument();

  await fill(user, 'anna', '1234567');
  expect(screen.getByText('Nazwa musi mieć od 5 do 50 znaków')).toBeVisible();
  expect(screen.getByText('Hasło musi mieć co najmniej 8 znaków')).toBeVisible();
  expect(submit).toBeDisabled();

  await fill(user, 'nowakonto', 'ą'.repeat(37));
  expect(screen.getByText('Hasło jest za długie')).toBeVisible();

  await fill(user, 'nowakonto', '12345678');
  expect(screen.queryByText(/musi mieć|za długie/)).not.toBeInTheDocument();
  expect(submit).toBeEnabled();
});

test('lets older accounts with short data log in and applies rules after switching to signup', async () => {
  const user = show('/auth');
  await fill(user, 'jan', 'abc');
  expect(screen.getByRole('button', { name: 'Zaloguj się' })).toBeEnabled();

  await user.click(screen.getByRole('link', { name: /Zarejestruj się/ }));
  expect(screen.getByRole('button', { name: 'Zarejestruj się' })).toBeDisabled();
  expect(screen.getByText('Hasło musi mieć co najmniej 8 znaków')).toBeVisible();
});

test('hides messages after switching between login and signup', async () => {
  const user = show('/auth?action=login&signup=success');
  expect(screen.getByText(/Rejestracja zakończona sukcesem!/)).toBeVisible();
  await user.click(screen.getByRole('link', { name: /Zarejestruj się/ }));
  expect(screen.queryByText(/Rejestracja zakończona sukcesem!/)).not.toBeInTheDocument();
});
