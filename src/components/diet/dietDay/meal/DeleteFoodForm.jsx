import PropTypes from 'prop-types';
import Dialog from "../../../general/Dialog.jsx";
import FormActions from "../../../general/FormActions.jsx";
import RequestError from "../../../general/RequestError.jsx";
import {mealFoodType} from "../../../../util/propTypes.js";
import {Form} from "react-router-dom";
import {useSaving} from "../../../../util/useSaving.js";

function DeleteFoodForm({ food, onSubmit, onCancel }) {
    const [save, isSaving, error] = useSaving(onSubmit);
    const handleSubmit = (e) => {
        e.preventDefault();
        save(food.mealFoodId);
    }

    return (
        <Dialog title={`Usuń produkt: ${food.name}`} onClose={onCancel} locked={isSaving}>
            <Form onSubmit={handleSubmit}>
                <RequestError error={error}/>
                <FormActions submitLabel="Usuń" onCancel={onCancel} isSaving={isSaving} careful/>
            </Form>
        </Dialog>
    )
}

export default DeleteFoodForm;

DeleteFoodForm.propTypes = {
    food: mealFoodType.isRequired,
    onSubmit: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
