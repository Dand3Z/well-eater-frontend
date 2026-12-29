import {mealType} from "../../../util/propTypes.js";
import classes from './MealGeneral.module.css';
import {mealTypeMapper} from "../../../util/nameMappers.js";
import {Link} from "react-router-dom";
import Icon from "../../general/ImportIcons.jsx";

const MACROS = [['carbs', 'Węglowodany', ' g'], ['fats', 'Tłuszcze', ' g'], ['proteins', 'Białka', ' g'], ['kcal', 'Kcal', '']];

function MealGeneral({ data }) {
    return (
        <div className={classes.meal}>
            <div className={classes.dishType}>
                <Icon className={'mediumIcon'} type={'MEAL'} value={data.mealType} />
                <h2>{mealTypeMapper(data.mealType)}</h2>
            </div>
            <Link to={`meal/${data.mealId}`} className={classes.macros}>
                {MACROS.map(([macro, label, unit]) => (
                    <div className={classes.macro} key={macro}>
                        <Icon className={'mediumIcon'} type={'MACRO'} value={macro}/>
                        <p>{label}:</p>
                        <p>{data.stats[macro]}{unit}</p>
                    </div>
                ))}
            </Link>
        </div>
    )
}

export default MealGeneral;
MealGeneral.propTypes = {
    data: mealType.isRequired
};
