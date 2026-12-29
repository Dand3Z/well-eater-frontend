import PropTypes from 'prop-types';
import Dialog from "../general/Dialog.jsx";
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
        <Dialog title={`Usuń produkt ${product.name}`} onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit} className={classes.form}>
                <RequestError error={error}/>
                <div className={classes.actionBtns}>
                    <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"} disabled={isSaving}>Usuń</button>
                    <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} data-autofocus onClick={onCancel} disabled={isSaving}>Anuluj</button>
                </div>
            </Form>
        </Dialog>
    )
}

export default ActionModal;

ActionModal.propTypes = {
    product: productType.isRequired,
    onSaved: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
