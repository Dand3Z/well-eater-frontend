import PropTypes from 'prop-types';
import Dialog from "../../../general/Dialog.jsx";
import FormActions from "../../../general/FormActions.jsx";
import RequestError from "../../../general/RequestError.jsx";
import ProductResults from "../../../general/ProductResults.jsx";
import {useProductSearch} from "../../../../util/useProductSearch.js";
import classes from './FoodForm.module.css';
import MacroTable from "./MacroTable.jsx";
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";
import {useId, useState} from "react";
import {unitMapperForDescription} from "../../../../util/nameMappers.js";
import {calculateMacros} from "../../../../util/food.js";

function AddFoodForm({ mealId, onSubmit, onCancel }) {
    const [save, isSaving, error] = useSaving(onSubmit);
    const amountId = useId();
    const [amount, setAmount] = useState('');
    const search = useProductSearch(6);
    const [selectedFood, setSelectedFood] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        save(mealId, selectedFood.id, amount);
    }

    const handleSelectFood = (food) => {
        setSelectedFood(food);
        search.clear();
    };

    return (
        <Dialog title="Dodaj produkt" fullScreen onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <input
                    type="text"
                    maxLength={60}
                    value={search.text}
                    onChange={(e) => search.changeText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                    placeholder="Wyszukaj produkt"
                    aria-label="Wyszukaj produkt"
                />
                <ProductResults search={search} onSelect={handleSelectFood}
                                notFoundText="Produkt nie został znaleziony. Może chciałbyś go sam dodać? Możesz to zrobić z poziomu sekcji Moje Produkty"/>
                {selectedFood && (
                    <>
                        <p className={classes.selectedFood}>Wybrano: {selectedFood.name}</p>
                        <div className={classes.field}>
                            <label htmlFor={amountId}>Ilość w {unitMapperForDescription(selectedFood.unit)}</label>
                            <input
                                key={selectedFood.id}
                                id={amountId}
                                autoFocus
                                type="number"
                                inputMode="decimal"
                                min="0.01"
                                step="any"
                                required
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>
                        <MacroTable title="Wartości dla zadanej ilości" macros={calculateMacros(selectedFood.macros, amount)} highlighted/>
                        <MacroTable title={`Wartości referencyjne dla 100 ${selectedFood.unit.toLowerCase()}`} macros={selectedFood.macros}/>
                    </>
                )}
                <RequestError error={error} messages={{RESOURCE_CONFLICT: 'Ten produkt jest już w tym posiłku. Zmień jego ilość, zamiast dodawać go ponownie.'}}/>
                <FormActions submitLabel="Zapisz" onCancel={onCancel} isSaving={isSaving} disabled={!selectedFood}/>
            </Form>
        </Dialog>
    )
}

export default AddFoodForm;

AddFoodForm.propTypes = {
    mealId: PropTypes.number.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
