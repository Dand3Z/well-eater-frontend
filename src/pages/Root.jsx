import {Link, Outlet, useLoaderData, useRevalidator} from "react-router-dom";
import MainNavigation from "../components/MainNavigation.jsx";
import {useEffect} from "react";
import classes from "./Root.module.css";
import {getSessionTimeLeft, SESSION_REJECTED} from "../util/auth.js";

/** Browsers run a longer timer immediately. */
const MAX_TIMER = 2 ** 31 - 1;

function RootLayout() {
    const token = useLoaderData();
    const {revalidate} = useRevalidator();

    // Loaders decide what to do without a session: private pages redirect to login, public ones stay open.
    useEffect(() => {
        if (!token) {
            return;
        }
        let timer;
        function waitForEnd() {
            const left = getSessionTimeLeft();
            if (left > 0) {
                timer = setTimeout(waitForEnd, Math.min(left, MAX_TIMER));
            } else {
                revalidate();
            }
        }
        waitForEnd();
        return () => clearTimeout(timer);
    }, [token, revalidate]);

    useEffect(() => {
        function handleStorage(event) {
            // The key is null when the whole storage was cleared.
            if (event.key === 'token' || event.key === null) {
                revalidate();
            }
        }
        window.addEventListener('storage', handleStorage);
        window.addEventListener(SESSION_REJECTED, revalidate);
        return () => {
            window.removeEventListener('storage', handleStorage);
            window.removeEventListener(SESSION_REJECTED, revalidate);
        };
    }, [revalidate]);

    return (
        <>
            <MainNavigation />
            <main>
                <Outlet />
            </main>
            <footer className={classes.footer}>
                <Link to="/privacy">Polityka prywatności</Link>
            </footer>
        </>
    );
}

export default RootLayout;
