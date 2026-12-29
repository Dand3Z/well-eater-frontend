import PropTypes from 'prop-types';
import {Link} from "react-router-dom";
import {macrosType} from "../../../util/propTypes.js";
import classes from './StatsHeader.module.css';
import Icon from "../../general/ImportIcons.jsx";

/** The way back and the sum of a day or a meal. */
function StatsHeader({ title, stats, backTo, backLabel }) {
    return (
        <div className={classes.header}>
            <Link to={backTo} aria-label={backLabel} className={classes.back}>
                <Icon className={'smallIcon'} type={'NAV'} value={'BACKWARD'}/>
            </Link>
            <section className={classes.stats} aria-label={title}>
                <p className={classes.title}><Icon className={'smallIcon'} type={'NAV'} value={'CHART_BAR'}/> {title}:</p>
                <p>Węglowodany: {stats.carbs} g</p>
                <p>Tłuszcze: {stats.fats} g</p>
                <p>Białka: {stats.proteins} g</p>
                <p>&rarr; {stats.kcal} kcal</p>
            </section>
        </div>
    );
}

export default StatsHeader;
StatsHeader.propTypes = {
    title: PropTypes.string.isRequired,
    stats: macrosType.isRequired,
    backTo: PropTypes.string.isRequired,
    backLabel: PropTypes.string.isRequired
};
