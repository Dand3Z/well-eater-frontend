import {getAuthToken} from "../../../../util/auth.js";
import {json} from "react-router-dom";
import {getServerUrl} from "../../../../util/url.js";

export async function deleteFoodAction(mealFoodId) {
    const token = getAuthToken();

    const response = await fetch(`${getServerUrl()}/api/user/meal/delete-food/${mealFoodId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });

    if (!response.ok) {
        throw json(
            {message: "Error while deleting food from meal"},
        )
    } else {
        return await response.json();
    }
}

