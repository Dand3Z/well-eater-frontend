# Well Eater — frontend

React 18, JavaScript i Vite. Wymagany Node.js 22 z npm (wersja zapisana również w `.nvmrc`) oraz działający backend. Repozytoria mogą leżeć obok siebie: `well-eater-frontend` i `well-eater-backend`.

## Uruchomienie lokalne

Najpierw uruchom bazę i backend zgodnie z README repozytorium `well-eater-backend`. Następnie w katalogu frontendu:

```sh
npm ci
npm run dev
```

Na Windowsie uruchom te same komendy w PowerShellu. Wymagany jest Node.js i Docker Desktop dla backendu; jego README zawiera osobne skrypty `.ps1`.

Otwórz `http://localhost:5173`. Domyślnie API działa na `http://localhost:8080`. Zarejestruj konto, zaloguj się i dodaj produkt. Pusta baza produktów na świeżej bazie jest poprawna.

`npm ci` instaluje zależności z lockfile. Kolejne uruchomienia wymagają tylko `npm run dev`. Zatrzymanie: Ctrl+C. Zajęty port 5173 zgłosi błąd zamiast uruchamiać aplikację pod innym adresem.

## Konfiguracja API

`VITE_WELL_EATER_BACKEND_URL` to adres backendu bez `/api`, np. `http://localhost:8080`. Po zmianie zrestartuj Vite.

| Polecenie | Tryb | Skąd adres | Dozwolony adres |
|---|---|---|---|
| `npm run dev` | development | `.env.development` | tylko lokalny |
| `npm run build:local` | development | `.env.development` | tylko lokalny |
| `npm run build:staging` | staging | zmienna środowiskowa lub `.env.staging` | publiczny `https` |
| `npm run build` | production | `.env.production` | publiczny `https` |

Zły lub brakujący adres zatrzymuje start i build z wyjaśnieniem ([config/backendUrl.js](config/backendUrl.js)). Środowisko staging jeszcze nie istnieje, więc jego build wymaga podania adresu.

Inny lokalny backend ustaw w ignorowanym `.env.development.local` (wzór: `.env.example`). Zwykły `.env.local` nie zadziała, bo Vite daje pierwszeństwo plikowi trybu. Zmienna środowiskowa ma pierwszeństwo przed plikami. Adres frontendu musi być na liście `WELL_EATER_CORS_ALLOWED_ORIGINS` backendu.

Aby otworzyć aplikację na telefonie w tej samej sieci, ustaw w `.env.development.local` adres IP komputera, np. `http://192.168.1.20:8080`, dopisz `http://192.168.1.20:5173` do listy w backendzie i uruchom `npm run dev -- --host`.

`VITE_WELL_EATER_ADMINISTRATOR` to imię i nazwisko lub nazwa oraz kontakt administratora danych, pokazywane w polityce prywatności (`/privacy`). Wpisz je w ignorowanym `.env.production.local`, np. `VITE_WELL_EATER_ADMINISTRATOR=Jan Kowalski, kontakt@example.com`. Bez niego strona przedstawia się jako kopia testowa, a skrypt wdrożenia odmawia pracy. Treść polityki jest w `src/pages/Privacy.jsx`; popraw ją, gdy zmienisz zakres danych, dostawcę serwera albo czas przechowywania logów i kopii.

Zmienne `VITE_*` są publiczne i trafiają do przeglądarki — nie umieszczaj tu haseł bazy ani prywatnych kluczy.

### Zapytania do backendu

Funkcje dla poszczególnych endpointów są w `src/api`, a wysyła je wyłącznie `request()` z `src/util/http.js`. Dodaje adres, token i kodowanie parametrów, obsługuje anulowanie przez `signal`, a każdą porażkę zamienia na `ApiError` z polskim komunikatem, statusem i kodem z ADR 0001. ESLint nie pozwala użyć `fetch` gdzie indziej.

## Sprawdzanie i build

```sh
npm run lint
npm test
npm run build:local
npm run preview
```

Preview udostępnia ostatni build pod `http://localhost:4173`. Po `npm run build` byłaby to wersja łącząca się z produkcją, dlatego lokalnie używaj `build:local`. Zmiana adresu API wymaga ponownego builda. Hosting SPA musi kierować nieznane ścieżki, np. `/diet/...`, do `index.html`. Lint sprawdza cały frontend i wymaga zera błędów oraz ostrzeżeń. Testy komponentów uruchomisz przez `npm test` (opis poniżej).

## Problemy

- Błąd `VITE_WELL_EATER_BACKEND_URL` przy starcie lub buildzie: popraw adres według komunikatu i tabeli w „Konfiguracja API”.
- Błąd sieci: sprawdź backend na porcie 8080 i zakładkę Network przeglądarki.
- Po zmianie portu backendu zmień również `VITE_WELL_EATER_BACKEND_URL`.
- Po zmianie kluczy JWT wyloguj się i zaloguj ponownie.

Plan prac znajduje się w [docs/refactor-plan.md](docs/refactor-plan.md).

## Testy komponentów

```sh
npm test
npm run test:watch
```

`npm test` wykonuje testy raz i kończy proces (również w CI). Tryb watch uruchamiaj jawnie podczas pracy. Po pobraniu zmian wykonaj `npm ci`. Testy nie potrzebują backendu, Dockera ani prywatnych plików env.

Vitest korzysta z konfiguracji Vite/React i środowiska jsdom, które udostępnia DOM w Node. Testing Library renderuje komponenty, a user-event symuluje interakcje. Testy `*.test.jsx` leżą obok komponentów. jsdom nie sprawdza rzeczywistego layoutu ani responsywności — do tego potrzebne będą E2E.

W `src/test/setup.js` skonfigurowane są asercje DOM i sprzątanie po każdym teście: odmontowanie komponentów, reset handlerów HTTP, powrót do prawdziwych timerów oraz czyszczenie storage. MSW przechwytuje HTTP; nieobsłużone żądanie jest błędem, aby test przypadkiem nie korzystał z prawdziwego API. Adres backendu w testach jest stały, niezależny od lokalnego env.

Przykłady do kolejnych tasków:

- `DatePicker.test.jsx`: renderowanie i klikanie poprzedniego/następnego tygodnia.
- `ProductsView.test.jsx`: `server.use(http.get(...))` z `src/test/server.js`, odpowiedź z fixtures i wybór znalezionego produktu przez UI. Nowe handlery rejestruj w danym teście, nie globalnie.
- `AuthForm.test.jsx`: `vi.useFakeTimers()` i przesunięcie czasu przez `act(() => vi.advanceTimersByTime(...))`. Nie czekamy naprawdę pięciu sekund. Przy łączeniu user-event i sztucznych timerów używaj `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })`.

Dokumentacja: [React Testing Library — setup](https://testing-library.com/docs/react-testing-library/setup/).

## Testy E2E

```sh
npx playwright install chromium   # raz, po instalacji lub aktualizacji Playwrighta
npm run test:e2e
```

Wymagany jest działający Docker, JDK 17 i repozytorium `well-eater-backend` obok frontendu (inną lokalizację wskaż w `E2E_BACKEND_DIR`). Nic nie trzeba uruchamiać ręcznie: Playwright startuje jednorazową MariaDB 12.3, buduje i uruchamia backend, podaje frontend przez nginx 1.24 w kontenerze, wgrywa dane z `e2e/seed.sql`, a na końcu wszystko usuwa. Używa osobnych portów 18090 i 14190, świeżych kluczy JWT i bazy bez wolumenu, więc nie dotyka lokalnej ani produkcyjnej bazy.

Testy leżą w `e2e/*.spec.js`. Wszystkie działają w projekcie `desktop`, a `journey.spec.js` (cała ścieżka użytkownika od rejestracji do statystyk) i `smoke.spec.js` także w projekcie `phone`, czyli na ekranie dotykowym telefonu. Jeden projekt uruchomisz przez `npm run test:e2e -- --project=phone`. Po błędzie zrzut ekranu i ślad trafiają do `test-results/`; ślad otworzysz przez `npx playwright show-trace <plik trace.zip>`. Jeśli przerwane siłowo testy zostawią kontener `well-eater-e2e-db`, następny przebieg usunie go sam.

W CI testy uruchamia [e2e.yml](.github/workflows/e2e.yml) z backendem z gałęzi `WELL-EATER_2_0_DEV`. Inną gałąź ustaw w zmiennej repozytorium `E2E_BACKEND_REF`. Jeśli repozytorium backendu jest prywatne, checkout wymaga dodatkowo tokenu z prawem odczytu.

### Konfiguracja nginx

[deploy/nginx/well-eater.conf](deploy/nginx/well-eater.conf) to konfiguracja z serwera produkcyjnego. Wszystkie testy E2E przechodzą przez nią, tylko adres backendu i zaufanego proxy są podmienione, a `server.spec.js` sprawdza cache, nagłówki i adres klienta. Strona i API mają w testach jeden adres, tak jak na serwerze.

`Content-Security-Policy` przepuszcza wyłącznie własne pliki. Nowy zewnętrzny zasób, obraz `data:` lub styl wpisany w HTML trzeba tam dopisać, inaczej przeglądarka go zablokuje. Instrukcja wdrożenia: `deploy/README.md` w repozytorium backendu.

## Lint i kontrakty komponentów

`npm run lint` sprawdza również reguły hooków i Fast Refresh. Nie wyłączamy ich, aby ukryć zgłoszenia. Komponenty mają kontrakty `propTypes`, a wspólne kształty danych są w `src/util/propTypes.js`. PropTypes ostrzegają podczas developmentu — nie zastępują walidacji odpowiedzi API ani danych na backendzie.

Pliki `.jsx` eksportują komponenty, natomiast towarzyszące im pliki `.api.js` zawierają wydzielone funkcje pobierania danych i akcje routera. Przy zmianie importów zachowuj ten podział, aby Fast Refresh działał poprawnie.

`Pagination.test.jsx` sprawdza obie listy produktów w StrictMode: wykorzystanie danych z loadera bez dodatkowego zapytania, przejście na następną stronę i powrót oraz ignorowanie spóźnionej odpowiedzi starszego zapytania.

## CI frontendu

Workflow [frontend-ci.yml](.github/workflows/frontend-ci.yml) uruchamia się na push, pull request oraz ręcznie (`workflow_dispatch`). Na Ubuntu 24.04 instaluje Node 22 z `.nvmrc`, następnie wykonuje kolejno:

1. `npm ci` — instalacja dokładnie z `package-lock.json` (cache npm przyspiesza pobieranie, nie zastępuje instalacji).
2. `npm run lint` — zero błędów i ostrzeżeń.
3. `npm test` — jednorazowe testy komponentów.
4. `npm run build` — kompilacja aplikacji.

Błąd któregokolwiek kroku oznacza niepowodzenie checka. Nowszy push anuluje wcześniejszy przebieg dla tego samego PR/brancha. CI nie wymaga backendu, Dockera ani sekretów; build używa adresu z `.env.production`. Jest to build kontrolny, nie wdrożenie.

Po wypchnięciu zmian sprawdź pierwszy przebieg **Frontend CI** w zakładce Actions. Aby nieudany lint, test lub build rzeczywiście blokował merge, w ustawieniach repozytorium GitHub dodaj regułę ochrony głównej gałęzi (branch protection albo ruleset), włącz **Require status checks to pass before merging** i wybierz check **Lint, test and build (Node 22)**. Check będzie dostępny po pierwszym przebiegu. Sam plik workflow nie włącza ochrony gałęzi; uprawnienia bypass również mogą pozwalać ją ominąć.

Dokumentacja: [GitHub Actions — Node.js](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs), [setup-node](https://github.com/actions/setup-node).

## Aktualizacje zależności (Dependabot)

[dependabot.yml](.github/dependabot.yml) co poniedziałek tworzy na gałąź `WELL-EATER_2_0_DEV` najwyżej dwa pull requesty: jeden z drobnymi aktualizacjami bibliotek (minor i patch), drugi z aktualizacjami GitHub Actions. Scalaj je dopiero po przejściu CI.

GitHub czyta ten plik **tylko z domyślnej gałęzi** (`master`), więc zmiany w nim muszą trafić także tam. Po scaleniu wersji 2.0 do `master` usuń oba wpisy `target-branch`.

Duże aktualizacje (major) są pomijane, bo wymagają zmian w kodzie i mają osobne zadania. Pomijany jest też `eslint-plugin-react-refresh` 0.5+, bo wymaga ESLinta 9.
