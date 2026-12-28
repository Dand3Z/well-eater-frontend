import {checkAuthLoader, getAuthToken} from "../util/auth.js";
import {json} from "react-router-dom";
import {getServerUrl} from "../util/url.js";

export async function loader() {
    const authResult = checkAuthLoader();
    if (authResult instanceof Response) {
        return authResult;
    }
    return await loadMyProducts();
}

export async function loadMyProducts(page = 0, size = 14) {
    const token = getAuthToken();
    const response = await fetch(`${getServerUrl()}/api/user/food/search/created-by-me?page=${page}&size=${size}`, {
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
        const data = await response.json();

        return data;
    }
}
