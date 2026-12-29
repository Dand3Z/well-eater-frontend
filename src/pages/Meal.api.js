import {getMeal} from "../api/diet.js";
import {checkAuthLoader} from "../util/auth.js";

export async function loader({ params, request }) {
    const authResult = checkAuthLoader();
    if (authResult) {
        return authResult;
    }
    const responseData = await getMeal(params.mealId, request.signal);
    responseData.foods.sort((a, b) => a.name.localeCompare(b.name));
    return {
        date: params.date,
        dietDayId: params.dietDayId,
        responseData
    };
}
