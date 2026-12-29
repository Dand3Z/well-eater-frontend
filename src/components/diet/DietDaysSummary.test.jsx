import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import DietDaysSummary from './DietDaysSummary.jsx';

vi.mock('../general/PieChart.jsx', () => ({ default: () => <p>Wykres</p> }));

const day = (dietDayId, carbs, kcal) => ({
  dietDayId, date: `2026-12-2${dietDayId}`, meals: [], stats: { stats: { carbs, fats: 0, proteins: 0, kcal } },
});

it('shows means of the active days', () => {
  render(<DietDaysSummary dietDays={[day(1, 10, 100), day(2, 20, 300)]} />);
  expect(screen.getByRole('heading', { name: 'Statystyki dla aktualnie wybranego tygodnia' })).toBeVisible();
  expect(screen.getByText('Węglowodany: 15 g')).toBeVisible();
  expect(screen.getByText('Kcal: 200')).toBeVisible();
  expect(screen.getByText('Wykres')).toBeVisible();
});

it('shows calories without a chart when there are no other values', () => {
  render(<DietDaysSummary dietDays={[day(1, 0, 100)]} />);
  expect(screen.getByText('Kcal: 100')).toBeVisible();
  expect(screen.queryByText('Wykres')).toBeNull();
});

it.each([[[]], [[day(1, 0, 0)]]])('is hidden without any values', (dietDays) => {
  const { container } = render(<DietDaysSummary dietDays={dietDays} />);
  expect(container).toBeEmptyDOMElement();
});
