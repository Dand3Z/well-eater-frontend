import PropTypes from 'prop-types';
import Dialog from "../../../general/Dialog.jsx";
import RequestError from "../../../general/RequestError.jsx";
import {useProductSearch} from "../../../../util/useProductSearch.js";
import classes from './AddFoodForm.module.css';
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";
import {useId, useState} from "react";
import {unitMapperForDescription} from "../../../../util/nameMappers.js";
import {calculateMacro} from "../../../../util/food.js";

function AddFoodForm({ mealId, onSubmit, onCancel }) {
    const [save, isSaving, error] = useSaving(onSubmit);
    const amountId = useId();
    const [amount, setAmount] = useState(0);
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
        <Dialog title="Dodaj produkt" onClose={onCancel} locked={isSaving}>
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
                {search.notFound && (
                    <h6>Produkt nie został znaleziony. Może chciałbyś go sam dodać? Możesz to zrobić z poziomu sekcji Moje Produkty</h6>
                )}
                {search.error && <h6 role="alert">{search.error}</h6>}
                {search.products.length > 0 && (
                    <>
                        <ul className={classes.searchResults}>
                            {search.products.map((food) => (
                                <li key={food.id}>
                                    <button type="button" onClick={() => handleSelectFood(food)}>{food.name}</button>
                                </li>
                            ))}
                        </ul>
                        <div className={classes.pageBtns}>
                            {!search.isFirstPage && (<button className={`${classes.pageBtn} ${classes.prevPageBtn}`} type={"button"}
                                                      onClick={() => search.changePage(-1)}>&larr;</button>)}
                            {!search.isLastPage && (<button className={`${classes.pageBtn} ${classes.nextPageBtn}`} type={"button"}
                                                     onClick={() => search.changePage(1)}>&rarr;</button>)}
                        </div>
                    </>
                )}
                {selectedFood && (
                    <>
                        <div className={classes.selectedFood}>
                            <p>Wybrano: {selectedFood.name}</p>
                        </div>
                        <label htmlFor={amountId}>Ilość w {unitMapperForDescription(selectedFood.unit)}</label>
                        <input
                            key={selectedFood.id}
                            id={amountId}
                            autoFocus
                            type="number"
                            min="0.01"
                            step="any"
                            required
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder={`Ilość w ${unitMapperForDescription(selectedFood.unit)}`}
                        />
                        <div className={`${classes.stats} ${classes.dynamicStats}`}>
                            <p className={classes.formLabel}>Wartości dla zadanej ilości</p>
                            <div className={classes.statsValues}>
                                <div>
                                    <p>Węglowodany</p>
                                    <p>{calculateMacro(selectedFood.macros.carbs, amount)}</p>
                                </div>
                                <div>
                                    <p>Tłuszcze</p>
                                    <p>{calculateMacro(selectedFood.macros.fats, amount)}</p>
                                </div>
                                <div>
                                    <p>Białka</p>
                                    <p>{calculateMacro(selectedFood.macros.proteins, amount)}</p>
                                </div>
                                <div>
                                    <p>Kcal</p>
                                    <p>{calculateMacro(selectedFood.macros.kcal, amount)}</p>
                                </div>
                            </div>
                        </div>
                        <div className={`${classes.stats} ${classes.staticStats}`}>
                            <p className={classes.formLabel}>Wartości referencyjne dla 100 {selectedFood.unit.toLowerCase()}</p>
                            <div className={classes.statsValues}>
                                <div>
                                    <p>Węglowodany</p>
                                    <p>{selectedFood.macros.carbs}</p>
                                </div>
                                <div>
                                    <p>Tłuszcze</p>
                                    <p>{selectedFood.macros.fats}</p>
                                </div>
                                <div>
                                    <p>Białka</p>
                                    <p>{selectedFood.macros.proteins}</p>
                                </div>
                                <div>
                                    <p>Kcal</p>
                                    <p>{selectedFood.macros.kcal}</p>
                                </div>
                            </div>
                        </div>
                    </>
                )}
                <RequestError error={error} messages={{RESOURCE_CONFLICT: 'Ten produkt jest już w tym posiłku. Zmień jego ilość, zamiast dodawać go ponownie.'}}/>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving || !selectedFood}>Zapisz</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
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
