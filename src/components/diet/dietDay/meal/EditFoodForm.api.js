import {json} from "react-router-dom";
import {getAuthToken} from "../../../../util/auth.js";
import {getServerUrl} from "../../../../util/url.js";

export async function editFoodAction(mealFoodId, newAmount) {
    const token = getAuthToken();
    const requestData = {
        amount: newAmount,
    };

    const response = await fetch(`${getServerUrl()}/api/user/meal/edit-food/${mealFoodId}`, {
        method: 'PATCH',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
    });

    if (!response.ok) {
        throw json(
            {message: "Error getting diet"},
            {status: 500}
        );
    } else {
        return await response.json();
    }
}
