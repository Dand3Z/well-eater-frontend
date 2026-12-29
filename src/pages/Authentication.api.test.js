import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../test/server.js';
import { action } from './Authentication.api.js';

const TAKEN = 'Ta nazwa użytkownika jest niedostępna. Spróbuj innej';

function submit(mode, response) {
  server.use(http.post(`http://localhost:8080/api/auth/${mode}`, () => response));
  // Plain text, because Node 22 does not accept URLSearchParams created by jsdom.
  const request = new Request(`http://localhost/auth?action=${mode}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'username=anna&password=test-password',
  });
  return action({ request });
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
});
