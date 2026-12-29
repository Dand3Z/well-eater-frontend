import PropTypes from 'prop-types';
import {dietDayType} from "../../../util/propTypes.js";
import classes from './DietDayDetails.module.css';
import MealGeneral from "./MealGeneral.jsx";
import StatsHeader from "./StatsHeader.jsx";

const MEALS = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'SUPPER'];

function DietDayDetails({ mondayDate, data }) {
    return (
        <>
            <StatsHeader title="Statystyki dnia" stats={data.stats.stats}
                         backTo={`/diet/${mondayDate}`} backLabel="Wróć do tygodnia"/>
            <ul className={classes.meals}>
                {MEALS.map((type) => (
                    <li key={type}>
                        <MealGeneral data={data.meals.find((meal) => meal.mealType === type)}/>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default DietDayDetails;
DietDayDetails.propTypes = {
    mondayDate: PropTypes.string.isRequired,
    data: dietDayType.isRequired
};
