import PropTypes from 'prop-types';
import classes from './FindAndEditForm.module.css';
import {useRef, useState} from "react";
import ProductResults from "../general/ProductResults.jsx";
import {useProductSearch} from "../../util/useProductSearch.js";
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
        <section>
            <div className={classes.header}>
                <h2>{`Znajdź i ${currentAction === 'EDIT' ? 'edytuj' : 'usuń'} produkt`}</h2>
                <button type="button" onClick={() => setCurrentAction(currentAction === 'EDIT' ? 'DELETE' : 'EDIT')}>
                    {currentAction === 'EDIT' ? 'Zmień na usuwanie' : 'Zmień na edycję'}
                </button>
            </div>
            <div className={classes.search}>
                <input
                    ref={searchInput}
                    type="text"
                    aria-label="Nazwa produktu"
                    maxLength={60}
                    value={search.text}
                    onChange={(e) => search.changeText(e.target.value)}
                    placeholder="Wpisz co najmniej 3 znaki..."
                />
                <ProductResults search={search} onSelect={handleSelectFood}
                                notFoundText="Nie znaleziono produktu"/>
                {confirmation && <p role="status">{confirmation}</p>}
            </div>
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
        </section>
    )
}

export default FindAndEditForm;
FindAndEditForm.propTypes = {
    onSaved: PropTypes.func.isRequired
};
