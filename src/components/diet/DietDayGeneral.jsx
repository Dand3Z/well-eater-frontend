import PropTypes from 'prop-types';
import {dietDayType} from "../../util/propTypes.js";
import classes from './DietDayGeneral.module.css';
import {dayWeekMapper} from '../../util/nameMappers.js';
import {formatDate, parseDate} from '../../util/date.js';
import {Form, Link, useNavigation, useOutletContext, useSubmit} from "react-router-dom";

// date, dietDayId, dietDay[], stats: date, stats: carbs, fats, kcal, proteins
function DietDayGeneral({ day, data, date }) {
    const { currentMonday } = useOutletContext();
    const submit = useSubmit();
    const isBusy = useNavigation().state !== 'idle';
    return (
        <div className={`${classes.day} ${data === undefined ? classes.unused : classes.used}`}>
            <div className={classes.title}>
                <h2>{dayWeekMapper(day)}</h2>
                <p>{formatDate(parseDate(date))}</p>
            </div>
            {data !== undefined ? (
                <Link to={`day/${data.dietDayId}`} className={classes.macros}>
                    <p>Węglowodany: {data.stats.stats.carbs} g</p>
                    <p>Tłuszcze: {data.stats.stats.fats} g</p>
                    <p>Białka: {data.stats.stats.proteins} g</p>
                    <p>Kcal: {data.stats.stats.kcal}</p>
                </Link>) : (
                <Form className={classes.form} method={"post"} action={`/diet/${currentMonday}`} onSubmit={(e) => {
                    e.preventDefault();
                    submit(e.currentTarget, { replace: true });
                }}>
                    <input type="hidden" name={"date"} value={date} />
                    <button className={classes.btnInitMe} type="submit" disabled={isBusy}>
                        Kliknij by zainicjalizować :)
                    </button>
                </Form>
            )}
        </div>
    )
}

export default DietDayGeneral;

DietDayGeneral.propTypes = {
    day: PropTypes.string.isRequired,
    data: dietDayType,
    date: PropTypes.string.isRequired
};
