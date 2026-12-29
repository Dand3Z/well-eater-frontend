import PropTypes from 'prop-types';
import classes from './FormActions.module.css';

/** Both buttons of a form in a dialog. With `careful` the focus starts from the safe one. */
function FormActions({ submitLabel, onCancel, isSaving, disabled = false, careful = false }) {
    return (
        <div className={classes.actions}>
            <button type="submit" className={classes.submit} disabled={disabled || isSaving}>{submitLabel}</button>
            <button type="button" data-autofocus={careful || undefined} onClick={onCancel} disabled={isSaving}>Anuluj</button>
        </div>
    );
}

export default FormActions;
FormActions.propTypes = {
    submitLabel: PropTypes.string.isRequired,
    onCancel: PropTypes.func.isRequired,
    isSaving: PropTypes.bool.isRequired,
    disabled: PropTypes.bool,
    careful: PropTypes.bool
};
