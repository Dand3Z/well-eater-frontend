export const BACKEND_PORT = 18090;
export const FRONTEND_PORT = 14190;
export const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
export const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;

/** Disposable container owned by the E2E run; it has no volume and is unrelated to Compose. */
export const DATABASE = {
  container: 'well-eater-e2e-db',
  name: 'well_eater_e2e',
  user: 'e2e',
  password: 'e2e',
};

/** Disposable web server with the configuration from deploy/nginx. */
export const NGINX = { container: 'well-eater-e2e-nginx' };
