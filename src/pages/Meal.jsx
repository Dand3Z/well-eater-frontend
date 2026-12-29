import MealContent from "../components/diet/dietDay/meal/MealContent.jsx";

import {useLoaderData} from "react-router-dom";

function MealPage() {
    const loaderData = useLoaderData();

    const data = loaderData.responseData;
    return <MealContent key={data.mealId} responseData={data} mondayDate={loaderData.date} dietDayId={loaderData.dietDayId}/>
}

export default MealPage;
