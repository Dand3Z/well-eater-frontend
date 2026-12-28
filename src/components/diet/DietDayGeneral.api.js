import {json} from "react-router-dom";
import {getAuthToken} from "../../util/auth.js";
import {getServerUrl} from "../../util/url.js";

export async function initDietDayAction({ request }) {
    const token = getAuthToken();
    const formData = await request.formData();
    const requestBody = {
        dietDate: formData.get("date"),
    };

    const response = await fetch(`${getServerUrl()}/api/user/diet-day/create`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        throw json(
            {message: "Error during initial new diet day"},
            {status: 500}
        );
    } else {
        const responseData = await response.json();
        return responseData;
    }
}
