import {getDay} from "../api/diet.js";
import {checkAuthLoader} from "../util/auth.js";

export async function loader({ params, request }) {
    const authResult = checkAuthLoader();
    if (authResult) {
        return authResult;
    }
    return {
        date: params.date,
        responseData: await getDay(params.dietDayId, request.signal)
    };
}
