import { loadEnv } from 'vite';

export const VARIABLE = 'VITE_WELL_EATER_BACKEND_URL';

// This computer, private network addresses (testing on a phone) and *.local names.
const LOCAL_HOST = /^(localhost|.+\.localhost|.+\.local|127(\.\d+){3}|10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2}|\[::1\])$/;

/**
 * Checks the backend address before the application is started or built.
 * Local work must use a local backend; staging and production must use a public https address.
 */
export function assertBackendUrl(value, { local, mode }) {
  if (!value) {
    throw new Error(`${VARIABLE} is not set for mode "${mode}". Set it in .env.${mode} or as an environment variable.`);
  }
  if (!URL.canParse(value)) {
    throw new Error(`${VARIABLE}="${value}" is not a valid address. Expected e.g. https://example.com.`);
  }
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || value.replace(/\/$/, '').toLowerCase() !== url.origin) {
    throw new Error(`${VARIABLE}="${value}" must contain only the scheme, host and port, without /api.`);
  }
  const isLocalHost = LOCAL_HOST.test(url.hostname);
  if (local && !isLocalHost) {
    throw new Error(`${VARIABLE}="${value}" is not a local address. Local work must not use a remote backend.`);
  }
  if (!local && (isLocalHost || url.protocol !== 'https:')) {
    throw new Error(`${VARIABLE}="${value}" cannot be used in mode "${mode}". Expected a public https address; for a local build use "npm run build:local".`);
  }
}

/** Vite plugin: stops the dev server and builds when the backend address is missing or unsuitable. */
export function checkBackendUrl() {
  return {
    name: 'check-backend-url',
    config(config, { command, mode, isPreview }) {
      if (isPreview || process.env.VITEST) {
        return;
      }
      const env = loadEnv(mode, config.envDir ?? config.root ?? process.cwd());
      assertBackendUrl(env[VARIABLE], { local: command === 'serve' || mode === 'development', mode });
    },
  };
}
