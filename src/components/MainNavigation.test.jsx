import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router-dom';
import { expect, it } from 'vitest';
import MainNavigation from './MainNavigation.jsx';

function show(roles, address = '/products') {
  if (roles) {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('expiration', new Date(Date.now() + 3_600_000).toISOString());
    localStorage.setItem('roles', JSON.stringify(roles));
  }
  render(<RouterProvider router={createMemoryRouter([
    { path: '/', element: <><MainNavigation /><Outlet /></>, children: [{ path: '*', element: null }] },
  ], { initialEntries: [address] })} />);
  return userEvent.setup();
}
const links = () => screen.getAllByRole('link').map((link) => link.textContent);

it.each([
  [null, ['Strona Główna', 'Baza Produktów', 'Logowanie']],
  [['ROLE_USER'], ['Baza Produktów', 'Moja Dieta', 'Moje Produkty', 'Moje Konto']],
  [['ROLE_USER', 'ROLE_ADMIN'], ['Baza Produktów', 'Moja Dieta', 'Moje Produkty', 'Moje Konto', 'Panel Admina']],
])('shows links for %s', (roles, expected) => {
  show(roles);
  expect(links()).toEqual(expected);
  expect(screen.getByRole('link', { name: 'Baza Produktów' })).toHaveAttribute('aria-current', 'page');
});

it('opens the menu and closes it after Escape and after every choice', async () => {
  const user = show(['ROLE_USER']);
  const menu = screen.getByRole('button', { name: 'Menu' });
  expect(menu).toHaveAttribute('aria-expanded', 'false');
  await user.click(menu);
  expect(menu).toHaveAttribute('aria-expanded', 'true');
  expect(document.getElementById(menu.getAttribute('aria-controls'))).toContainElement(screen.getByText('Moja Dieta'));

  await user.click(screen.getByText('Moje Produkty'));
  expect(menu).toHaveAttribute('aria-expanded', 'false');

  await user.click(menu);
  // The page that is already open.
  await user.click(screen.getByText('Moje Produkty'));
  expect(menu).toHaveAttribute('aria-expanded', 'false');

  await user.click(menu);
  await user.tab();
  await user.keyboard('{Escape}');
  expect(menu).toHaveAttribute('aria-expanded', 'false');
  expect(menu).toHaveFocus();
});

it.each(['/diet', '/diet/2024-01-01', '/diet/2024-01-01/day/1/meal/2'])('marks the diet as current at %s', (address) => {
  show(['ROLE_USER'], address);
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent('Moja Dieta');
});
