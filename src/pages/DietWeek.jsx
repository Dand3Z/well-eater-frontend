import {calculateCurrentMonday, calculateCurrentSunday, calculateDate} from "../util/date.js";
import {matchPath, Outlet, useLoaderData, useMatch, useNavigate, useNavigation} from "react-router-dom";

import DietNavMenu from "../components/diet/DietNavMenu.jsx";

/** The week comes only from the address; the loader makes sure that it is a Monday. */
function DietWeekPage() {
  const { currentMonday, days } = useLoaderData();
  const currentSunday = calculateCurrentSunday(currentMonday);
  const navigate = useNavigate();
  const navigation = useNavigation();
  const match = useMatch('diet/:date?');

  function handleCurrentWeekChange(motionDirection) {
    // The next click counts from the week that is still loading.
    const pending = matchPath('/diet/:date', navigation.location?.pathname ?? '');
    const monday = pending ? calculateCurrentMonday(pending.params.date) : currentMonday;
    navigate(`/diet/${calculateDate(monday, motionDirection === "previous" ? -7 : 7)}`);
  }

  return (
      <>
        {match && (
          <DietNavMenu currentMonday={currentMonday}
                       currentSunday={currentSunday}
                       onClick={handleCurrentWeekChange}/>
        )}
        <Outlet context={{ currentMonday, currentSunday, dietDays: days }}/>
      </>
  );
}

export default DietWeekPage;
