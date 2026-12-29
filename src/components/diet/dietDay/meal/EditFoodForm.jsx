import PropTypes from 'prop-types';
import Dialog from "../../../general/Dialog.jsx";
import RequestError from "../../../general/RequestError.jsx";
import {mealFoodType} from "../../../../util/propTypes.js";
import classes from './FoodForm.module.css';
import MacroTable from "./MacroTable.jsx";
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";
import {useId, useState} from "react";
import {calculateMacros} from "../../../../util/food.js";
import {unitMapperForDescription} from "../../../../util/nameMappers.js";

function EditFoodForm({ food, onSubmit, onCancel }) {
    const [save, isSaving, error] = useSaving(onSubmit);
    const amountId = useId();
    const [amount, setAmount] = useState(food.amount);

    const handleSubmit = (e) => {
        e.preventDefault();
        save(food.mealFoodId, amount);
    }

    return (
        <Dialog title={`Edycja produktu: ${food.name}`} fullScreen onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <div className={classes.field}>
                    <label htmlFor={amountId}>Ilość w {unitMapperForDescription(food.unit)}</label>
                    <input id={amountId} type="number" inputMode="decimal" min="0.01" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} required/>
                </div>
                <MacroTable title="Wartości dla zadanej ilości" macros={calculateMacros(food.macros, amount)} highlighted/>
                <MacroTable title={`Wartości referencyjne dla 100 ${food.unit.toLowerCase()}`} macros={food.macros}/>
                <RequestError error={error}/>
                <div className={classes.actions}>
                    <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Zapisz</button>
                    <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
                </div>
            </Form>
        </Dialog>
    )
}

export default EditFoodForm;

EditFoodForm.propTypes = {
    food: mealFoodType.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
