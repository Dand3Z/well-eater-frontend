import PropTypes from 'prop-types';
import RequestError from "../general/RequestError.jsx";
import {productPageType} from "../../util/propTypes.js";
import {useState} from "react";
import classes from './MyProductsContent.module.css';
import {unitMapperForDescription} from "../../util/nameMappers.js";
import {useProductPages} from "../../util/useProductPages.js";
import ProductForm from "./ProductForm.jsx";
import DeleteProductForm from "./DeleteProductForm.jsx";
import Icon from "../general/ImportIcons.jsx";

function MyProductsContent({ initData, loadPageFunc }) {
    const pages = useProductPages(initData, loadPageFunc);
    const [showAddEditForm, setShowAddEditForm] = useState(false);
    const [showDeleteForm, setShowDeleteForm] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);

    function handleSaved() {
        setShowAddEditForm(false);
        setShowDeleteForm(false);
        pages.refresh();
    }

    function handleAddEditClick(product = null) {
        setCurrentProduct(product);
        setShowAddEditForm(true);
    }

    function handleDeleteClick(product) {
        setCurrentProduct(product);
        setShowDeleteForm(true);
    }

    return (
        <>
            <h3>Moje Produkty to sekcja w której możesz dodać produkty, których nie znalazłeś dotąd w naszej aktualnej bazie.
                Wszystkie dodane przez Ciebie pozycje trafią do naszej ogólnej bazy i będą mogły zostać wykorzystane przez innych użytkowników.
            </h3>
            <ul className={classes.productList}>
                {pages.products.map((product) => (
                    <li className={`${classes.listItem} ${classes.productItem}`} key={product.id}>
                        <div className={classes.productHeader}>
                            <p>{product.name}</p>
                            {product.category !== 'OTHER' && <Icon className={'smallIcon'} type={'CATEGORY'} value={product.category}/>}
                        </div>
                        <div className={classes.macros}>
                            <p className={classes.productDescription}>
                                Wartości kaloryczne w 100 {unitMapperForDescription(product.unit)}
                            </p>
                            <div className={classes.kcal}>
                                <div>{product.macros.kcal}</div>
                            </div>
                            <div className={classes.stats}>
                                <div className={classes.carbs}>
                                    <p>Węgl.</p>
                                    <p>{product.macros.carbs}</p>
                                </div>
                                <div className={classes.fats}>
                                    <p>Tłu.</p>
                                    <p>{product.macros.fats}</p>
                                </div>
                                <div className={classes.proteins}>
                                    <p>Biał.</p>
                                    <p>{product.macros.proteins}</p>
                                </div>
                            </div>
                        </div>
                        <div className={classes.actionButtons}>
                            <button type={"button"} onClick={() => handleAddEditClick(product)}>
                                Edytuj
                            </button>
                            <button type={"button"} onClick={() => handleDeleteClick(product)}>
                                Usuń
                            </button>
                        </div>
                    </li>
                ))}
                <button type={"button"}
                        onClick={() => handleAddEditClick()} className={`${classes.listItem} ${classes.addProduct}`}>
                    <li>+</li>
                </button>
            </ul>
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
            {showAddEditForm && (
                <div className={classes.modalBackdrop}>
                    <ProductForm
                        product={currentProduct}
                        action={'ADD_EDIT'}
                        onSaved={handleSaved}
                        onCancel={() => setShowAddEditForm(false)} />
                </div>
            )}
            {showDeleteForm && (
                <div className={classes.modalBackdrop}>
                    <DeleteProductForm
                        product={currentProduct}
                        onSaved={handleSaved}
                        onCancel={() => setShowDeleteForm(false)} />
                </div>
            )}
        </>
    );
}

export default MyProductsContent;
MyProductsContent.propTypes = {
    initData: productPageType.isRequired,
    loadPageFunc: PropTypes.func.isRequired
};
