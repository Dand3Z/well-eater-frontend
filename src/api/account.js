import {request} from "../util/http.js";

/** Returns a new session, because the change ends all the previous ones. */
export function changePassword(currentPassword, newPassword) {
    return request("/api/user/account/change-password", {method: "POST", body: {currentPassword, newPassword}});
}

export function deleteAccount(currentPassword) {
    return request("/api/user/account/delete", {method: "POST", body: {currentPassword}});
}
