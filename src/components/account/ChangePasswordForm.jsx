import {useState} from "react";
import {useRevalidator} from "react-router-dom";
import classes from './Account.module.css';
import PasswordField from "./PasswordField.jsx";
import RequestError from "../general/RequestError.jsx";
import {changePassword} from "../../api/account.js";
import {saveSession} from "../../util/auth.js";
import {ApiError} from "../../util/http.js";
import {explainNewPassword} from "../../util/password.js";

/** Stays on the page after saving, so it can be used again. */
function ChangePasswordForm() {
    const {revalidate} = useRevalidator();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [state, setState] = useState({});
    const problem = explainNewPassword(newPassword);
    const isReady = currentPassword !== '' && !problem && !state.saving;

    async function handleSubmit(event) {
        event.preventDefault();
        if (!isReady) {
            return;
        }
        setState({saving: true});
        try {
            saveSession(await changePassword(currentPassword, newPassword));
            setCurrentPassword('');
            setNewPassword('');
            setState({saved: true});
            // The page watches the end of the new session.
            revalidate();
        } catch (error) {
            setState({error});
            if (!(error instanceof ApiError)) {
                throw error;
            }
        }
    }

    return (
        <form className={classes.form} onSubmit={handleSubmit}>
            <PasswordField label="Obecne hasło" value={currentPassword} onChange={setCurrentPassword} disabled={state.saving}/>
            <PasswordField label="Nowe hasło" value={newPassword} onChange={setNewPassword} disabled={state.saving} isNew
                           error={newPassword ? problem : null}/>
            {state.error instanceof ApiError && <RequestError error={state.error}/>}
            <p role="status" className={classes.saved}>
                {state.saved && 'Hasło zostało zmienione. Na innych urządzeniach trzeba zalogować się ponownie.'}
            </p>
            <button className={classes.button} disabled={!isReady}>{state.saving ? 'Zapisywanie' : 'Zmień hasło'}</button>
        </form>
    );
}

export default ChangePasswordForm;
