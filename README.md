# Well Eater — frontend

React 18, JavaScript i Vite. Wymagany Node.js 22 LTS z npm oraz działający backend. Repozytoria mogą leżeć obok siebie: `well-eater-frontend` i `well-eater-backend`.

## Uruchomienie lokalne

Najpierw uruchom bazę i backend zgodnie z README repozytorium `well-eater-backend`. Następnie w katalogu frontendu:

```sh
npm ci
cp .env.example .env.local
npm run dev -- --host localhost --port 5173 --strictPort
```

Na Windowsie uruchom te same komendy w PowerShellu; zamiast `cp .env.example .env.local` możesz użyć `Copy-Item .env.example .env.local`. Wymagany jest Node.js i Docker Desktop dla backendu; jego README zawiera osobne skrypty `.ps1`.

Jeżeli masz już `.env.local`, zachowaj go i sprawdź tylko adres backendu. Otwórz `http://localhost:5173`. Domyślnie API działa na `http://localhost:8080`. Zarejestruj konto, zaloguj się i dodaj produkt. Pusta baza produktów na świeżej bazie jest poprawna.

`npm ci` instaluje zależności z lockfile. Kolejne uruchomienia wymagają tylko `npm run dev -- --host localhost --port 5173 --strictPort`. Zatrzymanie: Ctrl+C. Zajęty port 5173 zgłosi błąd zamiast uruchamiać aplikację pod innym adresem.

## Konfiguracja API

`VITE_WELL_EATER_BACKEND_URL` to adres backendu bez `/api`, np. `http://localhost:8080`. Własne nadpisanie ustaw w ignorowanym `.env.local`. Zachowane pliki `.env.development` i `.env.production` dostarczają ustawienia poszczególnych trybów. Po zmianie env zrestartuj Vite.

Zmienne `VITE_*` są publiczne i trafiają do przeglądarki — nie umieszczaj tu haseł bazy ani prywatnych kluczy. Przy buildzie ustaw jawnie adres docelowego API; `.env.local` może nadpisać domyślną konfigurację produkcyjną, więc sprawdź środowisko budowania.

## Sprawdzanie i build

```sh
npm run lint
npm run build
npm run preview -- --host localhost --port 4173 --strictPort
```

Preview udostępnia wynik builda pod `http://localhost:4173`; zmiana adresu API wymaga ponownego builda. Hosting SPA musi kierować nieznane ścieżki, np. `/diet/...`, do `index.html`. Lint ma obecnie istniejące błędy opisane w review; naprawia je T04. Testy komponentów wprowadza T02.

## Problemy

- Brak konfiguracji API: sprawdź `.env.local` i zrestartuj Vite.
- Błąd sieci: sprawdź backend na porcie 8080 i zakładkę Network przeglądarki.
- Po zmianie portu backendu zmień również `VITE_WELL_EATER_BACKEND_URL`.
- Po zmianie kluczy JWT wyloguj się i zaloguj ponownie.

Plan prac znajduje się w [docs/refactor-plan.md](docs/refactor-plan.md).
