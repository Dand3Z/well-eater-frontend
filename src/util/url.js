const backendUrl = import.meta.env.VITE_WELL_EATER_BACKEND_URL;

if (!backendUrl) {
  throw new Error(
    "VITE_WELL_EATER_BACKEND_URL is not set. Check .env.development / .env.production or .env.local.",
  );
}

/** Backend origin without trailing slash (e.g. http://localhost:8080). */
export function getServerUrl() {
  return backendUrl.replace(/\/$/, "");
}
