import {json, redirect} from "react-router-dom";
import {getServerUrl} from "../util/url.js";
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

    const response = await fetch(`${getServerUrl()}/api/auth/` + action, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(authData),
    });

    if (response.status === 401) {
        return { error: "Wpisane dane są nieprawidłowe. Popraw je i spróbuj ponownie" };
    }

    if (response.status === 429) {
        const seconds = Number(response.headers.get("Retry-After"));
        const time = seconds > 0 ? `za ${Math.ceil(seconds / 60)} min` : "za kilka minut";
        return { error: `Zbyt wiele nieudanych prób logowania. Spróbuj ponownie ${time}` };
    }

    if (response.status === 400 && await isValidationProblem(response)) {
        return { error: action === "signup"
            ? "Nazwa użytkownika musi mieć od 5 do 50 znaków, a hasło co najmniej 8"
            : "Wpisz nazwę użytkownika i hasło" };
    }

    // Backend 1.0 reports a taken username as 400, backend 2.0 as 409.
    if (response.status === 409 || response.status === 400) {
        return { error: "Ta nazwa użytkownika jest niedostępna. Spróbuj innej" };
    }

    if (!response.ok) {
        throw json({ message: "Could not authenticate user"}, { status: 500 });
    }

    if (action === "login") {
        const responseData = await response.json();
        const token = responseData.token;
        localStorage.setItem('token', token);
        const roles = responseData.roles;
        localStorage.setItem('roles', JSON.stringify(roles));
        const expiration = new Date();
        expiration.setHours(expiration.getHours() + 12);
        localStorage.setItem('expiration', expiration.toISOString());
        return redirect(`/diet/${calculateCurrentMonday()}`);
    }
    return redirect("/auth?action=login&signup=success");
}

async function isValidationProblem(response) {
    const problem = await response.json().catch(() => null);
    return problem?.code === "VALIDATION_FAILED";
}
