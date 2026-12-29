import PropTypes from 'prop-types';
import Dialog from "../../../general/Dialog.jsx";
import RequestError from "../../../general/RequestError.jsx";
import {mealFoodType} from "../../../../util/propTypes.js";
import classes from './EditFoodForm.module.css';
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";
import {useId, useState} from "react";
import {calculateMacro} from "../../../../util/food.js";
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
        <Dialog title={`Edycja produktu: ${food.name}`} onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <div className={classes.formGroup}>
                    <label htmlFor={amountId}>Ilość w {unitMapperForDescription(food.unit)}</label>
                    <input id={amountId} type="number" min="0.01" step="any" value={amount} onChange={(e) => setAmount(e.target.value)} required/>
                </div>
                <div className={`${classes.stats} ${classes.dynamicStats}`}>
                    <p className={classes.formLabel}>Wartości dla zadanej ilości</p>
                    <div className={classes.statsValues}>
                        <div>
                            <p>Węglowodany</p>
                            <p>{calculateMacro(food.macros.carbs, amount)} g</p>
                        </div>
                        <div>
                            <p>Tłuszcze</p>
                            <p>{calculateMacro(food.macros.fats, amount)} g</p>
                        </div>
                        <div>
                            <p>Białka</p>
                            <p>{calculateMacro(food.macros.proteins, amount)} g</p>
                        </div>
                        <div>
                            <p>Kcal</p>
                            <p>{calculateMacro(food.macros.kcal, amount)}</p>
                        </div>
                    </div>
                </div>
                <div className={`${classes.stats} ${classes.staticStats}`}>
                    <p className={classes.formLabel}>Wartości referencyjne dla 100 {food.unit.toLowerCase()}</p>
                    <div className={classes.statsValues}>
                        <div>
                            <p>Węglowodany</p>
                            <p>{food.macros.carbs} g</p>
                        </div>
                        <div>
                            <p>Tłuszcze</p>
                            <p>{food.macros.fats} g</p>
                        </div>
                        <div>
                            <p>Białka</p>
                            <p>{food.macros.proteins} g</p>
                        </div>
                        <div>
                            <p>Kcal</p>
                            <p>{food.macros.kcal}</p>
                        </div>
                    </div>
                </div>
                <RequestError error={error}/>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Zapisz</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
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
