import { act, render, screen } from '@testing-library/react';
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
