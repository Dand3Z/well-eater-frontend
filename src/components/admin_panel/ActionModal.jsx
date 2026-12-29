import PropTypes from 'prop-types';
import RequestError from "../general/RequestError.jsx";
import {productType} from "../../util/propTypes.js";
import classes from './ActionModal.module.css';
import {Form} from "react-router-dom";
import {useSaving} from "../../util/useSaving.js";
import {archiveProduct} from "../../api/products.js";

function ActionModal({ product, onSaved, onCancel }) {
    const [save, isSaving, error] = useSaving(async () => {
        await archiveProduct(product.id);
        onSaved();
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        save();
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>Usuń produkt {product.name}</h4>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <RequestError error={error}/>
                <div className={classes.actionBtns}>
                    <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Usuń</button>
                    <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel} disabled={isSaving}>Anuluj</button>
                </div>
            </Form>
        </div>
    )
}

export default ActionModal;

ActionModal.propTypes = {
    product: productType.isRequired,
    onSaved: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
