
import {Outlet, useLoaderData, useMatch} from "react-router-dom";
import DietDayDetails from "../components/diet/dietDay/DietDayDetails.jsx";

function DietDayPage() {
    const loaderData = useLoaderData();
    const match = useMatch('diet/:date?/day/:dietDayId');
    const data = loaderData.responseData;
    return (
        <>
            {match && <DietDayDetails mondayDate={loaderData.date} data={data}/>}
            <Outlet />
        </>
    );

}

export default DietDayPage;
