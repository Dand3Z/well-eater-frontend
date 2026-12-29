import {request} from "../util/http.js";

export function logIn(credentials) {
    return request("/api/auth/login", {method: "POST", body: credentials, auth: false});
}

export function signUp(credentials) {
    return request("/api/auth/signup", {method: "POST", body: credentials, auth: false});
}
