import {calculateCurrentSunday, calculateDate} from "../util/date.js";
import {useState} from "react";
import {Outlet, useLoaderData, useMatch, useNavigate} from "react-router-dom";

import DietNavMenu from "../components/diet/DietNavMenu.jsx";

function DietWeekPage() {
  const data = useLoaderData();
  const [currentMonday, setCurrentMonday] = useState(data.currentMonday);
  const navigate = useNavigate();
  const match = useMatch('diet/:date?');

  function handleCurrentWeekChange(motionDirection) {
    const newDate = calculateDate(currentMonday, motionDirection === "previous" ? -7 : 7);
    if (newDate !== currentMonday) {
      setCurrentMonday(newDate);
      navigate(`/diet/${newDate}`);
    }
  }

  return (
      <>
        {match && (
          <DietNavMenu currentMonday={currentMonday}
                       currentSunday={calculateCurrentSunday(currentMonday)}
                       onClick={handleCurrentWeekChange}/>
        )}
        <Outlet context={{ currentMonday, currentSunday: calculateCurrentSunday(currentMonday), dietDays: data.days }}/>
      </>
  );
}

export default DietWeekPage;
