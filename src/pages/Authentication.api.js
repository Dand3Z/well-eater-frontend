import {json, redirect} from "react-router-dom";
import {logIn, signUp} from "../api/auth.js";
import {calculateCurrentMonday} from "../util/date.js";

export async function action({ request }) {
    const searchParams = new URL(request.url).searchParams;
    const action = searchParams.get("action") || "login";

    if (action !== "login" && action !== "signup") {
        throw json({ message: `Invalid action: ${action}` }, { status: 422 });
    }

    const formData = await request.formData();
    const authData = {
        username: formData.get("username"),
        password: formData.get("password"),
    };

    try {
        if (action === "signup") {
            await signUp(authData);
            return redirect("/auth?action=login&signup=success");
        }
        saveSession(await logIn(authData));
        return redirect(`/diet/${calculateCurrentMonday()}`);
    } catch (error) {
        const message = explain(error, action);
        if (!message) {
            throw error;
        }
        return { error: message };
    }
}

function explain({ status, code, retryAfter }, action) {
    if (status === 401) {
        return "Wpisane dane są nieprawidłowe. Popraw je i spróbuj ponownie";
    }
    if (status === 429) {
        const time = retryAfter > 0 ? `za ${Math.ceil(retryAfter / 60)} min` : "za kilka minut";
        return `Zbyt wiele nieudanych prób logowania. Spróbuj ponownie ${time}`;
    }
    if (code === "VALIDATION_FAILED") {
        return action === "signup"
            ? "Nazwa użytkownika musi mieć od 5 do 50 znaków, a hasło co najmniej 8"
            : "Wpisz nazwę użytkownika i hasło";
    }
    // Backend 1.0 reports a taken username as 400, backend 2.0 as 409.
    if (status === 409 || status === 400) {
        return "Ta nazwa użytkownika jest niedostępna. Spróbuj innej";
    }
    return null;
}

function saveSession({ token, roles }) {
    localStorage.setItem('token', token);
    localStorage.setItem('roles', JSON.stringify(roles));
    const expiration = new Date();
    expiration.setHours(expiration.getHours() + 12);
    localStorage.setItem('expiration', expiration.toISOString());
}
