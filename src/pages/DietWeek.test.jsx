import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, NavLink, Outlet, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import DietDays from '../components/diet/DietDays.jsx';
import { server } from '../test/server.js';
import { initDietDayAction, loadDiet } from './DietWeek.api.js';
import DietWeekPage from './DietWeek.jsx';

// jsdom has no canvas.
vi.mock('../components/general/PieChart.jsx', () => ({ default: () => null }));

let router;
let ranges;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-30T12:00:00Z') });
  localStorage.setItem('token', 'test-token');
  localStorage.setItem('expiration', new Date(Date.now() + 3_600_000).toISOString());
  ranges = [];
  // Every week has one day, on Monday, with calories equal to the day of the month.
  server.use(http.get('http://localhost:8080/api/user/diet-day/get/by-date', ({ request }) => {
    const { startDate, endDate } = Object.fromEntries(new URL(request.url).searchParams);
    ranges.push(`${startDate} ${endDate}`);
    const stats = { carbs: 1, fats: 1, proteins: 1, kcal: Number(startDate.slice(8)) };
    return HttpResponse.json([{ dietDayId: 7, date: startDate, stats: { stats }, meals: [] }]);
  }));
});
afterEach(() => router.dispose());

function open(address) {
  router = createMemoryRouter([{
    path: '/', element: <><NavLink to="/diet/2026-12-28">Moja Dieta</NavLink><Outlet /></>,
    children: [
      { index: true, element: <p>Start</p> },
      { path: 'diet/:date?', element: <DietWeekPage />, loader: loadDiet, shouldRevalidate: () => true, children: [
        { index: true, element: <DietDays /> },
        { path: 'day/:dietDayId', element: <p>Dzień</p> },
      ] },
    ],
  }], { initialEntries: [address] });
  render(<RouterProvider router={router} />);
  return userEvent.setup();
}

async function expectWeek(address, title, kcal) {
  await waitFor(() => expect(router.state.navigation.state).toBe('idle'));
  expect(await screen.findByText(title)).toBeVisible();
  expect(router.state.location.pathname).toBe(address);
  expect(screen.getAllByText(`Kcal: ${kcal}`)[0]).toBeVisible();
}
const LAST = ['/diet/2026-12-28', '28.12.2026 - 03.01.2027', 28];
const NEXT = ['/diet/2027-01-04', '04.01.2027 - 10.01.2027', 4];
const PREVIOUS = ['/diet/2026-12-21', '21.12.2026 - 27.12.2026', 21];

it('shows the week from the address after arrows, browser history and the menu', async () => {
  const user = open('/diet/2026-12-28');
  await expectWeek(...LAST);
  await user.click(screen.getByRole('button', { name: 'Następny tydzień' }));
  await expectWeek(...NEXT);
  await router.navigate(-1);
  await expectWeek(...LAST);
  await user.click(screen.getByRole('button', { name: 'Poprzedni tydzień' }));
  await expectWeek(...PREVIOUS);
  await router.navigate(-1);
  await expectWeek(...LAST);
  await router.navigate(1);
  await expectWeek(...PREVIOUS);
  await user.click(screen.getByText('Moja Dieta'));
  await expectWeek(...LAST);
});

it('moves by every click, also before the previous week is loaded', async () => {
  const user = open('/diet/2026-12-21');
  await expectWeek(...PREVIOUS);
  await user.dblClick(screen.getByRole('button', { name: 'Następny tydzień' }));
  await expectWeek(...NEXT);
});

it.each([
  ['no date', '/diet', '/diet/2026-12-28'],
  ['a date in the middle of the week', '/diet/2027-01-10', '/diet/2027-01-04'],
  ['text', '/diet/abc', '/diet/2026-12-28'],
  ['a date that does not exist', '/diet/2026-02-30', '/diet/2026-12-28'],
  ['a day without a week', '/diet/day/7', '/diet/2026-12-28/day/7'],
  ['a day with a date in the middle of the week', '/diet/2027-01-10/day/7', '/diet/2027-01-04/day/7'],
])('corrects the address with %s', async (_, address, expected) => {
  open(address);
  await waitFor(() => expect(router.state.initialized && router.state.navigation.state).toBe('idle'));
  expect(router.state.location.pathname).toBe(expected);
  expect(ranges).toHaveLength(1);
  expect(ranges[0].slice(0, 10)).toBe(expected.slice(6, 16));
});

it('shows a day that was created meanwhile in another tab', async () => {
  server.use(http.post('http://localhost:8080/api/user/diet-day/create', () => HttpResponse.json({ code: 'RESOURCE_CONFLICT' }, { status: 409 })));
  open('/diet/2026-12-28');
  const request = { formData: async () => new Map([['date', '2026-12-28']]) };
  expect(await initDietDayAction({ request })).toBeNull();
});
