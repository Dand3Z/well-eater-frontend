import PropTypes from 'prop-types';
import RequestError from "../general/RequestError.jsx";
import {productType} from "../../util/propTypes.js";
import classes from "./DeleteProductForm.module.css";
import {Form} from "react-router-dom";
import {useSaving} from "../../util/useSaving.js";
import {reportProduct} from "../../api/products.js";

function DeleteProductForm({ product, onSaved, onCancel }) {
    const [save, isSaving, error] = useSaving(async () => {
        await reportProduct(product.id);
        onSaved();
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        save();
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Usuń produkt: {product.name}</h4>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <RequestError error={error}/>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Usuń</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
            </Form>
        </div>
    )
}

export default DeleteProductForm;

DeleteProductForm.propTypes = {
    product: productType.isRequired,
    onSaved: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
