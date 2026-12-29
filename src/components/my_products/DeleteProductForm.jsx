import PropTypes from 'prop-types';
import {productType} from "../../util/propTypes.js";
import classes from "./DeleteProductForm.module.css";
import {Form} from "react-router-dom";
import {useSaving} from "../../util/useSaving.js";
import {reportProduct} from "../../api/products.js";

function DeleteProductForm({ product, onCancel }) {
    const [save, isSaving] = useSaving(async () => {
        await reportProduct(product.id);
        window.location.reload();
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        save();
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Usuń produkt: {product.name}</h4>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Usuń</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
            </Form>
        </div>
    )
}

export default DeleteProductForm;

DeleteProductForm.propTypes = {
    product: productType.isRequired,
    onCancel: PropTypes.func.isRequired
};
