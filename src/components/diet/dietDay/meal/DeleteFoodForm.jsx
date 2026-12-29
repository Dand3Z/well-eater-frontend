import PropTypes from 'prop-types';
import RequestError from "../../../general/RequestError.jsx";
import {mealFoodType} from "../../../../util/propTypes.js";
import classes from './DeleteFoodForm.module.css';
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";

function DeleteFoodForm({ food, onSubmit, onCancel }) {
    const [save, isSaving, error] = useSaving(onSubmit);
    const handleSubmit = (e) => {
        e.preventDefault();
        save(food.mealFoodId);
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Usuń produkt: {food.name}</h4>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <RequestError error={error}/>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Usuń</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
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
