import PropTypes from 'prop-types';
import {useId} from "react";
import classes from './Account.module.css';

function PasswordField({ label, value, onChange, error = null, isNew = false, disabled = false }) {
    const id = useId();
    return (
        <p className={classes.field}>
            <label htmlFor={id}>{label}</label>
            <input id={id} type="password" value={value} autoComplete={isNew ? 'new-password' : 'current-password'} required
                   disabled={disabled} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)}/>
            {error && <span id={`${id}-error`} className={classes.fieldError}>{error}</span>}
        </p>
    );
}

export default PasswordField;
PasswordField.propTypes = {
    label: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    error: PropTypes.string,
    isNew: PropTypes.bool,
    disabled: PropTypes.bool
};
