import {redirect} from "react-router-dom";
import {createDay, getDays} from "../api/diet.js";
import {checkAuthLoader} from "../util/auth.js";
import {calculateCurrentMonday, calculateCurrentSunday} from "../util/date.js";

export async function loadDiet({ params, request }) {
    const authResult = checkAuthLoader();
    if (authResult) {
        return authResult;
    }
    const currentMonday = calculateCurrentMonday(params.date);
    if (params.date !== currentMonday) {
        // One address for each week; the day and meal, if any, stay in it.
        const rest = params.dietDayId ? new URL(request.url).pathname.replace(/^.*?(?=\/day\/)/, '') : '';
        return redirect(`/diet/${currentMonday}${rest}`);
    }
    const days = await getDays(currentMonday, calculateCurrentSunday(currentMonday), request.signal);
    return { currentMonday, days };
}

export async function initDietDayAction({ request }) {
    const formData = await request.formData();
    try {
        return await createDay(formData.get("date"));
    } catch (error) {
        if (error.code === "RESOURCE_CONFLICT") {
            // Created meanwhile in another tab; the refreshed week will show it.
            return null;
        }
        throw error;
    }
}
