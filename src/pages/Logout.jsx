import {redirect} from "react-router-dom";
import {clearSession} from "../util/auth.js";

export function action() {
    clearSession();
    return redirect('/');
}
