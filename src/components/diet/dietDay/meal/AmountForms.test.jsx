import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { yogurt, yogurtPage } from '../../../../test/fixtures.js';
import { server } from '../../../../test/server.js';
import AddFoodForm from './AddFoodForm.jsx';
import EditFoodForm from './EditFoodForm.jsx';

const show = (element) => render(<RouterProvider router={createMemoryRouter([{ path: '/', element }])} />);

it('adds food only with a positive amount', async () => {
  server.use(http.get('http://localhost:8080/api/user/food/search/by-text', () => HttpResponse.json(yogurtPage)));
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  show(<AddFoodForm mealId={5} onSubmit={onSubmit} onCancel={vi.fn()} />);
  await user.type(screen.getByPlaceholderText('Wyszukaj produkt'), 'jogurt');
  await user.click(await screen.findByText(yogurt.name));

  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  expect(onSubmit).not.toHaveBeenCalled();

  await user.clear(screen.getByRole('spinbutton'));
  await user.type(screen.getByRole('spinbutton'), '0.5');
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  expect(onSubmit).toHaveBeenCalledWith(5, yogurt.id, '0.5');
});

it('changes amount only to a positive one', async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  const food = { ...yogurt, foodId: 12, mealFoodId: 91, foodType: yogurt.type, amount: 150 };
  show(<EditFoodForm food={food} onSubmit={onSubmit} onCancel={vi.fn()} />);

  for (const invalid of ['-5', '0']) {
    await user.clear(screen.getByRole('spinbutton'));
    await user.type(screen.getByRole('spinbutton'), invalid);
    await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  }
  expect(onSubmit).not.toHaveBeenCalled();

  await user.clear(screen.getByRole('spinbutton'));
  await user.type(screen.getByRole('spinbutton'), '200');
  await user.click(screen.getByRole('button', { name: 'Zapisz' }));
  expect(onSubmit).toHaveBeenCalledWith(91, '200');
});
