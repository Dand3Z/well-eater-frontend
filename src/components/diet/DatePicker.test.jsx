import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import DatePicker from './DatePicker.jsx';

test('shows the week and lets the user navigate in both directions', async () => {
  const onClick = vi.fn();
  const user = userEvent.setup();
  render(<DatePicker currentMonday="2026-10-19" currentSunday="2026-10-25" onClick={onClick} />);

  expect(screen.getByText('19.10.2026 - 25.10.2026')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));
  await user.click(screen.getByRole('button', { name: 'Następny tydzień' }));
  expect(onClick.mock.calls).toEqual([['previous'], ['next']]);
});
