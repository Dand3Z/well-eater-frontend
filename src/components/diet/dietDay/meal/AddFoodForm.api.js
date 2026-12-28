import {json} from "react-router-dom";
import {getAuthToken} from "../../../../util/auth.js";
import {getServerUrl} from "../../../../util/url.js";

export async function addFoodAction(mealId, foodId, amount) {
    const token = getAuthToken();
    const requestData = {
        mealId: mealId,
        foodId: foodId,
        amount: amount,
    };

    const response = await fetch(`${getServerUrl()}/api/user/meal/add-food`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
    });

    if (!response.ok) {
        throw json(
            {message: "Error during adding new food"},
            {status: 500}
        );
    } else {
        return await response.json();
    }
}

export async function searchFoodBySubstring(substring, page, size = 10) {
    const token = getAuthToken();
    const response = await fetch(`${getServerUrl()}/api/user/food/search/by-text?text=${substring}&page=${page}&size=${size}`, {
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
