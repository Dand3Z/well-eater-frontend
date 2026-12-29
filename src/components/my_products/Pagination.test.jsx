import { StrictMode } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import MyProductsContent from './MyProductsContent.jsx';
import AdminView from '../admin_panel/AdminView.jsx';
import { yogurt, yogurtPage } from '../../test/fixtures.js';

const firstPage = { ...yogurtPage, last: false };
const secondPage = {
  ...yogurtPage,
  content: [{ ...yogurt, id: 13, name: 'Kefir' }],
  first: false,
};

// Both lists receive their initial page from a route loader.
describe.each([
  ['MyProductsContent', MyProductsContent],
  ['AdminView', AdminView],
])('%s pagination', (_name, Component) => {
  it('uses loader data without fetching again and loads next/previous pages once', async () => {
    const user = userEvent.setup();
    const loadPage = vi.fn().mockResolvedValueOnce(secondPage).mockResolvedValueOnce(firstPage);
    const element = <Component initData={firstPage} loadPageFunc={loadPage} />;
    render(<StrictMode><RouterProvider router={createMemoryRouter([{ path: '/', element }])} /></StrictMode>);

    expect(screen.getByText(yogurt.name)).toBeInTheDocument();
    expect(loadPage).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Następna strona' }));
    expect(await screen.findByText('Kefir')).toBeInTheDocument();
    expect(loadPage).toHaveBeenCalledTimes(1);
    expect(loadPage).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByRole('button', { name: 'Poprzednia strona' }));
    expect(await screen.findByText(yogurt.name)).toBeInTheDocument();
    expect(loadPage).toHaveBeenCalledTimes(2);
    expect(loadPage).toHaveBeenLastCalledWith(0);
  });

  it('ignores an older response that arrives after the newest page', async () => {
    const user = userEvent.setup();
    let resolveOlder;
    const olderResponse = new Promise(resolve => { resolveOlder = resolve; });
    const loadPage = vi.fn().mockReturnValueOnce(olderResponse).mockResolvedValueOnce({
      ...secondPage,
      content: [{ ...yogurt, id: 14, name: 'Mleko' }],
    });
    const element = <Component initData={firstPage} loadPageFunc={loadPage} />;
    render(<StrictMode><RouterProvider router={createMemoryRouter([{ path: '/', element }])} /></StrictMode>);

    await user.click(screen.getByRole('button', { name: 'Następna strona' }));
    await user.click(screen.getByRole('button', { name: 'Następna strona' }));
    expect(await screen.findByText('Mleko')).toBeInTheDocument();
    await act(async () => { resolveOlder(secondPage); });

    expect(screen.getByText('Mleko')).toBeInTheDocument();
    expect(screen.queryByText('Kefir')).not.toBeInTheDocument();
    expect(loadPage.mock.calls).toEqual([[1], [2]]);
  });
});
