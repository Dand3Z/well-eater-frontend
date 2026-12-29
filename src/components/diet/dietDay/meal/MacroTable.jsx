import PropTypes from 'prop-types';
import {macrosType} from "../../../../util/propTypes.js";
import classes from './FoodForm.module.css';

/** Four values of a product in the forms of a meal. */
function MacroTable({ title, macros, highlighted = false }) {
    return (
        <section className={`${classes.stats} ${highlighted ? classes.highlighted : ''}`} aria-label={title}>
            <p className={classes.statsTitle}>{title}</p>
            <div className={classes.statsValues}>
                <p><span>Węglowodany</span> <span>{macros.carbs} g</span></p>
                <p><span>Tłuszcze</span> <span>{macros.fats} g</span></p>
                <p><span>Białka</span> <span>{macros.proteins} g</span></p>
                <p><span>Kcal</span> <span>{macros.kcal}</span></p>
            </div>
        </section>
    );
}

export default MacroTable;
MacroTable.propTypes = {
    title: PropTypes.string.isRequired,
    macros: macrosType.isRequired,
    highlighted: PropTypes.bool
};
