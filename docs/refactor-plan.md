# Plan refaktoryzacji Well Eater

Status: backlog do realizacji, nie wykonane prace. Data: 21 października 2026.
Źródło: [code review](/Users/dandez/Programowanie/well-eater-frontend/docs/code-review-2026-10-21.md).

## Jak pracować z planem

Każde Txx to osobny task i zwykle jeden PR. S = orientacyjnie 2–4 godziny, M = 0,5–1,5 dnia skupionej pracy wraz z testami i review. To rozmiary względne, nie obietnica terminu; nauka narzędzi i problemy ze środowiskiem mogą wydłużyć pracę. Jeśli task przekracza dwa dni, rozbić go według operacji lub widoków przed rozpoczęciem.

Pola „Zależy od” pozostają dokumentacją techniczną. Obowiązuje jedna kolejność podana poniżej, która już je uwzględnia. Zmiana funkcji, przenoszenie katalogów i aktualizacja frameworka mają oddzielne PR-y.

Definicja ukończenia: spełniony odbiór taska, test regresji istotnego zachowania, przechodzące istniejące testy i build, aktualizacja dokumentacji przy zmianie kontraktu/konfiguracji. Nie tworzyć testów tylko sprawdzających nazwy plików lub skopiowane stałe. Do uruchomienia CI nie odkładać wszystkich poprawek — CI dołączyć zaraz po przygotowaniu fundamentów.

## Założenia do T01

Proponuję zachować React/JavaScript, CSS Modules, React Router, Spring i dwa repozytoria na czas napraw. Model sesji pozostaje bearer JWT. Historia posiłku zachowuje snapshot nazwy, jednostki i makro; archiwizacja jest odrębna od zgłoszenia usunięcia. Średnia tygodniowa nadal dotyczy aktywnych dni, ale UI nazywa to wprost. API sukcesu pozostaje kompatybilne w pierwszych etapach. TypeScript i zmiana sposobu sesji to późniejsze, osobne decyzje.

Kontrakt błędów powinien zawierać status, stabilny kod, komunikat i błędy pól. Pole expiresAt jest dodatkiem do logowania. T01 dokumentuje przykłady używane później w implementacji backendu i frontendu. Każda zmiana kontraktu wymaga aktualizacji przykładów i testu integracyjnego przed wydaniem.

## Obowiązująca kolejność dla jednej osoby

Realizuj poniższe pozycje od 1 do 45, bez równoległych gałęzi. Numer pozycji oznacza kolejność, a Txx jest stałym identyfikatorem ze starszego planu. Wszystkie zależności zostały uwzględnione — nie trzeba ich samodzielnie analizować. Szczegółowe opisy poniżej są w tej samej kolejności.

Każdy krok: przeczytaj zakres → zaimplementuj → sprawdź kryteria odbioru i odpowiednie testy → scal PR → odhacz task → przejdź do następnej pozycji. Jeśli test ujawni błąd objęty bieżącym taskiem, napraw go przed przejściem dalej. Nowe pomysły zapisuj do późniejszego backlogu.

1. **T01 — Ustalić kontrakty zmian.**
2. **T05 — Opisać i ujednolicić start lokalny.**
3. **T03 — Naprawić testy bazy backendu.**
4. **T35 — Dodać CI backendu.**
5. **T02 — Uruchomić testy komponentów frontendu.**
6. **T04 — Uporządkować lint frontendu.**
7. **T36 — Dodać CI frontendu.**
8. **T37 — Dodać bazę E2E i test publicznego widoku.**
9. **T06 — Wprowadzić wspólną obsługę błędów HTTP.**
10. **T07 — Walidować tworzenie i edycję produktu.**
11. **T08 — Walidować dzień i ilość produktu w posiłku.**
12. **T09 — Zapisywać dzień i posiłki atomowo.**
13. **T10 — Zapisywać produkt i makro atomowo.**
14. **T11 — Zablokować duplikaty w bazie.**
15. **T12 — Zastąpić trwałe usuwanie produktu archiwizacją.**
16. **T13 — Dodać pola historyczne do pozycji posiłku.**
17. **T14 — Zapisywać i odczytywać snapshot posiłku.**
18. **T15 — Domknąć migrację historii.**
19. **T16 — Uporządkować dostęp do endpointów i CORS.**
20. **T17 — Poprawić błędy JWT i termin sesji.**
21. **T18 — Ograniczyć rozmiary odczytów.**
22. **T19 — Dodać wspólnego klienta HTTP.**
23. **T20 — Naprawić tryb logowania i rejestracji.**
24. **T21 — Naprawić wygasanie sesji.**
25. **T22 — Zabezpieczyć dodawanie produktu do posiłku.**
26. **T23 — Naprawić walidację formularza produktu.**
27. **T24 — Powiązać wybrany tydzień z URL.**
28. **T25 — Współdzielić i zabezpieczyć wyszukiwanie.**
29. **T26 — Usunąć reload po mutacjach produktów.**
30. **T27 — Ujednolicić API i błędy diety.**
31. **T28 — Wprowadzić płynny kontener i tokeny CSS.**
32. **T29 — Poprawić nawigację, stronę główną i auth.**
33. **T30 — Zbudować wspólny komponent Dialog.**
34. **T31 — Przebudować tydzień i podsumowanie.**
35. **T32 — Przebudować dzień, posiłek i ich dialogi.**
36. **T33 — Przebudować katalog i własne produkty.**
37. **T34 — Przebudować panel administratora.**
38. **T38 — Dodać E2E głównego przepływu i mobile.**
39. **T39 — Odchudzić odczyty katalogu.**
40. **T40 — Wydzielić kalkulator makro i uprościć odczyty diety.**
41. **T44 — Uporządkować pakiety identity i catalog backendu.**
42. **T45 — Uporządkować pakiet diary backendu.**
43. **T41 — Przenieść moduł auth frontendu.**
44. **T42 — Przenieść moduły produktów i admina frontendu.**
45. **T43 — Przenieść moduł diety i układ aplikacji.**

Kroki 1–8 przygotowują środowisko i automatyczne sprawdzanie. Kroki 9–21 stabilizują backend i historię danych. Kroki 22–30 naprawiają zachowanie frontendu. Kroki 31–38 kończą responsywność i E2E. Kroki 39–45 porządkują odczyty oraz katalogi pod ochroną gotowych testów.

## Szczegóły tasków w kolejności wykonania

### Krok 01 · T01 · Ustalić kontrakty zmian

- [x] Ukończone — [ADR 0001](adr/0001-refactor-contracts.md), [przykłady JSON](contracts/t01-examples.json)
- **Repo / rozmiar:** oba / S. **Zależy od:** brak.
- **Zakres:** docs: krótki ADR i przykłady JSON; decyzje o archiwizacji, historii, błędach i sesji.
- **Odbiór:** Opisany error response, expiresAt, status produktu oraz niezmienność historii. Przykłady stanowią wzorzec implementacji i testów kontraktu.

### Krok 02 · T05 · Opisać i ujednolicić start lokalny

- [x] Ukończone — lokalny MySQL healthy, wszystkie 12 migracji Flyway zastosowane, backend uruchomiony, publiczne wyszukiwanie zwróciło 200 i poprawny JSON. Build FE i konfiguracja Compose sprawdzone.
- **Repo / rozmiar:** oba / S. **Zależy od:** brak.
- **Zakres:** README w obu repozytoriach, przykładowe zmienne, lokalna baza i profile.
- **Odbiór:** Nowa osoba uruchamia FE, BE i bazę według instrukcji; produkcja wymaga jawnej konfiguracji sekretów. Zastane zmiany env zachowane.

### Krok 03 · T03 · Naprawić testy bazy backendu

- [x] Ukończone — Testcontainers MySQL, Flyway + validate, niezależne klucze JWT; ./mvnw test: 3 testy, 0 błędów, 0 pominiętych.
- **Repo / rozmiar:** BE / M. **Zależy od:** brak.
- **Zakres:** pom.xml, profil testowy, testowa baza MySQL, Flyway i test zapisu/odczytu.
- **Odbiór:** Pusta baza przechodzi wszystkie migracje; zapis i odczyt działają; brak błędów DDL. Testy nie wymagają produkcyjnego klucza JWT.

### Krok 04 · T35 · Dodać CI backendu

- [ ] Workflow i dokumentacja gotowe; lokalne clean verify przeszło (3 testy). Do domknięcia: push, pierwszy przebieg GitHub Actions oraz włączenie wymaganego checka w ochronie gałęzi zgodnie z README backendu.
- **Repo / rozmiar:** BE / S. **Zależy od:** T03.
- **Zakres:** Workflow: build, testy na testowej bazie, raporty testów.
- **Odbiór:** PR uruchamia test zapisu/odczytu i migracje; błąd blokuje merge; brak zależności od sekretów produkcyjnych.

### Krok 05 · T02 · Uruchomić testy komponentów frontendu

- [x] Ukończone — Vitest + Testing Library + jsdom, MSW i fake timers; npm test: 3 testy przeszły; npm run build: sukces.
- **Repo / rozmiar:** FE / S. **Zależy od:** brak.
- **Zakres:** package.json, konfiguracja testów, src/test; jeden test renderowania i interakcji.
- **Odbiór:** Testy działają jednorazowo bez watch; dostępne mocki HTTP i timerów. Bez poprawiania całej aplikacji.

### Krok 06 · T04 · Uporządkować lint frontendu

- [x] Ukończone — lint: 0 błędów i ostrzeżeń; 7 testów przeszło; build poprawny. Dodano kontrakty props, rozdzielono eksporty komponentów i API, poprawiono i przetestowano efekty paginacji.
- **Repo / rozmiar:** FE / M. **Zależy od:** T02.
- **Zakres:** ESLint, nieużywane importy, kontrakty props i efekty zgłaszane przez lint.
- **Odbiór:** npm run lint oraz build przechodzą; brak globalnego wyłączania reguł dla ukrycia błędów. Zmiany zależności efektów sprawdzone pod kątem pętli.

### Krok 07 · T36 · Dodać CI frontendu

- [ ] Workflow i dokumentacja gotowe; lokalnie instalacja z lockfile, lint, 7 testów i build przeszły. Do domknięcia: push, pierwszy przebieg GitHub Actions i włączenie wymaganego checka w ochronie gałęzi zgodnie z README.
- **Repo / rozmiar:** FE / S. **Zależy od:** T02, T04.
- **Zakres:** Workflow: instalacja z lockfile, lint, testy i build.
- **Odbiór:** Nieudany lint/test/build blokuje merge; środowisko i zmienne build są jawne.

### Krok 08 · T37 · Dodać bazę E2E i test publicznego widoku

- [ ] Ukończone
- **Repo / rozmiar:** oba / S. **Zależy od:** T02, T03, T05.
- **Zakres:** Runner E2E, start izolowanego FE/BE, seed i reset danych; smoke katalogu.
- **Odbiór:** Powtarzalny test bez ręcznego logowania i bez produkcyjnej bazy; uruchomienie lokalne oraz w CI opisane.

### Krok 09 · T06 · Wprowadzić wspólną obsługę błędów HTTP

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T01, T03.
- **Zakres:** RestControllerAdvice, kontrolery, wyjątki; poprawne statusy i Location.
- **Odbiór:** Walidacja daje 400, brak sesji 401, brak prawa 403 lub świadomie 404, konflikt 409; nieoczekiwany błąd 500 z request ID. Sukcesy zachowują aktualny kształt JSON.

### Krok 10 · T07 · Walidować tworzenie i edycję produktu

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T06.
- **Zakres:** CreateFoodRequest, FoodController i adminowa edycja; limity zgodne z bazą.
- **Odbiór:** Pusta/spacjowa nazwa, nazwa ponad 60 znaków, brak enumu i ujemne makro dają 400 bez zapisu; zero kalorii jest dozwolone.

### Krok 11 · T08 · Walidować dzień i ilość produktu w posiłku

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T06.
- **Zakres:** Requesty dnia i posiłku, odpowiadające kontrolery.
- **Odbiór:** Brak daty, brak ID i niedodatnia ilość dają 400; brak liczby nie jest interpretowany jako poprawne zero.

### Krok 12 · T09 · Zapisywać dzień i posiłki atomowo

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T03.
- **Zakres:** DietDayFacade.createDietDay oraz inicjalizacja posiłków.
- **Odbiór:** Awaria zapisu jednego z posiłków wycofuje dzień i wszystkie utworzone posiłki; poprawny dzień ma komplet pięciu posiłków.

### Krok 13 · T10 · Zapisywać produkt i makro atomowo

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T03.
- **Zakres:** FoodService: create, update i zatwierdzanie produktu przez admina.
- **Odbiór:** Błąd zapisu produktu nie pozostawia makro ani częściowej edycji; test rollback sprawdza realną bazę.

### Krok 14 · T11 · Zablokować duplikaty w bazie

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T06, T09, T08.
- **Zakres:** Nowa migracja UNIQUE: username+date, day+mealType, meal+food; obsługa konfliktów.
- **Odbiór:** Równoległe żądania nie tworzą duplikatów. Migracja wykrywa istniejące konflikty i ma opisany sposób ich rozwiązania bez arbitralnego kasowania diet.

### Krok 15 · T12 · Zastąpić trwałe usuwanie produktu archiwizacją

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T01, T06, T10.
- **Zakres:** Status archived odrębny od zgłoszenia toDelete; FoodService, filtry katalogu, kaskady JPA i FK.
- **Odbiór:** Archiwizacja zachowuje wpisy dwóch użytkowników; wszystkie wyszukiwarki pomijają archiwum; nowe dodanie archiwalnego produktu jest odrzucone. Dotychczasowa ścieżka DELETE może pozostać dla kompatybilności.

### Krok 16 · T13 · Dodać pola historyczne do pozycji posiłku

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T01, T03.
- **Zakres:** Migracja dodająca snapshot nazwy, jednostki i makro na 100 jednostek oraz backfill istniejących wierszy.
- **Odbiór:** Migracja pustej i wypełnionej bazy przechodzi; starsza aplikacja nadal działa. Pola pozostają przejściowo nullable, a ograniczenia zostają na T15.

### Krok 17 · T14 · Zapisywać i odczytywać snapshot posiłku

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T13, T08, T10.
- **Zakres:** MealFoodService, mapper DTO i kalkulacja statystyk; zachowanie obecnego response JSON.
- **Odbiór:** Edycja nazwy, jednostki i makro katalogu nie zmienia starych posiłków; nowe wpisy używają nowych danych. Zmiana ilości przelicza snapshot, nie aktualny produkt.

### Krok 18 · T15 · Domknąć migrację historii

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T14, T12.
- **Zakres:** Końcowy backfill i wymagane ograniczenia snapshotu; instrukcja kolejności wdrożenia.
- **Odbiór:** Po wyłączeniu starych writerów brak wpisów bez snapshotu; NOT NULL działa. Test upgrade obejmuje wpis dodany między T13 i T14. Nie obiecuje odzyskania już utraconych dawnych wartości.

### Krok 19 · T16 · Uporządkować dostęp do endpointów i CORS

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T01, T06.
- **Zakres:** SecurityConfig, CorsConfig, testy anonima/użytkownika/admina.
- **Odbiór:** created-by-me wymaga sesji; katalog pozostaje publiczny; dwa konta nie modyfikują sobie diety. Originy konfigurowalne; nieużywane HTTP Basic wyłączone przy zachowaniu bearer JWT.

### Krok 20 · T17 · Poprawić błędy JWT i termin sesji

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T01, T06.
- **Zakres:** JwtAuthFilter, JwtService, TokenResponse; expiresAt dodawane kompatybilnie.
- **Odbiór:** Błędny podpis, format, wygaśnięcie i usunięte konto dają kontrolowane 401. expiresAt odpowiada tokenowi. Istniejący klient ignorujący nowe pole nadal działa.

### Krok 21 · T18 · Ograniczyć rozmiary odczytów

- [ ] Ukończone
- **Repo / rozmiar:** BE / S. **Zależy od:** T06.
- **Zakres:** PageConfig i parametry wyszukiwania/zakresu dat.
- **Odbiór:** page >= 0, size w ustalonym limicie, poprawny zakres dat, limit tekstu; sort name,id stabilizuje paginację. Błędne parametry dają 400.

### Krok 22 · T19 · Dodać wspólnego klienta HTTP

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T01, T02.
- **Zakres:** Nowy shared/api/client.js; bez przepisywania wszystkich wywołań w tym PR.
- **Odbiór:** Obsługuje JSON, pustą odpowiedź, statusy HTTP, AbortSignal i kodowanie query. Rozróżnia sieć/401/403/400/500; działa także ze starym formatem błędów.

### Krok 23 · T20 · Naprawić tryb logowania i rejestracji

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T02.
- **Zakres:** AuthForm i action Authentication; wspólny domyślny tryb.
- **Odbiór:** /auth pokazuje i wysyła login; signup działa jawnie; nieprawidłowy parametr ma określoną obsługę.

### Krok 24 · T21 · Naprawić wygasanie sesji

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T19, T20.
- **Zakres:** util/auth, Root, Authentication; testy timerów i 401.
- **Odbiór:** Stary timer nie wylogowuje nowej sesji; wygasły token nie trafia do API; obsługiwane expiresAt. Przejściowy fallback działa ze starym BE; integracja z T17 sprawdzona przed wspólnym wydaniem.

### Krok 25 · T22 · Zabezpieczyć dodawanie produktu do posiłku

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T02.
- **Zakres:** AddFoodForm i lokalny pending w wywołującym komponencie.
- **Odbiór:** Anuluj nie wysyła requestu; pusty wybór nie rzuca wyjątku; ilość dodatnia; podwójny klik nie powoduje dwóch zapisów; etykiety powiązane z inputami.

### Krok 26 · T23 · Naprawić walidację formularza produktu

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T02.
- **Zakres:** ProductForm: czysta walidacja bieżących wartości i touched.
- **Odbiór:** Przycisk odzwierciedla aktualne dane; null oznacza nowy produkt; submit ponownie waliduje; błędna wartość nie trafia do API.

### Krok 27 · T24 · Powiązać wybrany tydzień z URL

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T02.
- **Zakres:** DietWeek i test nawigacji; bez redesignu CSS.
- **Odbiór:** Wstecz/dalej i link Moja Dieta pokazują właściwe daty oraz rekordy; jedna reprezentacja wybranego tygodnia.

### Krok 28 · T25 · Współdzielić i zabezpieczyć wyszukiwanie

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T19, T22.
- **Zakres:** API/hook wyszukiwania i podpięcie ProductsView, AddFoodForm, FindAndEditForm.
- **Odbiór:** Starsza odpowiedź nie nadpisuje nowszej; czyszczenie pola anuluje wyniki; znaki specjalne działają; debounce; loading, empty i error są rozróżnione; wyniki dostępne z klawiatury.

### Krok 29 · T26 · Usunąć reload po mutacjach produktów

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T19, T23, T25.
- **Zakres:** Własne produkty i admin: akcje, rewalidacja list, pending i błędy.
- **Odbiór:** Dodanie/edycja/archiwizacja aktualizują listę bez reload; usunięcie ostatniego elementu strony koryguje paginację; formularz zachowuje dane po błędzie.

### Krok 30 · T27 · Ujednolicić API i błędy diety

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T19, T21, T22, T24, T25.
- **Zakres:** Loadery diety i mutacje posiłku; współdzielony klient HTTP.
- **Odbiór:** Błąd jest widoczny przy operacji; pending blokuje zapis; powrót z posiłku pokazuje aktualne sumy dnia i tygodnia; usunięto ręczny fetch z objętych plików.

### Krok 31 · T28 · Wprowadzić płynny kontener i tokeny CSS

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** brak.
- **Zakres:** App.css i globalne style: szerokość, padding, typografia, spacing, obrazki.
- **Odbiór:** Kontener mieści się w 320 px i ma max-width na desktopie; tokeny opisane. Nie wymaga naprawy wszystkich dzieci w tym PR i nie maskuje overflow.

### Krok 32 · T29 · Poprawić nawigację, stronę główną i auth

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T28, T20.
- **Zakres:** MainNavigation, HomeContent, AuthForm i ich CSS.
- **Odbiór:** Czytelne widoki 320–1440 px; menu działa klawiaturą, 200% zoom nie zasłania akcji; test dla roli admin z dłuższym menu.

### Krok 33 · T30 · Zbudować wspólny komponent Dialog

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T02, T28.
- **Zakres:** Nowy shared/ui/Dialog i test izolowanego komponentu; bez migracji formularzy.
- **Odbiór:** Tytuł i semantyka dialogu, Escape, focus trap, przywrócenie fokusu, limit wysokości, scroll oraz działanie na niskim ekranie. Dialog nie zawiera logiki HTTP.

### Krok 34 · T31 · Przebudować tydzień i podsumowanie

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T28, T24.
- **Zakres:** DietDays, DietDayGeneral, DietDaysSummary, PieChart i CSS.
- **Odbiór:** Usunięto 115-kolumnowy grid, stałe szerokości kart i wykresu; długie nazwy nie wypychają layoutu; pusty tydzień bez NaN; kontrola zera obejmuje kcal.

### Krok 35 · T32 · Przebudować dzień, posiłek i ich dialogi

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T28, T30, T27.
- **Zakres:** DietDayDetails, MealGeneral, MealContent i formularze posiłku.
- **Odbiór:** Statystyki zawijają się, karty mają naturalną wysokość, formularze używają Dialog; pełny przepływ mieści się na telefonie i działa klawiaturą.

### Krok 36 · T33 · Przebudować katalog i własne produkty

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T28, T30, T26.
- **Zakres:** ProductsView, MyProductsContent, ProductForm, DeleteProductForm i CSS.
- **Odbiór:** Płynna liczba kolumn, wspólny Dialog, poprawna struktura list i etykiety; dostępne akcje przy długiej nazwie i zoomie. ProductForm nadal działa w adminie.

### Krok 37 · T34 · Przebudować panel administratora

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T28, T30, T33.
- **Zakres:** ToDeleteForm, FindAndEditForm, ActionModal i CSS.
- **Odbiór:** Tabela ma lokalny scroll lub mobilny układ; dokument nie przewija się poziomo; wspólny formularz produktu i dialog działają bez utraty funkcji.

### Krok 38 · T38 · Dodać E2E głównego przepływu i mobile

- [ ] Ukończone
- **Repo / rozmiar:** oba / M. **Zależy od:** T37, T15, T16, T17, T29, T31, T32, T33, T34.
- **Zakres:** Test rejestracji/logowania, dnia, mutacji posiłku i historii; kontrola overflow.
- **Odbiór:** Scenariusz przechodzi na desktopie i telefonie; kontrola sum po mutacjach; screenshoty/trace dostępne przy błędzie. Pełny przegląd 320/375/768/1024/1440 px i zoom zapisany.

### Krok 39 · T39 · Odchudzić odczyty katalogu

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T15, T18.
- **Zakres:** Jawne DTO/projekcje katalogu, usunięcie EAGER historii użyć; zachować kształt pól używanych przez FE.
- **Odbiór:** Odczyt strony nie inicjalizuje historii wszystkich użytkowników; pomiar SQL na danych testowych; świadomie ustalona widoczność autora.

### Krok 40 · T40 · Wydzielić kalkulator makro i uprościć odczyty diety

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T15.
- **Zakres:** Czysty kalkulator, mapowanie DTO, pojedyncze liczenie sum i kontrolowane fetchowanie.
- **Odbiór:** Testy precyzji i pustego zakresu; zaokrąglenie zgodne z ustaloną regułą; pomiar zapytań przed/po. OSIV wyłączyć dopiero po potwierdzeniu wszystkich odczytów, także T39.

### Krok 41 · T44 · Uporządkować pakiety identity i catalog backendu

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T16, T17, T39.
- **Zakres:** Przeniesienia do identity i catalog, importy i testy; bez nowych abstrakcji.
- **Odbiór:** Kontrakt HTTP oraz schemat bazy bez zmian; wszystkie testy przechodzą. Review ograniczony do ruchów plików i importów.

### Krok 42 · T45 · Uporządkować pakiet diary backendu

- [ ] Ukończone
- **Repo / rozmiar:** BE / M. **Zależy od:** T40, T44.
- **Zakres:** Przeniesienia diary oraz shared/error/config; wydzielone mappery.
- **Odbiór:** Kontrolery delegują przypadki użycia, kalkulator nie zna HTTP/JPA, nie ma zależności shared → domena; testy przechodzą.

### Krok 43 · T41 · Przenieść moduł auth frontendu

- [ ] Ukończone
- **Repo / rozmiar:** FE / S. **Zależy od:** T21, T29.
- **Zakres:** features/auth oraz importy w routerze; bez zmiany zachowania.
- **Odbiór:** Logowanie, wylogowanie i sesja przechodzą dotychczasowe testy; brak zmiany API lub CSS.

### Krok 44 · T42 · Przenieść moduły produktów i admina frontendu

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T34, T41.
- **Zakres:** features/products, features/admin, współdzielone UI/API i importy.
- **Odbiór:** Admin korzysta z jawnego API modułu products; HTTP nie jest eksportowane z komponentu strony; testy i build przechodzą.

### Krok 45 · T43 · Przenieść moduł diety i układ aplikacji

- [ ] Ukończone
- **Repo / rozmiar:** FE / M. **Zależy od:** T32, T31, T42.
- **Zakres:** features/diet, app/layouts, app/router; porządek pozostałych util.
- **Odbiór:** Brak importów features z shared; trasy nie zmienione; stare katalogi usunięte dopiero po usunięciu wszystkich importów.

## Zasady techniczne przy pracy kolejnej

- Migracje Flyway numeruj według kolejności scalania; nie edytuj już zastosowanych migracji. Każdy task z migracją sprawdza cały łańcuch na pustej i istniejącej bazie testowej.
- T12 poprzedza T14, dzięki czemu ochrona przed usunięciem historii jest gotowa przed przełączeniem obliczeń na snapshot.
- T39 poprzedza T40: globalne wyłączenie OSIV w T40 następuje po przygotowaniu odczytów katalogu i diety.
- Przenoszenie plików wykonuj dokładnie na końcu wskazanej kolejki. Nie łącz go z aktualizacją frameworków ani zmianą zachowania.
- Po T38 masz testy pełnego przepływu i mobile; uruchamiaj je również po zmianach struktury w końcowych taskach.

## Granice wdrożeń

**Wydanie poprawności:** T06–T18 oraz T19–T27. To bramka przed udostępnieniem realnym użytkownikom; szczególnie nie odkładać ochrony historii. FE i BE mogą być wdrażane osobno dzięki zachowaniu obecnych success responses i tolerancyjnemu klientowi błędów.

**Wydanie responsywności:** T28–T34, testy z T38. Poszczególne widoki można dostarczać wcześniej, ale nie nazywać całej aplikacji responsywną po samej zmianie kontenera.

**Wydanie porządkowe:** T39–T45. Nie jest warunkiem naprawienia formularzy i mobilnego UI. Zmiany nazw endpointów, spłaszczenie stats.stats oraz nowy kształt paginacji celowo pozostają poza tym zakresem — wymagają osobnej migracji kontraktu.

Dla T13–T15: najpierw rozszerzenie schematu, potem nowy kod zapisu i odczytu, na końcu zatrzymanie starych writerów, końcowy backfill i ograniczenia. Po T15 rollback do starego writera może być niezgodny ze schematem; instrukcja wydania musi określić zgodną wersję kodu i procedurę odtworzenia. Snapshot migrowanych danych odzwierciedla stan dostępny w chwili migracji.

## Kolejny backlog — poza pierwszym refaktorem

Te pozycje wymagają doprecyzowania po stabilizacji, więc nie traktuję ich jako gotowych, niezależnych tasków z pierwszej serii:

- **TypeScript:** najpierw konfiguracja współistnienia JS/TS i typy klienta API; potem osobno auth, produkty, dieta. Bez jednoczesnego przestawiania bibliotek stanu.
- **Tożsamość w bazie:** migracja username → user_id oraz jawne źródło produktów systemowych, z backfill i FK; osobny plan dla istniejących danych.
- **Konflikty edycji:** optimistic locking i 409 przy nadpisaniu cudzej nowszej zmiany, wraz z UI konfliktu.
- **Daty i precyzja:** testy stref/DST, wybór reprezentacji dat kalendarzowych i precyzji przechowywania makro. Nie zmieniać DOUBLE na DECIMAL bez ustalenia zakresu i reguł migracji.
- **Zależności:** audyt i aktualizacje osobno dla narzędzi FE, React/Router oraz Spring/JJWT; zakres dopiero po wynikach audytu.
- **Eksploatacja:** oddzielne zadania na health/readiness, logi i metryki, ograniczenie prób logowania, pipeline staging, backup i próbę odtworzenia. Potrzebna wiedza o docelowym hostingu. Gotowość operacyjna jest osobną bramką produkcyjną, nawet jeśli T01–T45 są ukończone.

## Szablon zlecenia pojedynczego taska

> Zrealizuj Txx z planu refaktoryzacji Well Eater. Realizuj tylko ten task zgodnie z kolejką dla jednej osoby; wcześniejsze kroki powinny być już scalone. Zachowaj istniejące zmiany użytkownika. Ogranicz zakres do opisu taska, dodaj testy zachowania z kryteriów odbioru i uruchom odpowiednie checki. W podsumowaniu podaj wykonane zmiany, wyniki testów i ewentualne niewykonane kryteria. Nie realizuj kolejnych tasków automatycznie.

Plan jest dokumentem w repozytorium; nie tworzy automatycznie czatów, ticketów ani gałęzi.
