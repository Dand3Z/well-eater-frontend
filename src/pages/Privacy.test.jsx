import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import PrivacyPage from './Privacy.jsx';

afterEach(() => vi.unstubAllEnvs());

it.each([
  ['Jan Kowalski, jan@example.com', /Administratorem danych jest Jan Kowalski, jan@example.com/],
  ['', /To kopia testowa aplikacji/],
])('names the administrator: "%s"', (administrator, text) => {
  vi.stubEnv('VITE_WELL_EATER_ADMINISTRATOR', administrator);
  render(<PrivacyPage />, { wrapper: MemoryRouter });
  expect(screen.getByText(text)).toBeVisible();
});
