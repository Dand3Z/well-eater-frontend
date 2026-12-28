import {checkAuthLoader, checkRole, getAuthToken} from "../util/auth.js";
import {json, redirect} from "react-router-dom";
import {getServerUrl} from "../util/url.js";

export async function loader() {
    const authResult = checkAuthLoader();
    if (authResult instanceof Response) {
        return authResult;
    }

    if (!checkRole('ROLE_ADMIN')) {
        return redirect('/');
    }
    return await loadToDeleteProducts();
}

export async function loadToDeleteProducts(page = 0, size = 9) {
    const token = getAuthToken();
    const response = await fetch(`${getServerUrl()}/api/admin/food/get-all-to-delete?page=${page}&size=${size}`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });

    if (!response.ok) {
        throw json(
            {message: "Error during searching foods"},
            {status: 500}
        );
    } else {
        return await response.json();
    }
}
