import PropTypes from 'prop-types';
import Dialog from "../general/Dialog.jsx";
import RequestError from "../general/RequestError.jsx";
import {productType} from "../../util/propTypes.js";
import classes from './ProductForm.module.css';
import {Form} from "react-router-dom";
import {useId, useState} from "react";
import {categoryMapper, typeMapper, unitMapperForDescription, unitMapperForProductForm} from "../../util/nameMappers.js";
import {useSaving} from "../../util/useSaving.js";
import {keepReportedProduct, saveProduct} from "../../api/products.js";

const CATEGORIES = [
    'VEGETABLE', 'MEAT', 'FRUIT', 'CHEESE', 'BREAD', 'SWEET', 'MILK', 'EGG', 'WATER', 'JUICE',
    'ALCOHOL', 'JAR', 'SOUP', 'DISH', 'DESSERT', 'FAST_FOOD', 'OTHER'
];
const TYPES = ['SIMPLE_PRODUCT', 'COMPLEX_MEAL'];
const UNITS = ['G', 'ML'];
const MACROS = {carbs: 'Węglowodany', fats: 'Tłuszcze', proteins: 'Białka', kcal: 'Kalorie'};
const SAVE = {
    'KEEP': keepReportedProduct,
    'ADD_EDIT': saveProduct
};

/** Polish users write the decimal separator as a comma. Returns null for anything but a non-negative number. */
function parseMacro(text) {
    const value = text.trim().replace(',', '.');
    return /^(\d+\.?\d*|\.\d+)$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null;
}

function ProductForm({ product, onSaved, onCancel, action }) {
    const id = useId();
    const [values, setValues] = useState({
        name: product?.name ?? '',
        category: product?.category ?? 'VEGETABLE',
        type: product?.type ?? 'SIMPLE_PRODUCT',
        unit: product?.unit ?? 'G',
        carbs: String(product?.macros.carbs ?? 0),
        fats: String(product?.macros.fats ?? 0),
        proteins: String(product?.macros.proteins ?? 0),
        kcal: String(product?.macros.kcal ?? 0),
    });
    const [changed, setChanged] = useState({});
    const [save, isSaving, error] = useSaving(async (foodData) => {
        await SAVE[action](foodData, product?.id);
        onSaved();
    });

    // Calculated from the visible values on every render, so they can never disagree.
    const foodData = {...values, name: values.name.trim()};
    Object.keys(MACROS).forEach((macro) => { foodData[macro] = parseMacro(values[macro]); });
    const isValid = (field) => foodData[field] !== '' && foodData[field] !== null;
    const isFormValid = Object.keys(foodData).every(isValid);

    function handleChange(event) {
        const {name, value} = event.target;
        setValues((previous) => ({...previous, [name]: value}));
        setChanged((previous) => ({...previous, [name]: true}));
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (isFormValid) {
            save(foodData);
        }
    }

    function renderInput(field, label, message, options) {
        return (
            <div className={classes.formGroup} key={field}>
                <label htmlFor={id + field}>{label}</label>
                <input id={id + field} name={field} className={classes.formInput} value={values[field]}
                       onChange={handleChange} required {...options}/>
                {changed[field] && !isValid(field) && (<span className={classes.errorDesc}>{message}</span>)}
            </div>
        );
    }

    function renderSelect(field, label, options, mapper) {
        return (
            <div className={classes.formGroup}>
                <label htmlFor={id + field}>{label}</label>
                <select id={id + field} name={field} className={classes.formSelect} value={values[field]}
                        onChange={handleChange} required>
                    {options.map(option => (
                        <option key={option} value={option}>{mapper(option)}</option>
                    ))}
                </select>
            </div>
        );
    }

    return (
        <Dialog title={product ? 'Edytuj produkt' : 'Dodaj nowy produkt'} onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit} className={classes.form}>
                {renderInput('name', 'Nazwa', 'Podaj nazwę produktu', {maxLength: 60})}
                {renderSelect('category', 'Kategoria', CATEGORIES, categoryMapper)}
                {renderSelect('type', 'Typ', TYPES, typeMapper)}
                {renderSelect('unit', 'Jednostka', UNITS, unitMapperForProductForm)}
                <h6 className={classes.description}>Wartości kaloryczne w 100 {unitMapperForDescription(values.unit)}:</h6>
                {Object.entries(MACROS).map(([field, label]) =>
                    renderInput(field, label, 'Podaj liczbę, np. 12,5', {inputMode: 'decimal'}))}
                <RequestError error={error}/>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"}
                        disabled={!isFormValid || isSaving}>{product ? 'Zapisz' : 'Dodaj'}</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"}
                        onClick={onCancel} disabled={isSaving}>Anuluj
                </button>
            </Form>
        </Dialog>);
}

export default ProductForm;

ProductForm.propTypes = {
    product: productType,
    onSaved: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,
    action: PropTypes.oneOf(['KEEP', 'ADD_EDIT']).isRequired
};
