import PropTypes from 'prop-types';
import classes from './FindAndEditForm.module.css';
import {useState} from "react";
import {useProductSearch} from "../../util/useProductSearch.js";
import {Form} from "react-router-dom";
import ProductForm from "../my_products/ProductForm.jsx";
import ActionModal from "./ActionModal.jsx";

function FindAndEditForm({ onSaved }) {
    const search = useProductSearch(4);
    const [selectedFood, setSelectedFood] = useState(null);
    const [showEditForm, setShowEditForm] = useState(false);
    const [showDeleteForm, setShowDeleteForm] = useState(false);
    const [confirmation, setConfirmation] = useState(null);
    const [currentAction, setCurrentAction] = useState('EDIT');

    const handleSelectFood = (food) => {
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
                    type="text"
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
                                <li key={food.id} onClick={() => handleSelectFood(food)}>
                                    {food.name}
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
                <div className={classes.modalBackdrop}>
                    <ProductForm
                        product={selectedFood}
                        action={'ADD_EDIT'}
                        onSaved={handleSaved}
                        onCancel={() => setShowEditForm(false)} />
                </div>
            )}
            {showDeleteForm && (
                <div className={classes.modalBackdrop}>
                    <ActionModal
                        product={selectedFood}
                        onSaved={handleSaved}
                        onCancel={() => setShowDeleteForm(false)}
                    />
                </div>
            )}
        </div>
    )
}

export default FindAndEditForm;
FindAndEditForm.propTypes = {
    onSaved: PropTypes.func.isRequired
};
