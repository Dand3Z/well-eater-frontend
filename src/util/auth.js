import {redirect} from "react-router-dom";

const FALLBACK_SESSION_TIME = 12 * 60 * 60 * 1000;
/** Fired in this tab when the server rejects the token before its time. */
export const SESSION_REJECTED = 'session-rejected';

export function saveSession({ token, roles, expiresAt }) {
    // Backend 1.0 does not send the time; a time in the past means that the local clock is wrong.
    const end = Date.parse(expiresAt);
    const expiration = end > Date.now() ? end : Date.now() + FALLBACK_SESSION_TIME;
    localStorage.setItem('roles', JSON.stringify(roles));
    localStorage.setItem('expiration', new Date(expiration).toISOString());
    // The last one, because other tabs react to the change of the token.
    localStorage.setItem('token', token);
}

export function clearSession() {
    localStorage.removeItem('roles');
    localStorage.removeItem('expiration');
    localStorage.removeItem('token');
}

/** Milliseconds to the end of the current session; 0 without an active one. */
export function getSessionTimeLeft() {
    if (!localStorage.getItem('token')) {
        return 0;
    }
    const left = Date.parse(localStorage.getItem('expiration')) - Date.now();
    return left > 0 ? left : 0;
}

/** Token of the active session; an expired session counts as no session. */
export function getAuthToken() {
    return getSessionTimeLeft() > 0 ? localStorage.getItem('token') : null;
}

/** Ends the session only if it still uses the rejected token, not a newer one. */
export function rejectSession(token) {
    if (localStorage.getItem('token') === token) {
        localStorage.setItem('expiration', new Date(0).toISOString());
        window.dispatchEvent(new Event(SESSION_REJECTED));
    }
}

export function tokenLoader() {
    return getAuthToken();
}

export function getLoginAddress() {
    const expired = localStorage.getItem('token') && !getAuthToken();
    return expired ? '/auth?session=expired' : '/auth';
}

export function checkAuthLoader() {
    return getAuthToken() ? null : redirect(getLoginAddress());
}

/** Only decides what to show; the backend checks permissions. */
export function checkRole(role) {
    if (!getAuthToken()) {
        return false;
    }
    try {
        return JSON.parse(localStorage.getItem('roles'))?.includes(role) ?? false;
    } catch {
        return false;
    }
}

/** The form and its action must agree on the mode; everything except signup is login. */
export function isSignupMode(searchParams) {
    return searchParams.get('action') === 'signup';
}
