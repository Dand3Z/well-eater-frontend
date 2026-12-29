import PropTypes from 'prop-types';
import PageButtons from "../general/PageButtons.jsx";
import RequestError from "../general/RequestError.jsx";
import {productPageType} from "../../util/propTypes.js";
import {useState} from "react";
import classes from './MyProductsContent.module.css';
import {categoryMapper, unitMapperForDescription} from "../../util/nameMappers.js";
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
            <h1>Moje produkty</h1>
            <p className={classes.intro}>
                Możesz tu dodać produkty, których nie znalazłeś dotąd w naszej aktualnej bazie.
                Wszystkie dodane przez Ciebie pozycje trafią do naszej ogólnej bazy i będą mogły zostać wykorzystane przez innych użytkowników.
            </p>
            {pages.products.length === 0 && <p>Nie masz jeszcze własnych produktów.</p>}
            <ul className={classes.products}>
                {pages.products.map((product) => (
                    <li className={classes.product} key={product.id}>
                        <div className={classes.header}>
                            <h2>{product.name}</h2>
                            {product.category !== 'OTHER' && <Icon className={'smallIcon'} type={'CATEGORY'} value={product.category} label={categoryMapper(product.category)}/>}
                        </div>
                        <p className={classes.description}>
                            Wartości kaloryczne w 100 {unitMapperForDescription(product.unit)}
                        </p>
                        <p className={classes.kcal}>{product.macros.kcal} kcal</p>
                        <div className={classes.stats}>
                            <div className={classes.carbs}><p>Węgl.</p><p>{product.macros.carbs}</p></div>
                            <div className={classes.fats}><p>Tłu.</p><p>{product.macros.fats}</p></div>
                            <div className={classes.proteins}><p>Biał.</p><p>{product.macros.proteins}</p></div>
                        </div>
                        <div className={classes.actions}>
                            <button type="button" onClick={() => handleAddEditClick(product)}>Edytuj</button>
                            <button type="button" onClick={() => handleDeleteClick(product)}>Usuń</button>
                        </div>
                    </li>
                ))}
            </ul>
            <RequestError error={pages.error}/>
            <PageButtons isFirstPage={pages.isFirstPage} isLastPage={pages.isLastPage}
                         onPrevious={pages.previousPage} onNext={pages.nextPage}/>
            <button type="button" className={classes.add} onClick={() => handleAddEditClick()}>+ Dodaj produkt</button>
            {showAddEditForm && (
                <ProductForm
                    product={currentProduct}
                    action={'ADD_EDIT'}
                    onSaved={handleSaved}
                    onCancel={() => setShowAddEditForm(false)} />
            )}
            {showDeleteForm && (
                <DeleteProductForm
                    product={currentProduct}
                    onSaved={handleSaved}
                    onCancel={() => setShowDeleteForm(false)} />
            )}
        </>
    );
}

export default MyProductsContent;
MyProductsContent.propTypes = {
    initData: productPageType.isRequired,
    loadPageFunc: PropTypes.func.isRequired
};
