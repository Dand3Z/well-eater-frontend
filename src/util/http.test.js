import { http, HttpResponse, delay } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { server } from '../test/server.js';
import { ApiError, request } from './http.js';

const BACKEND = 'http://localhost:8080';
let received;

function respond(method, path, response) {
  server.use(http[method](BACKEND + path, async ({ request: incoming }) => {
    received = { url: new URL(incoming.url), headers: incoming.headers, body: await incoming.text() };
    return typeof response === 'function' ? response() : response;
  }));
}

function logIn(expiresIn = 60_000) {
  localStorage.setItem('token', 'test-token');
  localStorage.setItem('expiration', new Date(Date.now() + expiresIn).toISOString());
}

beforeEach(() => { received = undefined; });

describe('request', () => {
  it('sends token and query with special characters', async () => {
    logIn();
    respond('get', '/api/x', HttpResponse.json({ id: 1 }));

    expect(await request('/api/x', { query: { text: 'żur & 50% #1+', page: 0, unused: undefined } })).toEqual({ id: 1 });
    expect(received.headers.get('Authorization')).toBe('Bearer test-token');
    expect(Object.fromEntries(received.url.searchParams)).toEqual({ text: 'żur & 50% #1+', page: '0' });
    expect(received.headers.get('Content-Type')).toBeNull();
  });

  it('sends JSON body', async () => {
    respond('post', '/api/x', HttpResponse.json({}, { status: 201 }));
    await request('/api/x', { method: 'POST', body: { name: 'Żurek' } });
    expect(JSON.parse(received.body)).toEqual({ name: 'Żurek' });
    expect(received.headers.get('Content-Type')).toBe('application/json');
  });

  it.each([['guest', () => {}, {}], ['public request', logIn, { auth: false }]])('sends no token for %s', async (_, prepare, options) => {
    prepare();
    respond('get', '/api/x', HttpResponse.json({}));
    await request('/api/x', options);
    expect(received.headers.get('Authorization')).toBeNull();
  });

  it.each([200, 204])('accepts empty response %i', async (status) => {
    respond('delete', '/api/x', new HttpResponse(null, { status }));
    expect(await request('/api/x', { method: 'DELETE' })).toBeNull();
  });

  it('describes problem from backend', async () => {
    const fieldErrors = [{ field: 'amount', code: 'POSITIVE_REQUIRED', message: 'Ilość musi być większa od zera.' }];
    respond('post', '/api/x', HttpResponse.json({ status: 400, code: 'VALIDATION_FAILED', requestId: 'r-1', fieldErrors }, { status: 400 }));
    const error = await request('/api/x', { method: 'POST', body: {} }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 400, code: 'VALIDATION_FAILED', requestId: 'r-1', fieldErrors });
  });

  it.each([
    [401, 'INVALID_TOKEN', 'Zaloguj się ponownie.'],
    [409, 'PRODUCT_UNAVAILABLE', 'Ten produkt jest już niedostępny. Wybierz inny.'],
    [404, 'NEW_CODE', 'Nie znaleziono tych danych.'],
    [418, 'NEW_CODE', 'Coś poszło nie tak. Spróbuj ponownie za chwilę.'],
  ])('explains %i %s in Polish', async (status, code, message) => {
    respond('get', '/api/x', HttpResponse.json({ status, code }, { status }));
    await expect(request('/api/x')).rejects.toMatchObject({ message, fieldErrors: [] });
  });

  it('handles error page of a proxy and waiting time', async () => {
    respond('get', '/api/x', new HttpResponse('<html>Bad gateway</html>', { status: 502, headers: { 'Retry-After': '30' } }));
    await expect(request('/api/x')).rejects.toMatchObject({ status: 502, code: undefined, retryAfter: 30 });
  });

  it('distinguishes missing connection from cancellation', async () => {
    respond('get', '/api/x', () => HttpResponse.error());
    await expect(request('/api/x')).rejects.toMatchObject({ name: 'ApiError', status: 0, code: 'NETWORK_ERROR' });

    respond('get', '/api/x', async () => { await delay(1000); return HttpResponse.json({}); });
    const controller = new AbortController();
    const cancelled = request('/api/x', { signal: controller.signal });
    controller.abort();
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('rejects unreadable successful response', async () => {
    respond('get', '/api/x', new HttpResponse('<html>', { status: 200 }));
    await expect(request('/api/x')).rejects.toMatchObject({ name: 'ApiError', code: 'INVALID_RESPONSE' });
  });
});
