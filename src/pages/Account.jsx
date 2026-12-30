import {useState} from "react";
import {useNavigate} from "react-router-dom";
import classes from "../components/account/Account.module.css";
import ChangePasswordForm from "../components/account/ChangePasswordForm.jsx";
import DeleteAccountForm from "../components/account/DeleteAccountForm.jsx";
import {checkRole, clearSession} from "../util/auth.js";

function AccountPage() {
    const navigate = useNavigate();
    const [isDeleting, setIsDeleting] = useState(false);

    function handleDeleted() {
        clearSession();
        navigate('/auth?account=deleted', {replace: true});
    }

    return (
        <div className={classes.content}>
            <h1>Moje konto</h1>
            <section className={classes.section}>
                <h2>Zmiana hasła</h2>
                <ChangePasswordForm/>
            </section>
            <section className={classes.section}>
                <h2>Usunięcie konta</h2>
                {checkRole('ROLE_ADMIN') ? (
                    <p>Konta administratora nie można usunąć w aplikacji.</p>
                ) : (
                    <>
                        <p>Usuniemy konto i cały dziennik diety. Dodane przez Ciebie produkty zostaną w bazie, ale bez Twojej nazwy.</p>
                        <button type="button" className={`${classes.button} ${classes.danger}`} onClick={() => setIsDeleting(true)}>Usuń konto</button>
                    </>
                )}
            </section>
            {isDeleting && <DeleteAccountForm onDeleted={handleDeleted} onCancel={() => setIsDeleting(false)}/>}
        </div>
    );
}

export default AccountPage;
