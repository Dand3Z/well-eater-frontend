import PropTypes from 'prop-types';
import classes from "./DatePicker.module.css";
import {formatDate, parseDate} from '../../util/date.js';

function DatePicker({ currentMonday, currentSunday, onClick }) {

    const updateWeekDisplay = () => {
        return `${formatDate(parseDate(currentMonday))} - ${formatDate(parseDate(currentSunday))}`;
    };

    return (
        <div className={classes.datePicker}>
            <button type="button" className={classes.arrow} aria-label="Poprzedni tydzień" onClick={() => onClick('previous')}>&larr;</button>
            <span className={classes.weekDisplay}>{updateWeekDisplay()}</span>
            <button type="button" className={classes.arrow} aria-label="Następny tydzień" onClick={() => onClick('next')}>&rarr;</button>
        </div>
    );
}

export default DatePicker;

DatePicker.propTypes = {
    currentMonday: PropTypes.string.isRequired,
    currentSunday: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired
};
