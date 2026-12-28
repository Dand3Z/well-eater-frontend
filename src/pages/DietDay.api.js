import {checkAuthLoader, getAuthToken} from "../util/auth.js";
import {json} from "react-router-dom";
import {getServerUrl} from "../util/url.js";

export async function loader({ params }) {
    const authResult = checkAuthLoader();
    if (authResult instanceof Response) {
        return authResult;
    }


    const dayId = params.dietDayId;
    const token = getAuthToken();

    const response = await fetch(`${getServerUrl()}/api/user/diet-day/get/${dayId}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });

    if (!response.ok) {
        throw json(
            {message: "Error getting diet"},
            {status: 500}
        );
    } else {
        const responseData = await response.json();
        return {
            date: params.date,
            responseData
        };
    }
}


