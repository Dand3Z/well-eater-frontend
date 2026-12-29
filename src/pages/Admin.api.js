import {redirect} from "react-router-dom";
import {getReportedProducts} from "../api/products.js";
import {checkAuthLoader, checkRole} from "../util/auth.js";

export async function loader({ request }) {
    const authResult = checkAuthLoader();
    if (authResult) {
        return authResult;
    }
    if (!checkRole('ROLE_ADMIN')) {
        return redirect('/');
    }
    return getReportedProducts(undefined, undefined, request.signal);
}
