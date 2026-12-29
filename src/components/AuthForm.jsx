import classes from "./AuthForm.module.css";
import {Form, Link, useActionData, useNavigation, useSearchParams} from "react-router-dom";
import {useEffect, useRef, useState} from "react";

function AuthForm() {
    const [popupErrorMessage, setPopupErrorMessage] = useState("");
    const [popupSuccessMessage, setPopupSuccessMessage] = useState("");
    const actionData = useActionData();
    const timerRef = useRef(null);
    const successTimerRef = useRef(null);
    const [values, setValues] = useState({username: null, password: null});

    const navigation = useNavigation();
    const [searchParams] = useSearchParams();
    const isLogin = searchParams.get('action') !== 'signup';
    const isSubmitting = navigation.state === 'submitting';
    const errors = isLogin ? validateLogin(values) : validateSignup(values);
    const isSubmitActive = !errors.username && !errors.password;

    useEffect(() => {
        if (actionData?.error) {
            setPopupErrorMessage(actionData.error);
            timerRef.current = setTimeout(() => setPopupErrorMessage(""), 5000);
        }

        return () => clearTimeout(timerRef.current);
    }, [actionData]);

    useEffect(() => {
        if (searchParams.get('signup') === 'success') {
            setPopupSuccessMessage("Rejestracja zakończona sukcesem! Możesz teraz zalogować się do systemu");
            successTimerRef.current = setTimeout(() => setPopupSuccessMessage(""), 5000);
        }

        return () => clearTimeout(successTimerRef.current);
    }, [searchParams]);

    function handleChange(event) {
        const {name, value} = event.target;
        setValues((previous) => ({...previous, [name]: value}));
    }

    return (
        <>
            {popupSuccessMessage && (
                <div className={`${classes.popup} ${classes.successPopup}`}>
                    {popupSuccessMessage}
                </div>
            )}
            {popupErrorMessage && (
                <div className={`${classes.popup} ${classes.errorPopup}`}>
                    {popupErrorMessage}
                </div>
            )}
            <Form method="post" className={classes.form}>
                <h2 className={classes.heading}>Autoryzacja</h2>
                <p>
                    <label htmlFor="username">Nazwa użytkownika</label>
                    <input id="username" type="text" name="username" onChange={handleChange} required/>
                    {values.username !== null && errors.username && (
                        <span className={classes.errorDesc}>{errors.username}</span>)}
                </p>
                <p>
                    <label htmlFor="password">Hasło</label>
                    <input id="password" type="password" name="password" onChange={handleChange} required/>
                    {values.password !== null && errors.password && (
                        <span className={classes.errorDesc}>{errors.password}</span>)}
                </p>
                <div className={classes.actions}>
                    <Link to={`?action=${isLogin ? 'signup' : 'login'}`}>
                        {isLogin ? 'Nie masz konta? Zarejestruj się!' : 'Masz już konto? Zaloguj się!'}
                    </Link>
                    <button disabled={isSubmitting || !isSubmitActive}>
                        {isSubmitting ? 'Wysyłanie' : isLogin ? 'Zaloguj się' : 'Zarejestruj się'}
                    </button>
                </div>
            </Form>
        </>
    )
}

export default AuthForm;

const REQUIRED = 'To pole jest wymagane';

/** Older accounts may have shorter names and passwords. */
function validateLogin({username, password}) {
    return {
        username: username?.trim() ? null : REQUIRED,
        password: password ? null : REQUIRED,
    };
}

/** The same rules as in the backend, where the password limit counts bytes. */
function validateSignup({username, password}) {
    const usernameLength = username?.trim().length ?? 0;
    const errors = {username: null, password: null};
    if (usernameLength < 5 || usernameLength > 50) {
        errors.username = 'Nazwa musi mieć od 5 do 50 znaków';
    }
    if (!password?.trim() || password.length < 8) {
        errors.password = 'Hasło musi mieć co najmniej 8 znaków';
    } else if (new TextEncoder().encode(password).length > 72) {
        errors.password = 'Hasło jest za długie';
    }
    return errors;
}
