import {calculateCurrentMonday, calculateCurrentSunday} from "../util/date.js";
import {json} from "react-router-dom";
import {checkAuthLoader, getAuthToken} from "../util/auth.js";
import {getServerUrl} from "../util/url.js";

export async function loadDiet({ params }) {
  const authResult = checkAuthLoader();
  if (authResult instanceof Response) {
    return authResult;
  }

  const date = params.date || new Date();
  const currentMonday = calculateCurrentMonday(date);
  const currentSunday = calculateCurrentSunday(currentMonday);
  const token = getAuthToken();

  const response = await fetch(`${getServerUrl()}/api/user/diet-day/get/by-date?startDate=${currentMonday}&endDate=${currentSunday}`, {
    method: 'GET',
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
      currentMonday,
      days: responseData
    };
  }
}
