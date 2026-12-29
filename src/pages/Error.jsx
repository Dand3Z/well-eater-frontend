import {Navigate, useRouteError} from "react-router-dom";
import MainNavigation from "../components/MainNavigation.jsx";
import {getLoginAddress} from "../util/auth.js";
import {ApiError} from "../util/http.js";
import Icon from "../components/general/ImportIcons.jsx";

function Error() {
    const error = useRouteError();

    let title = 'Ups... Coś się popsuło, to nie tak miało wyglądać 🙄';
    let message = 'Spróbuj ponownie za chwilę. Może tym razem się uda 🥴';

    if (error instanceof ApiError && error.status === 401) {
        return <Navigate to={getLoginAddress()} replace />;
    }
    if (error instanceof ApiError) {
        message = error.message;
    }

    return (
        <>
            <MainNavigation />
            <h1>{title}</h1>
            <p>{message}</p>
            {error?.requestId && <p>Numer błędu: {error.requestId}</p>}
            <Icon className={'bigImage'} type={'ERROR'} value={'BUG_CAT_CAPOO'}/>
        </>
    );
}

export default Error;