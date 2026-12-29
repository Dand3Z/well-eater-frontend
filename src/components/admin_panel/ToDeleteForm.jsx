import PropTypes from 'prop-types';
import RequestError from "../general/RequestError.jsx";
import {productType} from "../../util/propTypes.js";
import {useState} from "react";
import classes from "./ToDeleteForm.module.css";
import {categoryMapper, typeMapper, unitMapperForProductForm} from "../../util/nameMappers.js";
import ActionModal from "./ActionModal.jsx";
import ProductForm from "../my_products/ProductForm.jsx";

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
            <h3>Produkty do usunięcia</h3>
            <table className={classes.table}>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Nazwa</th>
                    <th>Kategoria</th>
                    <th>Typ</th>
                    <th>Jednostka</th>
                    <th>Węglowodany</th>
                    <th>Tłuszcze</th>
                    <th>Białka</th>
                    <th>Kcal</th>
                    <th>Akcje</th>
                </tr>
                </thead>
                <tbody>
                {pages.products.map((product) => (
                    <tr key={product.id} className={classes.tableItem}>
                        <td>{product.id}</td>
                        <td>{product.name}</td>
                        <td>{categoryMapper(product.category)}</td>
                        <td>{typeMapper(product.type)}</td>
                        <td>{unitMapperForProductForm(product.unit)}</td>
                        <td>{product.macros.carbs}</td>
                        <td>{product.macros.fats}</td>
                        <td>{product.macros.proteins}</td>
                        <td>{product.macros.kcal}</td>
                        <td className={classes.actionBtns}>
                            <button className={classes.actionBtn} type={"button"} onClick={() => handleKeepActionClick(product)}>Zachowaj</button>
                            <button className={classes.actionBtn} type={"button"} onClick={() => handleDeleteActionClick(product)}>Usuń</button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>
            <RequestError error={pages.error}/>
            <div className={classes.navigationButtons}>
                {!pages.isFirstPage &&
                    <button className={`${classes.pageBtn} ${classes.prevBtn}`}
                            type={"button"} onClick={pages.previousPage}>
                        &larr;
                    </button>}
                {!pages.isLastPage &&
                    <button className={`${classes.pageBtn} ${classes.nextBtn}`}
                            type={"button"} onClick={pages.nextPage}>
                        &rarr;
                    </button>}
            </div>
            {showActionModal && (
                <div className={classes.modalBackdrop}>
                    <ActionModal
                        product={currentProduct}
                        onSaved={handleSaved}
                        onCancel={() => setShowActionModal(false)}
                    />
                </div>
            )}
            {showEditForm && (
                <div className={classes.modalBackdrop}>
                    <ProductForm
                        product={currentProduct}
                        action={'KEEP'}
                        onSaved={handleSaved}
                        onCancel={() => setShowEditForm(false)} />
                </div>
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
