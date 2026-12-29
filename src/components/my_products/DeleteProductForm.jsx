import PropTypes from 'prop-types';
import Dialog from "../general/Dialog.jsx";
import FormActions from "../general/FormActions.jsx";
import RequestError from "../general/RequestError.jsx";
import {productType} from "../../util/propTypes.js";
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
        <Dialog title={`Usuń produkt: ${product.name}`} onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit}>
                <RequestError error={error}/>
                <FormActions submitLabel="Usuń" onCancel={onCancel} isSaving={isSaving} careful/>
            </Form>
        </Dialog>
    )
}

export default DeleteProductForm;

DeleteProductForm.propTypes = {
    product: productType.isRequired,
    onSaved: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
