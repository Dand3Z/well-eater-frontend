import { expect, test } from '@playwright/test';
import { expectToFit, tooSmall } from './fit.js';
import { blockedByPolicy } from './policy.js';

// The whole path of a user, clicked on a computer and tapped on a phone.
test('a new user plans meals and sees them in the statistics', async ({ page, isMobile }) => {
  test.setTimeout(60_000);
  const blocked = blockedByPolicy(page);
  const user = { name: `journey${Date.now()}`, password: 'test-password' };
  const main = page.getByRole('main');
  const dialog = page.getByRole('dialog');
  const screen = page.viewportSize();
  const press = (control) => (isMobile ? control.tap() : control.click());
  const button = (name) => page.getByRole('button', { name });
  const link = (name) => page.getByRole('link', { name });

  const sendCredentials = async (name) => {
    await page.getByLabel('Nazwa użytkownika').fill(user.name);
    await page.getByLabel('Hasło').fill(user.password);
    await press(button(name));
  };
  /** Every view of the path is also reviewed on all screens. */
  const review = async () => {
    await expectToFit(page);
    await page.setViewportSize(screen);
    if (isMobile) expect(await tooSmall(main)).toEqual([]);
  };
  const expectStats = async (title, { carbs, fats, proteins, kcal }) => {
    const stats = page.getByRole('region', { name: title });
    await expect(stats).toContainText(`Węglowodany: ${carbs} g`);
    await expect(stats).toContainText(`Tłuszcze: ${fats} g`);
    await expect(stats).toContainText(`Białka: ${proteins} g`);
    await expect(stats).toContainText(`${kcal} kcal`);
  };
  const openMeal = (name) => press(main.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) }).getByRole('link'));
  const addProduct = async (text, name, amount) => {
    await press(button('Dodaj produkt'));
    await dialog.getByLabel('Wyszukaj produkt').fill(text);
    await press(dialog.getByRole('button', { name }));
    await dialog.getByLabel('Ilość w gramach').fill(amount);
    await press(dialog.getByRole('button', { name: 'Zapisz' }));
    await expect(dialog).toHaveCount(0);
    await expect(main.getByRole('heading', { name })).toBeVisible();
  };

  await test.step('signs up and logs in', async () => {
    await page.goto('/');
    await press(link('Logowanie'));
    await press(link('Nie masz konta? Zarejestruj się!'));
    await sendCredentials('Zarejestruj się');
    await expect(page.getByText('Rejestracja zakończona sukcesem!')).toBeVisible();
    await sendCredentials('Zaloguj się');
    await expect(button('Kliknij by zainicjalizować')).toHaveCount(7);
  });

  await test.step('starts a day and fills two meals', async () => {
    await press(button('Kliknij by zainicjalizować').first());
    await press(main.locator('a[href*="/day/"]'));
    await expectStats('Statystyki dnia', { carbs: 0, fats: 0, proteins: 0, kcal: 0 });
    await openMeal('Śniadanie');
    await addProduct('jogurt', 'Jogurt naturalny', '100');
    await expectStats('Statystyki dania', { carbs: 6.2, fats: 2, proteins: 4.3, kcal: 61 });
    await press(button('Edytuj'));
    await dialog.getByRole('spinbutton').fill('150');
    await press(dialog.getByRole('button', { name: 'Zapisz' }));
    await expectStats('Statystyki dania', { carbs: 9.3, fats: 3, proteins: 6.45, kcal: 91.5 });
    await review();

    await press(link('Wróć do dnia'));
    await openMeal('Obiad');
    await addProduct('chleb', 'Chleb żytni', '80');
    await addProduct('jogurt', 'Jogurt żurawinowy', '200');
    await press(main.getByRole('listitem').filter({ hasText: 'Jogurt żurawinowy' }).getByRole('button', { name: 'Usuń' }));
    await press(dialog.getByRole('button', { name: 'Usuń' }));
    await expect(main.getByRole('heading', { name: 'Jogurt żurawinowy' })).toHaveCount(0);
    await expectStats('Statystyki dania', { carbs: 39.2, fats: 1.12, proteins: 6.4, kcal: 200 });
  });

  const expectWeek = async () => {
    await expect(main).toContainText('Liczba aktywnych dni w aktualnym tygodniu: 1');
    await expect(main.locator('a[href*="/day/"]')).toContainText('Kcal: 291.5');
    for (const mean of ['Węglowodany: 48.5 g', 'Tłuszcze: 4.12 g', 'Białka: 12.85 g', 'Kcal: 291.5']) {
      await expect(main.getByRole('listitem').getByText(mean, { exact: true }).last()).toBeVisible();
    }
    await expect(page.getByRole('img', { name: 'Udział makroskładników' })).toBeVisible();
  };

  await test.step('sees the sum of the day and the week', async () => {
    await press(link('Wróć do dnia'));
    await expectStats('Statystyki dnia', { carbs: 48.5, fats: 4.12, proteins: 12.85, kcal: 291.5 });
    await review();
    await press(link('Wróć do tygodnia'));
    await expectWeek();
    await review();
  });

  await test.step('finds everything after logging in again', async () => {
    await press(button('Wyloguj'));
    await page.goto('/diet');
    await expect(page).toHaveURL(/\/auth/);
    await sendCredentials('Zaloguj się');
    await expectWeek();
  });
  expect(blocked).toEqual([]);
});
