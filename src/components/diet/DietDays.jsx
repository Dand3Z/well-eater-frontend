import classes from './DietDays.module.css';
import DietDayGeneral from "./DietDayGeneral.jsx";
import {useOutletContext} from "react-router-dom";
import {calculateDate} from "../../util/date.js";
import DietDaysSummary from "./DietDaysSummary.jsx";

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function DietDays() {
    const { currentMonday, dietDays } = useOutletContext();
    return (
        <>
            <ul className={classes.days}>
                {DAYS.map((day, move) => {
                    const date = calculateDate(currentMonday, move);
                    return (
                        <li key={day}>
                            <DietDayGeneral day={day} date={date} data={dietDays.find((d) => d.date === date)}/>
                        </li>
                    );
                })}
            </ul>
            <DietDaysSummary dietDays={dietDays}/>
        </>
    )
}

export default DietDays;
