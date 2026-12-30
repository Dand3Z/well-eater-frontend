import {useId, useRef, useState} from "react";
import classes from "./MainNavigation.module.css";
import {Form, Link, NavLink, useLocation, useMatch} from "react-router-dom";
import {checkRole, getAuthToken} from "../util/auth.js";
import {calculateCurrentMonday} from "../util/date.js";

/** On narrow screens the links are hidden behind the "Menu" button. */
function MainNavigation() {
    const token = getAuthToken();
    const isDietOpen = useMatch('/diet/*') !== null;
    const listId = useId();
    const menuButton = useRef(null);
    // Every navigation has a new key, so choosing any link closes the menu.
    const {key} = useLocation();
    const [openedAt, setOpenedAt] = useState(null);
    const isOpen = openedAt === key;

    function handleKeyDown(event) {
        if (event.key === 'Escape' && isOpen) {
            setOpenedAt(null);
            menuButton.current.focus();
        }
    }

    return (
        <header className={classes.header} onKeyDown={handleKeyDown}>
            <button ref={menuButton} type="button" className={classes.menuButton} aria-expanded={isOpen}
                    aria-controls={listId} onClick={() => setOpenedAt(isOpen ? null : key)}>
                <span aria-hidden="true">{isOpen ? '✕' : '☰'}</span> Menu
            </button>
            <nav className={`${classes.links} ${isOpen ? classes.open : ''}`} id={listId} aria-label="Główna">
                <ul className={classes.list}>
                    {!token && <li><NavLink to="/" end>Strona Główna</NavLink></li>}
                    <li><NavLink to="/products">Baza Produktów</NavLink></li>
                    {token && (
                        <>
                            <li>
                                {/* Other weeks, days and meals also belong to this link. */}
                                <Link to={`/diet/${calculateCurrentMonday()}`} className={isDietOpen ? 'active' : undefined}
                                      aria-current={isDietOpen ? 'page' : undefined}>
                                    Moja Dieta
                                </Link>
                            </li>
                            <li><NavLink to="/my-products">Moje Produkty</NavLink></li>
                            <li><NavLink to="/account">Moje Konto</NavLink></li>
                        </>
                    )}
                    {checkRole('ROLE_ADMIN') && <li><NavLink to="/admin-panel">Panel Admina</NavLink></li>}
                </ul>
            </nav>
            {token ? (
                <Form action="/logout" method="POST">
                    <button className={classes.auth}>Wyloguj</button>
                </Form>
            ) : (
                <NavLink to="/auth?action=login" className={classes.auth}>Logowanie</NavLink>
            )}
        </header>
    )
}

export default MainNavigation;
