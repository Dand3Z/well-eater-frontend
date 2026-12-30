import classes from "./AuthForm.module.css";
import {Form, Link, useActionData, useNavigation, useSearchParams} from "react-router-dom";
import {useEffect, useState} from "react";
import {isSignupMode} from "../util/auth.js";
import {explainNewPassword} from "../util/password.js";

function AuthForm() {
    const actionData = useActionData();
    const [values, setValues] = useState({username: null, password: null});

    const navigation = useNavigation();
    const [searchParams] = useSearchParams();
    const isLogin = !isSignupMode(searchParams);
    const isSubmitting = navigation.state !== 'idle';
    const errors = isLogin ? validateLogin(values) : validateSignup(values);
    const isSubmitActive = !errors.username && !errors.password;

    const errorVisible = useVisibleForFiveSeconds(actionData);
    const infoVisible = useVisibleForFiveSeconds(searchParams);
    const success = searchParams.get('signup') === 'success';
    const deleted = searchParams.get('account') === 'deleted';
    const expired = searchParams.get('session') === 'expired';


    function handleChange(event) {
        const {name, value} = event.target;
        setValues((previous) => ({...previous, [name]: value}));
    }

    return (
        <>
            {infoVisible && success && (
                <div role="status" className={`${classes.popup} ${classes.successPopup}`}>
                    Rejestracja zakończona sukcesem! Możesz teraz zalogować się do systemu
                </div>
            )}
            {infoVisible && deleted && (
                <div role="status" className={`${classes.popup} ${classes.successPopup}`}>
                    Twoje konto zostało usunięte
                </div>
            )}
            {infoVisible && expired && !actionData?.error && (
                <div role="alert" className={`${classes.popup} ${classes.errorPopup}`}>
                    Twoja sesja wygasła. Zaloguj się ponownie
                </div>
            )}
            {errorVisible && actionData?.error && (
                <div role="alert" className={`${classes.popup} ${classes.errorPopup}`}>
                    {actionData.error}
                </div>
            )}
            <Form method="post" className={classes.form}>
                <h1 className={classes.heading}>{isLogin ? 'Witaj ponownie' : 'Nowe konto'}</h1>
                <p>
                    <label htmlFor="username">Nazwa użytkownika</label>
                    <input id="username" type="text" name="username" autoComplete="username" autoCapitalize="none"
                           aria-describedby="username-error" onChange={handleChange} required/>
                    {values.username !== null && errors.username && (
                        <span id="username-error" className={classes.errorDesc}>{errors.username}</span>)}
                </p>
                <p>
                    <label htmlFor="password">Hasło</label>
                    <input id="password" type="password" name="password" autoComplete={isLogin ? 'current-password' : 'new-password'}
                           aria-describedby="password-error" onChange={handleChange} required/>
                    {values.password !== null && errors.password && (
                        <span id="password-error" className={classes.errorDesc}>{errors.password}</span>)}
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

/** Starts again whenever the source of the message changes. */
function useVisibleForFiveSeconds(source) {
    const [hidden, setHidden] = useState(null);
    useEffect(() => {
        const timer = setTimeout(() => setHidden(source), 5000);
        return () => clearTimeout(timer);
    }, [source]);
    return hidden !== source;
}

const REQUIRED = 'To pole jest wymagane';

/** Older accounts may have shorter names and passwords. */
function validateLogin({username, password}) {
    return {
        username: username?.trim() ? null : REQUIRED,
        password: password ? null : REQUIRED,
    };
}

/** The same rules as in the backend. */
function validateSignup({username, password}) {
    const usernameLength = username?.trim().length ?? 0;
    return {
        username: usernameLength < 5 || usernameLength > 50 ? 'Nazwa musi mieć od 5 do 50 znaków' : null,
        password: explainNewPassword(password),
    };
}
