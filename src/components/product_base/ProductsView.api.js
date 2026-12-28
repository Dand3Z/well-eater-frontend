import {json} from "react-router-dom";
import {getServerUrl} from "../../util/url.js";

export async function searchFoodBySubstring(substring, page, size = 10) {
    const response = await fetch(`${getServerUrl()}/api/user/food/search/by-text?text=${substring}&page=${page}&size=${size}`, {
        method: 'GET',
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
