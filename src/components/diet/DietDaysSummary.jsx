import PropTypes from 'prop-types';
import {dietDayType} from "../../util/propTypes.js";
import classes from './DietDaysSummary.module.css';
import Icon from "../general/ImportIcons.jsx";
import PieChart from "../general/PieChart.jsx";
import {calculateMean} from "../../util/food.js";

function DietDaysSummary({dietDays}) {
    const daysAmount = dietDays.length;
    if (daysAmount === 0) {
        return null;
    }
    const mean = {
        carbs: calculateMean(dietDays.map(day => day.stats.stats.carbs)),
        fats: calculateMean(dietDays.map(day => day.stats.stats.fats)),
        proteins: calculateMean(dietDays.map(day => day.stats.stats.proteins)),
        kcal: calculateMean(dietDays.map(day => day.stats.stats.kcal)),
    };

    const hasMacros = mean.carbs !== 0 || mean.fats !== 0 || mean.proteins !== 0;
    if (!hasMacros && mean.kcal === 0) {
        return null;
    }

    return (
        <section className={classes.summary}>
            <div className={classes.header}>
                <Icon className={'smallIcon'} type={'NAV'} value={'CHART_BAR_SQUARE'}/>
                <h2>Statystyki dla aktualnie wybranego tygodnia</h2>
            </div>
            <div className={classes.body}>
                {hasMacros && <PieChart pieData={[mean.carbs, mean.fats, mean.proteins]}/>}
                <div className={classes.details}>
                    <p>Liczba aktywnych dni w aktualnym tygodniu: {daysAmount}</p>
                    <h3>Średnie wartości na dzień:</h3>
                    <ul>
                        <li>Węglowodany: {mean.carbs} g</li>
                        <li>Tłuszcze: {mean.fats} g</li>
                        <li>Białka: {mean.proteins} g</li>
                        <li>Kcal: {mean.kcal}</li>
                    </ul>
                </div>
            </div>
        </section>
    );
}

export default DietDaysSummary;
DietDaysSummary.propTypes = {
    dietDays: PropTypes.arrayOf(dietDayType).isRequired
};
