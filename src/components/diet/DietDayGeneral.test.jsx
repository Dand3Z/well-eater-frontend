import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import DietDayGeneral from './DietDayGeneral.jsx';

it('creates a day once, also while the week is being refreshed', async () => {
  let finishAction, finishLoader;
  const action = vi.fn(() => new Promise((resolve) => { finishAction = () => resolve(null); }));
  let loads = 0;
  const loader = () => (loads++ === 0 ? null : new Promise((resolve) => { finishLoader = () => resolve(null); }));
  const router = createMemoryRouter([{
    path: '/diet/:date', element: <Outlet context={{ currentMonday: '2026-12-28' }} />, action, loader,
    children: [{ index: true, element: <DietDayGeneral day="monday" date="2026-12-28" /> }],
  }], { initialEntries: ['/diet/2026-12-28'] });
  // Node 22 cannot send a form created by jsdom as a request.
  const NodeRequest = globalThis.Request;
  vi.stubGlobal('Request', class extends NodeRequest { constructor(url, init) { super(url, { ...init, body: init?.body?.toString() }); } });
  render(<RouterProvider router={router} />);
  const user = userEvent.setup();
  const button = await screen.findByRole('button', { name: /zainicjalizować/ });

  await user.dblClick(button);
  expect(button).toBeDisabled();
  await act(async () => { finishAction(); await new Promise((done) => setTimeout(done, 20)); });
  await user.click(button);
  expect(button).toBeDisabled();
  expect(action).toHaveBeenCalledOnce();
  await act(async () => { finishLoader(); await new Promise((done) => setTimeout(done, 20)); });
  expect(button).toBeEnabled();
  router.dispose();
  vi.unstubAllGlobals();
});
