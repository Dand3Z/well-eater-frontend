import { execFileSync } from 'node:child_process';
import { expect } from '@playwright/test';
import { DATABASE } from './environment.js';

/** Creates a new account and logs in; ends on the current week. */
export async function logInAsNewUser(page, { admin = false } = {}) {
  const username = `user${Date.now()}`;
  const send = async (button) => {
    await page.getByLabel('Nazwa użytkownika').fill(username);
    await page.getByLabel('Hasło').fill('test-password');
    await page.getByRole('button', { name: button }).click();
  };
  await page.goto('/auth?action=signup');
  await send('Zarejestruj się');
  await expect(page.getByText('Rejestracja zakończona sukcesem!')).toBeVisible();
  if (admin) {
    execFileSync('docker', ['exec', DATABASE.container, 'mariadb', '-h127.0.0.1', `-u${DATABASE.user}`, `-p${DATABASE.password}`,
      DATABASE.name, '-e', `update users set roles = 'ROLE_USER,ROLE_ADMIN' where username = '${username}'`], { stdio: 'ignore' });
  }
  await send('Zaloguj się');
  await expect(page).toHaveURL(/\/diet\//);
}
