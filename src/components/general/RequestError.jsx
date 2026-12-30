import PropTypes from 'prop-types';
import classes from './RequestError.module.css';
import {ApiError} from "../../util/http.js";

const FIELDS = {
    name: 'Nazwa', kcal: 'Kalorie', proteins: 'Białka', fats: 'Tłuszcze', carbs: 'Węglowodany', amount: 'Ilość',
    currentPassword: 'Obecne hasło', newPassword: 'Nowe hasło',
};

/** Explains a failed request; `messages` replace the general text for the given error codes. */
function RequestError({ error, messages = {} }) {
    if (!error) {
        return null;
    }
    return (
        <div className={classes.error} role="alert">
            <p>{messages[error.code] ?? error.message}</p>
            {error.fieldErrors?.map(({ field, code, message }) => (
                <p key={field + code}>{FIELDS[field] ?? field}: {message}</p>
            ))}
        </div>
    );
}

export default RequestError;
RequestError.propTypes = {
    error: PropTypes.instanceOf(ApiError),
    messages: PropTypes.objectOf(PropTypes.string)
};
