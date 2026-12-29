import PropTypes from 'prop-types';
import PageButtons from "../general/PageButtons.jsx";
import RequestError from "../general/RequestError.jsx";
import {productType} from "../../util/propTypes.js";
import {useState} from "react";
import classes from "./ToDeleteForm.module.css";
import {categoryMapper, typeMapper, unitMapperForProductForm} from "../../util/nameMappers.js";
import ActionModal from "./ActionModal.jsx";
import ProductForm from "../my_products/ProductForm.jsx";

const COLUMNS = [
    ['ID', (product) => product.id],
    ['Nazwa', (product) => product.name],
    ['Kategoria', (product) => categoryMapper(product.category)],
    ['Typ', (product) => typeMapper(product.type)],
    ['Jednostka', (product) => unitMapperForProductForm(product.unit)],
    ['Węglowodany', (product) => product.macros.carbs],
    ['Tłuszcze', (product) => product.macros.fats],
    ['Białka', (product) => product.macros.proteins],
    ['Kcal', (product) => product.macros.kcal],
];

function ToDeleteForm({ pages }) {
    const [currentProduct, setCurrentProduct] = useState(null);
    const [showActionModal, setShowActionModal] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);

    function handleSaved() {
        setShowActionModal(false);
        setShowEditForm(false);
        pages.refresh();
    }

    function handleKeepActionClick(product) {
        setCurrentProduct(product);
        setShowEditForm(true);
    }

    function handleDeleteActionClick(product) {
        setCurrentProduct(product);
        setShowActionModal(true);
    }

    return (
        <>
            <h2>Produkty do usunięcia</h2>
            {pages.products.length === 0 ? <p>Brak zgłoszonych produktów.</p> : (
                // Explicit roles, because some browsers forget them when a table is displayed as cards.
                <table role="table" className={classes.table}>
                    <thead role="rowgroup">
                    <tr role="row">
                        {COLUMNS.map(([label]) => <th role="columnheader" key={label}>{label}</th>)}
                        <th role="columnheader">Akcje</th>
                    </tr>
                    </thead>
                    <tbody role="rowgroup">
                    {pages.products.map((product) => (
                        <tr role="row" key={product.id}>
                            {COLUMNS.map(([label, getValue]) => (
                                <td role="cell" key={label} data-label={label}><span>{getValue(product)}</span></td>
                            ))}
                            <td role="cell">
                                <div className={classes.actions}>
                                    <button type="button" onClick={() => handleKeepActionClick(product)}>Zachowaj</button>
                                    <button type="button" onClick={() => handleDeleteActionClick(product)}>Usuń</button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
            <RequestError error={pages.error}/>
            <PageButtons isFirstPage={pages.isFirstPage} isLastPage={pages.isLastPage}
                         onPrevious={pages.previousPage} onNext={pages.nextPage}/>
            {showActionModal && (
                <ActionModal
                    product={currentProduct}
                    onSaved={handleSaved}
                    onCancel={() => setShowActionModal(false)}
                />
            )}
            {showEditForm && (
                <ProductForm
                    product={currentProduct}
                    action={'KEEP'}
                    onSaved={handleSaved}
                    onCancel={() => setShowEditForm(false)} />
            )}
        </>
    )
}

export default ToDeleteForm;
ToDeleteForm.propTypes = {
    pages: PropTypes.shape({
        products: PropTypes.arrayOf(productType).isRequired,
        isFirstPage: PropTypes.bool.isRequired,
        isLastPage: PropTypes.bool.isRequired,
        error: PropTypes.object,
        previousPage: PropTypes.func.isRequired,
        nextPage: PropTypes.func.isRequired,
        refresh: PropTypes.func.isRequired,
    }).isRequired
};
