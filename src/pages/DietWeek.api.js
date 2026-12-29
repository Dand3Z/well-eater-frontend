import {createDay, getDays} from "../api/diet.js";
import {checkAuthLoader} from "../util/auth.js";
import {calculateCurrentMonday, calculateCurrentSunday} from "../util/date.js";

export async function loadDiet({ params, request }) {
    const authResult = checkAuthLoader();
    if (authResult) {
        return authResult;
    }
    const currentMonday = calculateCurrentMonday(params.date || new Date());
    const days = await getDays(currentMonday, calculateCurrentSunday(currentMonday), request.signal);
    return { currentMonday, days };
}

export async function initDietDayAction({ request }) {
    const formData = await request.formData();
    return createDay(formData.get("date"));
}
