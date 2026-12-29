import PropTypes from 'prop-types';
import {productType} from "../../util/propTypes.js";
import classes from './ActionModal.module.css';
import {Form} from "react-router-dom";
import {archiveProduct} from "../../api/products.js";

function ActionModal({ product, onCancel, action }) {

    const actionMap = {
        'DELETE': archiveProduct
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {

            const func = actionMap[action];
            await func(product.id);
            window.location.reload();
        } catch (e) {
            console.error("Error occurred during keeping / deleting food")
        }
    }

    return (
        <div className={classes.modal}>
            <h4 className={classes.heading}>{action==='KEEP' ? 'Zachowaj produkt' : 'Usuń produkt'} {product.name}</h4>
            <Form className={classes.form}>
                <div className={classes.actionBtns}>
                    <button className={`${classes.actionBtn} ${classes.saveBtn}`} type={"submit"}
                            onClick={(e) => handleSubmit(e)}>{action === 'KEEP' ? 'Zachowaj' : 'Usuń'}</button>
                    <button className={`${classes.actionBtn} ${classes.cancelBtn}`} type={"button"} onClick={onCancel}>Anuluj</button>
                </div>
            </Form>
        </div>
    )
}

export default ActionModal;

ActionModal.propTypes = {
    product: productType.isRequired,
    onCancel: PropTypes.func.isRequired,
    action: PropTypes.oneOf(['DELETE']).isRequired
};
