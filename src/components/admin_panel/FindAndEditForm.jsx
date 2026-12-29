import PropTypes from 'prop-types';
import classes from './FindAndEditForm.module.css';
import {useRef, useState} from "react";
import {useProductSearch} from "../../util/useProductSearch.js";
import {Form} from "react-router-dom";
import ProductForm from "../my_products/ProductForm.jsx";
import ActionModal from "./ActionModal.jsx";

function FindAndEditForm({ onSaved }) {
    const search = useProductSearch(4);
    const searchInput = useRef(null);
    const [selectedFood, setSelectedFood] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);
    const [showDeleteForm, setShowDeleteForm] = useState(false);
    const [confirmation, setConfirmation] = useState(null);
    const [currentAction, setCurrentAction] = useState('EDIT');

    const handleSelectFood = (food) => {
        // The chosen result disappears, so the dialog gives the focus back to the search.
        searchInput.current.focus();
        setSelectedFood(food);
        setConfirmation(null);
        search.clear();
        actions[currentAction](true);
    };

    const handleSaved = () => {
        setConfirmation(showDeleteForm ? `Usunięto produkt: ${selectedFood.name}` : `Zapisano zmiany produktu: ${selectedFood.name}`);
        setShowEditForm(false);
        setShowDeleteForm(false);
        onSaved();
    };

    const actions = {
        'EDIT': setShowEditForm,
        'DELETE': setShowDeleteForm
    };

    return (
        <div>
            <div>
                <div className={classes.formLabel}>
                    <h3 className={classes.heading}>{`Znajdź i ${currentAction === 'EDIT' ? 'edytuj' : 'usuń'} produkt`}</h3>
                    <button className={classes.changeActionBtn} type={'button'} onClick={() => setCurrentAction(
                        currentAction === 'EDIT' ? 'DELETE' : 'EDIT')}>
                        {currentAction === 'EDIT' ? 'Zmień na usuwanie' : 'Zmień na edycję'}
                    </button>
                </div>

            </div>

            <Form onSubmit={(e) => e.preventDefault()} className={classes.form}>
                <input
                    ref={searchInput}
                    type="text"
                    aria-label="Nazwa produktu"
                    maxLength={60}
                    value={search.text}
                    onChange={(e) => search.changeText(e.target.value)}
                    placeholder="Wpisz co najmniej 3 znaki..."
                />
                {search.notFound && <h6>Nie znaleziono produktu</h6>}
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
                        <div className={classes.pageButtons}>
                            {!search.isFirstPage && (<button className={`${classes.pageBtn} ${classes.prevBtn}`} type={"button"}
                                                      onClick={() => search.changePage(-1)}>&larr;</button>)}
                            {!search.isLastPage && (<button className={`${classes.pageBtn} ${classes.nextBtn}`} type={"button"}
                                                     onClick={() => search.changePage(1)}>&rarr;</button>)}
                        </div>
                    </>
                )}
            </Form>
            {confirmation && <p role="status">{confirmation}</p>}
            {showEditForm && (
                <ProductForm
                    product={selectedFood}
                    action={'ADD_EDIT'}
                    onSaved={handleSaved}
                    onCancel={() => setShowEditForm(false)} />
            )}
            {showDeleteForm && (
                <ActionModal
                    product={selectedFood}
                    onSaved={handleSaved}
                    onCancel={() => setShowDeleteForm(false)}
                />
            )}
        </div>
    )
}

export default FindAndEditForm;
FindAndEditForm.propTypes = {
    onSaved: PropTypes.func.isRequired
};
