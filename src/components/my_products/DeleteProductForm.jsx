import PropTypes from 'prop-types';
import {productType} from "../../util/propTypes.js";
import classes from "./DeleteProductForm.module.css";
import {Form} from "react-router-dom";
import {reportProduct} from "../../api/products.js";

function DeleteProductForm({ product, onCancel }) {

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await reportProduct(product.id);
            window.location.reload();
        } catch (e) {
            console.error("Error during removing food by user", e);
        }
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Usuń produkt: {product.name}</h4>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"}>Usuń</button>
                <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel}>Anuluj</button>
            </Form>
        </div>
    )
}

export default DeleteProductForm;

DeleteProductForm.propTypes = {
    product: productType.isRequired,
    onCancel: PropTypes.func.isRequired
};
