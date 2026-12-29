import PropTypes from 'prop-types';
import Dialog from "../../../general/Dialog.jsx";
import RequestError from "../../../general/RequestError.jsx";
import {mealFoodType} from "../../../../util/propTypes.js";
import classes from './FoodForm.module.css';
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";

function DeleteFoodForm({ food, onSubmit, onCancel }) {
    const [save, isSaving, error] = useSaving(onSubmit);
    const handleSubmit = (e) => {
        e.preventDefault();
        save(food.mealFoodId);
    }

    return (
        <Dialog title={`Usuń produkt: ${food.name}`} onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <RequestError error={error}/>
                <div className={classes.actions}>
                    <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Usuń</button>
                    <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} data-autofocus onClick={onCancel} disabled={isSaving}>Anuluj</button>
                </div>
            </Form>
        </Dialog>
    )
}

export default DeleteFoodForm;

DeleteFoodForm.propTypes = {
    food: mealFoodType.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
