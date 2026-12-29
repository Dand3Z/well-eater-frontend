/** Backend origin without trailing slash (e.g. http://localhost:8080); checked by config/backendUrl.js. */
export function getServerUrl() {
  return import.meta.env.VITE_WELL_EATER_BACKEND_URL.replace(/\/$/, "");
}
