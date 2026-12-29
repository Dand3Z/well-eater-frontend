// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assertBackendUrl, checkBackendUrl, VARIABLE } from './backendUrl.js';

describe('assertBackendUrl', () => {
  const local = { local: true, mode: 'development' };
  const production = { local: false, mode: 'production' };

  it.each(['http://localhost:8080', 'http://localhost:8080/', 'http://127.0.0.1:8080', 'http://[::1]:8080',
    'http://192.168.1.20:8080', 'http://10.0.0.5:8080', 'http://172.16.0.1:8080', 'http://macbook.local:8080',
  ])('allows %s for local work', url => {
    expect(() => assertBackendUrl(url, local)).not.toThrow();
  });

  it.each(['https://api.example.com', 'http://localhost.example.com', 'http://172.32.0.1', 'https://192.168.1.20.example.com'])(
    'rejects remote %s for local work', url => {
      expect(() => assertBackendUrl(url, local)).toThrow('not a local address');
    });

  it.each(['http://localhost:8080', 'https://localhost', 'http://api.example.com', 'https://192.168.1.20'])(
    'rejects %s in production', url => {
      expect(() => assertBackendUrl(url, production)).toThrow('public https address');
    });

  it.each([undefined, ''])('rejects missing address (%s)', url => {
    expect(() => assertBackendUrl(url, production)).toThrow(`${VARIABLE} is not set for mode "production"`);
  });

  it.each(['example.com', 'https://example.com/api', 'https://example.com?x=1', 'ftp://example.com', 'https://user:pass@example.com'])(
    'rejects malformed %s', url => {
      expect(() => assertBackendUrl(url, production)).toThrow(VARIABLE);
    });
});

describe('checkBackendUrl', () => {
  let envDir;
  const run = context => () => checkBackendUrl().config({ envDir }, context);

  beforeEach(() => {
    envDir = mkdtempSync(join(tmpdir(), 'well-eater-env-'));
    writeFileSync(join(envDir, '.env.production'), `${VARIABLE}=https://api.example.com`);
    vi.stubEnv('VITEST', '');
    vi.stubEnv(VARIABLE, undefined);
  });
  afterEach(() => rmSync(envDir, { recursive: true }));

  it('allows production build and preview but not dev server in production mode', () => {
    expect(run({ command: 'build', mode: 'production' })).not.toThrow();
    expect(run({ command: 'serve', mode: 'production', isPreview: true })).not.toThrow();
    expect(run({ command: 'serve', mode: 'production' })).toThrow('not a local address');
  });

  it('does not fall back to production address in other modes', () => {
    expect(run({ command: 'build', mode: 'staging' })).toThrow('not set for mode "staging"');
  });

  it('checks address taken from environment variable', () => {
    vi.stubEnv(VARIABLE, 'https://staging.example.com');
    expect(run({ command: 'build', mode: 'staging' })).not.toThrow();
    expect(run({ command: 'serve', mode: 'development' })).toThrow('not a local address');
  });
});
