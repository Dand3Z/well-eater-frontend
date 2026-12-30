import {getAuthToken, rejectSession} from "./auth.js";
import {getServerUrl} from "./url.js";

const MESSAGES = {
    NETWORK_ERROR: "Nie udało się połączyć z serwerem. Sprawdź połączenie i spróbuj ponownie.",
    VALIDATION_FAILED: "Popraw wprowadzone dane.",
    AUTHENTICATION_REQUIRED: "Zaloguj się, aby kontynuować.",
    INVALID_TOKEN: "Zaloguj się ponownie.",
    ACCESS_DENIED: "Nie masz uprawnień do tej operacji.",
    RESOURCE_CONFLICT: "Taki element już istnieje.",
    CONCURRENT_CHANGE: "Te dane właśnie się zmieniły. Odśwież stronę i spróbuj ponownie.",
    PRODUCT_UNAVAILABLE: "Ten produkt jest już niedostępny. Wybierz inny.",
    TOO_MANY_ATTEMPTS: "Zbyt wiele nieudanych prób. Spróbuj ponownie za kilka minut.",
    401: "Zaloguj się ponownie.",
    403: "Nie masz uprawnień do tej operacji.",
    404: "Nie znaleziono tych danych.",
};
const DEFAULT_MESSAGE = "Coś poszło nie tak. Spróbuj ponownie za chwilę.";

/** Failed request. `status` is 0 when there was no response; `message` can be shown to the user. */
export class ApiError extends Error {
    constructor({status = 0, code, fieldErrors = [], requestId, retryAfter, cause}) {
        super(MESSAGES[code] ?? MESSAGES[status] ?? DEFAULT_MESSAGE, {cause});
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.fieldErrors = fieldErrors;
        this.requestId = requestId;
        this.retryAfter = retryAfter;
    }
}

/**
 * The only place that calls the backend. Returns parsed JSON, or null for an empty response.
 * Throws ApiError, or AbortError after `signal` cancels the request.
 */
export async function request(path, {method = "GET", query = {}, body, auth = true, signal} = {}) {
    const url = new URL(getServerUrl() + path);
    Object.entries(query).forEach(([name, value]) => value !== undefined && url.searchParams.set(name, value));

    const headers = {};
    const token = auth ? getAuthToken() : null;
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let response;
    let text;
    try {
        response = await fetch(url, {method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal});
        text = await response.text();
    } catch (cause) {
        if (signal?.aborted) throw cause;
        throw new ApiError({code: "NETWORK_ERROR", cause});
    }

    if (response.status === 401 && token) rejectSession(token);
    if (!response.ok) {
        // A proxy may answer with HTML instead of the problem described in ADR 0001.
        const problem = parse(text) ?? {};
        throw new ApiError({
            status: response.status,
            code: problem.code,
            fieldErrors: problem.fieldErrors,
            requestId: problem.requestId ?? response.headers.get("X-Request-ID") ?? undefined,
            retryAfter: Number(response.headers.get("Retry-After")) || undefined,
        });
    }
    if (!text) return null;
    const data = parse(text);
    if (data === undefined) throw new ApiError({status: response.status, code: "INVALID_RESPONSE"});
    return data;
}

function parse(text) {
    try {
        return JSON.parse(text);
    } catch {
        return undefined;
    }
}
