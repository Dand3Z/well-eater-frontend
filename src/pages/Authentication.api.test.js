import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { server } from '../test/server.js';
import { action } from './Authentication.api.js';

const TAKEN = 'Ta nazwa użytkownika jest niedostępna. Spróbuj innej';

function submit(mode, response) {
  server.use(http.post(`http://localhost:8080/api/auth/${mode}`, () => response));
  return action({ request: formRequest(mode) });
}

function formRequest(mode) {
  // Plain text, because Node 22 does not accept URLSearchParams created by jsdom.
  return new Request(`http://localhost/auth?action=${mode}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'username=anna&password=test-password',
  });
}

const problem = (status, code) => HttpResponse.json({ status, code, fieldErrors: [] }, { status });

describe('authentication errors', () => {
  it.each([
    ['taken name in backend 2.0', 'signup', problem(409, 'USERNAME_TAKEN'), TAKEN],
    ['taken name in backend 1.0', 'signup', new HttpResponse('Username is already in use', { status: 400 }), TAKEN],
    ['invalid data', 'signup', problem(400, 'VALIDATION_FAILED'), 'Nazwa użytkownika musi mieć od 5 do 50 znaków, a hasło co najmniej 8'],
    ['wrong credentials', 'login', problem(401, 'INVALID_CREDENTIALS'), 'Wpisane dane są nieprawidłowe. Popraw je i spróbuj ponownie'],
    ['blocked login', 'login', new HttpResponse(null, { status: 429, headers: { 'Retry-After': '841' } }), 'Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za 15 min'],
    ['blocked login without time', 'login', new HttpResponse(null, { status: 429 }), 'Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za kilka minut'],
  ])('explains %s', async (_, mode, response, message) => {
    expect(await submit(mode, response)).toEqual({ error: message });
  });

  it('passes unexpected failure to the error page', async () => {
    await expect(submit('signup', problem(500, 'INTERNAL_ERROR'))).rejects.toMatchObject({ status: 500 });
  });

  it('treats an unknown mode as login, the same as the form', async () => {
    server.use(http.post('http://localhost:8080/api/auth/login', () => problem(401, 'INVALID_CREDENTIALS')));
    expect(await action({ request: formRequest('other') })).toEqual({ error: 'Wpisane dane są nieprawidłowe. Popraw je i spróbuj ponownie' });
  });
});

describe('successful login', () => {
  const now = new Date('2026-12-28T10:00:00Z');

  it.each([
    ['time from the server', '2026-12-28T11:30:00Z', '2026-12-28T11:30:00.000Z'],
    ['12 hours for backend 1.0', undefined, '2026-12-28T22:00:00.000Z'],
    ['12 hours when the local clock is far ahead', '2026-12-27T10:00:00Z', '2026-12-28T22:00:00.000Z'],
  ])('ends the session after %s', async (_, expiresAt, expected) => {
    vi.useFakeTimers({ toFake: ['Date'], now });
    const response = await submit('login', HttpResponse.json({ token: 'test-token', roles: ['ROLE_USER'], expiresAt }));
    expect(response.headers.get('Location')).toBe('/diet/2026-12-28');
    expect(localStorage.getItem('expiration')).toBe(expected);
  });
});
