import PropTypes from 'prop-types';
import {useState} from "react";
import classes from './Account.module.css';
import PasswordField from "./PasswordField.jsx";
import Dialog from "../general/Dialog.jsx";
import FormActions from "../general/FormActions.jsx";
import RequestError from "../general/RequestError.jsx";
import {deleteAccount} from "../../api/account.js";
import {useSaving} from "../../util/useSaving.js";

function DeleteAccountForm({ onDeleted, onCancel }) {
    const [password, setPassword] = useState('');
    const [save, isSaving, error] = useSaving(async () => {
        await deleteAccount(password);
        onDeleted();
    });

    function handleSubmit(event) {
        event.preventDefault();
        if (password) {
            save();
        }
    }

    return (
        <Dialog title="Usuń konto" onClose={onCancel} locked={isSaving}>
            <form className={classes.form} onSubmit={handleSubmit}>
                <p>Usuniemy konto i cały dziennik diety. Tej operacji nie można cofnąć.</p>
                <PasswordField label="Obecne hasło" value={password} onChange={setPassword} disabled={isSaving}/>
                <RequestError error={error}/>
                <FormActions submitLabel="Usuń konto" onCancel={onCancel} isSaving={isSaving} disabled={!password} careful/>
            </form>
        </Dialog>
    );
}

export default DeleteAccountForm;
DeleteAccountForm.propTypes = {
    onDeleted: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired
};
