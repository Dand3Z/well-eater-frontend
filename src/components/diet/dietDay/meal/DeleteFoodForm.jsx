import PropTypes from 'prop-types';
import {mealFoodType} from "../../../../util/propTypes.js";
import classes from './DeleteFoodForm.module.css';
import {Form} from "react-router-dom";

function DeleteFoodForm({ food, onSubmit, onCancel }) {

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(food.mealFoodId);
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Usuń produkt: {food.name}</h4>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"}>Usuń</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel}>Anuluj</button>
            </Form>
        </div>
    )
}

export default DeleteFoodForm;

DeleteFoodForm.propTypes = {
    food: mealFoodType.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
