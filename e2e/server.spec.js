// The production nginx configuration (deploy/nginx); every other test runs through it as well.
import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { NGINX } from './environment.js';
import { blockedByPolicy } from './policy.js';
import { logInAsNewUser } from './users.js';

const inContainer = (...command) => execFileSync('docker', ['exec', NGINX.container, ...command], { encoding: 'utf8' });
const lastLoggedAddress = () => inContainer('tail', '-n', '1', '/var/log/nginx/well-eater.access.log').split(' ')[0];

test('a new version is noticed at once and only files with a hash are kept', async ({ request }) => {
  const page = await request.get('/diet/week');
  expect(page.status()).toBe(200);
  expect(page.headers()['cache-control']).toBe('no-cache');

  const [script] = (await page.text()).match(/\/assets\/[^"]+\.js/);
  expect((await request.get(script)).headers()['cache-control']).toBe('public, max-age=31536000, immutable');
  expect((await request.get('/WellEater_icon.png')).headers()['cache-control']).toBe('public, max-age=86400');

  const removed = await request.get('/assets/removed-12345678.js');
  expect(removed.status()).toBe(404);
  expect(removed.headers()['cache-control']).toBeUndefined();
});

test('pages and files are compressed and carry security headers once', async ({ request }) => {
  const script = (await (await request.get('/')).text()).match(/\/assets\/[^"]+\.js/)[0];
  for (const path of ['/', script, '/assets/removed.js']) {
    const response = await request.get(path, { headers: { 'Accept-Encoding': 'gzip' } });
    const headers = response.headers();
    expect(headers['content-security-policy'], path).toContain("default-src 'none'");
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['referrer-policy'], path).toBe('same-origin');
    expect(headers['strict-transport-security'], path).toBe('max-age=2592000');
    expect(headers.server, path).toBe('nginx');
    if (path === script) expect(headers['content-encoding']).toBe('gzip');
  }
});

test('the API keeps its own headers and errors', async ({ request }) => {
  const response = await request.get('/api/user/diet-day/get/1');
  expect(response.status()).toBe(401);
  expect((await response.json()).code).toBe('AUTHENTICATION_REQUIRED');
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  expect(response.headers()['content-security-policy']).toBeUndefined();
  // An address of the API that looks like a file is still the API.
  expect((await request.get('/api/user/photo.png')).status()).toBe(401);
  // The state of the backend is available only on the server.
  expect(await (await request.get('/actuator/health')).text()).toContain('<!doctype html>');
});

test('the address of the client comes only from the trusted proxy', async ({ request }) => {
  const logIn = (address, headers = {}) => request.post('/api/auth/login', {
    headers: { 'CF-Connecting-IP': address, ...headers },
    data: { username: `nobody-${Math.random()}`, password: 'wrong-password' },
  });
  expect((await logIn('203.0.113.7')).status()).toBe(401);
  expect(lastLoggedAddress()).toBe('203.0.113.7');

  // The login limit counts addresses, and the client cannot choose its own.
  const statuses = [];
  for (let attempt = 0; attempt < 30; attempt++) {
    statuses.push((await logIn('203.0.113.7', { 'X-Real-IP': `198.51.100.${attempt}` })).status());
  }
  expect(statuses.at(-1)).toBe(429);
  expect((await logIn('203.0.113.8')).status()).toBe(401);

  // Straight to nginx, without the proxy.
  inContainer('curl', '-s', '-o', '/dev/null', '-H', 'CF-Connecting-IP: 203.0.113.9', 'http://127.0.0.1:3360/');
  expect(lastLoggedAddress()).toBe('127.0.0.1');
});

test('views outside the user journey need nothing that the content policy blocks', async ({ page }) => {
  const blocked = blockedByPolicy(page);
  await page.goto('/products');
  await logInAsNewUser(page, { admin: true });
  for (const path of ['/my-products', '/admin-panel']) {
    await page.goto(path);
    await expect(page.getByRole('main').getByRole('heading').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
  }
  expect(blocked).toEqual([]);
});
