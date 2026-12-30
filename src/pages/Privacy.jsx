import {Link} from "react-router-dom";
import classes from "./Privacy.module.css";

/** Describes what the application and the server really do; a change there may need a change here. */
function PrivacyPage() {
    const administrator = import.meta.env.VITE_WELL_EATER_ADMINISTRATOR;
    return (
        <article className={classes.content}>
            <h1>Polityka prywatności</h1>
            <p>Obowiązuje od 30 grudnia 2026 r.</p>

            <h2>Kto odpowiada za dane</h2>
            <p>{administrator
                ? <>Administratorem danych jest {administrator}. Pod tym adresem możesz zadać pytanie lub skorzystać ze swoich praw.</>
                : 'To kopia testowa aplikacji i nie podano w niej administratora danych. Nie wpisuj tu prawdziwych danych.'}</p>

            <h2>Jakie dane przechowujemy</h2>
            <ul>
                <li><strong>Konto:</strong> nazwa użytkownika i hasło, zapisane tak, że nie da się go odczytać. Nie prosimy o imię ani adres e-mail.</li>
                <li><strong>Dziennik diety:</strong> dni, posiłki, produkty i ich ilości. Widzisz go Ty, a dostęp techniczny ma administrator.</li>
                <li><strong>Produkty, które dodajesz:</strong> trafiają do wspólnej bazy i są dostępne dla wszystkich. Zapisujemy, że są Twoje, ale nie pokazujemy tego innym.</li>
                <li><strong>Dziennik serwera:</strong> adres IP, czas i adres otwieranej strony oraz informacje o przeglądarce.</li>
            </ul>

            <h2>Po co i na jakiej podstawie</h2>
            <p>Konto, dziennik i produkty są potrzebne, żeby aplikacja działała (art. 6 ust. 1 lit. b RODO). Dziennik serwera i licznik
                nieudanych logowań chronią aplikację przed nadużyciami i pomagają usuwać awarie, co jest naszym prawnie uzasadnionym
                interesem (art. 6 ust. 1 lit. f RODO). Podanie danych jest dobrowolne, ale bez konta nie można prowadzić dziennika.
                Nie profilujemy, nie wyświetlamy reklam i nie sprzedajemy danych.</p>

            <h2>Jak długo</h2>
            <ul>
                <li>Konto i dziennik diety: do usunięcia konta. Zrobisz to na stronie <Link to="/account">Moje konto</Link>.</li>
                <li>Dodane produkty zostają we wspólnej bazie, ale po usunięciu konta bez Twojej nazwy.</li>
                <li>Dziennik serwera: około dwóch tygodni.</li>
                <li>Kopie zapasowe bazy: do zastąpienia nowszymi, zwykle do roku. Usunięte dane znikają z nich dopiero wtedy.</li>
            </ul>

            <h2>Komu je powierzamy</h2>
            <p>Aplikacja i baza działają na serwerach mikr.us. Ruch przechodzi przez sieć Cloudflare, która może przetwarzać dane, na
                przykład adres IP, także poza Europejskim Obszarem Gospodarczym.</p>

            <h2>Pamięć przeglądarki</h2>
            <p>Aplikacja nie zapisuje plików cookie i nie śledzi. Po zalogowaniu zapisuje w pamięci przeglądarki informację
                o sesji: token, rolę i czas ważności. Znika po wylogowaniu.</p>

            <h2>Twoje prawa</h2>
            <p>Możesz żądać dostępu do danych, ich kopii, sprostowania, usunięcia i ograniczenia przetwarzania, a wobec dziennika serwera
                także wnieść sprzeciw. Możesz też złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.</p>
        </article>
    );
}

export default PrivacyPage;
