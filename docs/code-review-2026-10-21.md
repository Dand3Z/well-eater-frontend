# Well Eater — przegląd frontendu i backendu

Data: 21 października 2026. Zakres: lokalny stan obu repozytoriów, w tym zastane niezacommitowane zmiany konfiguracji. Review nie wprowadza zmian w kodzie aplikacji.

## Ocena

Projekt ma sensowny punkt wyjścia: React z routingiem danych, CSS Modules, Spring Security, BCrypt, rozdzielenie kontrolerów i serwisów, DTO dla diety oraz migracje Flyway. Ten stos wystarczy do rozwijania aplikacji produkcyjnej. Najpilniejsze problemy dotyczą trwałości historii diety, walidacji, atomowości zapisów i poprawności interakcji. Samo przenoszenie plików do nowych katalogów nie rozwiąże tych problemów.

Rekomenduję modularny monolit Spring Boot oraz frontend podzielony według funkcji biznesowych. Zachować dwa obecne repozytoria. Każdy etap kończyć działającą aplikacją i testami konkretnego zachowania. Nie ma obecnie uzasadnienia dla mikroserwisów, CQRS, własnego frameworka komponentów ani dodawania globalnego store do wszystkich danych.

## Zakres i weryfikacja

- Przegląd routingu, komponentów, formularzy, CSS, autoryzacji, kontrolerów, serwisów, encji, repozytoriów, DTO, migracji SQL i konfiguracji. Frontend: 68 plików w `src`, około 4494 linii. Backend: 69 plików w `src`, około 2214 linii. To rozmiar odpowiedni do stopniowej modernizacji.
- `npm run build`: sukces. Główny JS 424,84 kB, gzip 138,83 kB. Sam rozmiar nie dowodzi problemów wydajnościowych; przed optymalizacją mierzyć czas ładowania.
- `npm run lint`: niepowodzenie, **141 błędów i 13 ostrzeżeń**. Wiele zgłoszeń dotyczy brakujących PropTypes; są też nieużywane importy i zależności efektów. To nie oznacza 154 niezależnych błędów użytkowych.
- `./mvnw -o test`: początkowo blokada dołączania agenta Mockito w sandboxie. Powtórzenie poza sandboxem: **BUILD SUCCESS, 1 test**. Jednocześnie log zawiera błędy tworzenia tabel H2 SQL-em MySQL. Zielony test nie potwierdza działającej bazy.
- Nie wykonywałem operacji na produkcji ani testów obciążeniowych. Scenariusze wskazane niżej wynikają z analizy kodu; nie są oznaczone jako odtworzone w działającym UI/API. Responsywność oceniona z CSS, bez pomiarów na urządzeniach. Nie wykonano audytu CVE zależności ani pełnego audytu infrastruktury.

Priorytety: **P1** — poprawić przed udostępnieniem produkcyjnym; **P2** — ważna poprawność i utrzymanie; **P3** — dalsze porządki. Poniżej oddzielam konkretne defekty od propozycji architektury.

## Konkretne ustalenia

### B01 · P1 · Usuwanie produktu niszczy historię posiłków

[FoodService.java:94](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/FoodService.java:94), [FoodEntity.java:61](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/model/FoodEntity.java:61), [migracja V5:7](/Users/dandez/Programowanie/well-eater-backend/src/main/resources/db/migration/V5__Create_meal_foods_table.sql:7).

Administrator usuwa produkt użyty wcześniej przez wiele osób. `deleteById` wraz z `CascadeType.ALL`, `orphanRemoval` i SQL `ON DELETE CASCADE` usuwa powiązania w `meal_foods`. Historyczne posiłki tracą składniki i kalorie. Zwykły użytkownik jedynie zgłasza usunięcie, ale finalne działanie administratora jest destrukcyjne.

**Zmiana:** archiwizacja produktu zamiast hard delete; usunięcie kaskady z produktu do dziennika. Historyczne wpisy mają przetrwać archiwizację. **Test:** produkt w posiłkach dwóch kont → archiwizacja → oba posiłki i ich statystyki bez zmian, produkt niedostępny do nowych wpisów.

### B02 · P1 · Edycja wspólnego produktu zmienia przeszłe diety

[FoodService.java:39](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/FoodService.java:39), [MealFoodService.java:139](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/MealFoodService.java:139).

Autor może zmienić makro produktu już użytego przez innych. Każdy odczyt statystyk pobiera aktualne `food.macros`, więc np. zmiana 100 na 500 kcal zmienia również wczorajszy bilans wszystkich użytkowników produktu. Zmiana jednostki wpływa także na interpretację zapisanej ilości.

**Zmiana:** zapisywać w pozycji posiłku snapshot nazwy, jednostki i wartości na 100 jednostek albo wskazanie niezmiennej wersji produktu. Korekta historycznych danych powinna być osobną, świadomą operacją. To rekomendacja polityki produktu: jeśli przeliczanie przeszłości jest celowe, należy jawnie opisać je użytkownikom. **Test:** zmiana produktu wpływa na nowe wpisy, wcześniejsze pozostają niezmienne.

### B03 · P1 · API pozwala zapisać nieprawidłowe dane żywieniowe

[CreateFoodRequest.java:15](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/request/CreateFoodRequest.java:15), [MealController.java:27](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/controller/MealController.java:27), [FoodController.java:39](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/controller/FoodController.java:39).

DTO nie mają ograniczeń pól, a ciała tych żądań nie są objęte `@Valid`. Klient API może wysłać ujemne makro lub ilość, brakujące wartości prymitywne stają się zerem, a pusta nazwa kończy się błędem `substring`. Frontend nie stanowi zabezpieczenia danych.

**Zmiana:** `@Valid @RequestBody`, `@NotBlank`, długość nazwy zgodna z bazą (obecnie 60), wymagane enumy i data, dodatnia ilość oraz nieujemne wartości odżywcze z uzgodnionym zakresem. Używać nullable typów w requestach, aby odróżniać brak wartości od zera. Walidować również domenę i ograniczenia SQL. **Test:** błędny request daje 400 z błędami pól i nie zapisuje żadnego rekordu.

### B04 · P1 · Brak transakcji obejmującej cały zapis

[DietDayFacade.java:35](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/DietDayFacade.java:35), [FoodService.java:31](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/FoodService.java:31).

Dzień jest zapisywany przed pięcioma posiłkami, każdy zapis repozytorium może zatwierdzić się osobno. Błąd w środku pozostawia niekompletny dzień, którego ponowna inicjalizacja jest blokowana przez `exists`. Analogicznie zapis makro przed walidacją i zapisem produktu pozostawia osierocone lub częściowo zmienione dane.

**Zmiana:** granica transakcji na publicznych operacjach serwisów aplikacyjnych; wyjątek musi wycofać całość. Zapis agregatu zamiast ręcznych niezależnych zapisów. Mechanizm rollback opisuje [dokumentacja Spring](https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/rolling-back.html). **Test:** wymuszona awaria trzeciego zapisu nie pozostawia dnia ani posiłków; nieudana edycja nazwy nie zmienia makro.

### B05 · P1 · Równoległe żądania mogą utworzyć duplikaty

[DietDayFacade.java:36](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/DietDayFacade.java:36), [MealFoodService.java:89](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/MealFoodService.java:89), [migracja V12:2](/Users/dandez/Programowanie/well-eater-backend/src/main/resources/db/migration/V12__Add_indexes_to_the_most_searched_tables.sql:2).

`exists` → `save` nie chroni przed dwoma żądaniami naraz. Indeksy nie są unikalne. Dwa dni dla jednej daty skutkują dodatkowo tym, że frontend wybiera tylko jeden przez `find`.

**Zmiana:** nowe migracje z UNIQUE dla `(user_id, diet_date)` (przejściowo username), `(diet_day_id, type)` i, przy zachowaniu obecnej zasady jednego produktu na posiłek, `(meal_id, food_id)`. Najpierw wykryć i rozwiązać istniejące duplikaty. Konflikt mapować na 409 lub zwracać istniejący dzień dla idempotentnej inicjalizacji. **Test:** dwa jednoczesne żądania pozostawiają jeden kompletny dzień. Sama transakcja nie zastępuje UNIQUE.

### B06 · P2 · Wygaśnięty lub uszkodzony JWT nie ma kontrolowanej ścieżki błędu

[JwtAuthFilter.java:36](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/security/filter/JwtAuthFilter.java:36).

Parsowanie tokenu i pobranie użytkownika mogą rzucić wyjątek przed dalszym łańcuchem filtrów. Brakuje obsługi błędnego podpisu, formatu, wygaśnięcia i nieistniejącego użytkownika. Nie ma gwarantowanej odpowiedzi 401 zgodnej z kontraktem; końcowy status zależy też od obsługi dispatchu błędu.

**Zmiana:** kontrolowane odrzucenie tokenu, wyczyszczenie kontekstu i jednolite 401, bez ujawniania szczegółów kryptografii. Rozważyć standardową obsługę bearer JWT Spring Security. Parsować token i klucze bez wielokrotnego odtwarzania tych samych obiektów. **Test:** wygasły, uszkodzony, błędnie podpisany token i usunięty użytkownik.

### B07 · P2 · Osobisty endpoint jest objęty publiczną regułą wyszukiwania

[SecurityConfig.java:41](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/security/config/SecurityConfig.java:41), [FoodService.java:136](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/service/FoodService.java:136).

`/api/user/food/search/**` obejmuje `created-by-me`. Anonimowy request trafia do kodu dereferencjonującego principal, zamiast zostać jednoznacznie odrzucony na granicy autoryzacji. To błąd reguł i obsługi, **nie potwierdzony wyciek cudzych produktów**.

**Zmiana:** konkretna reguła prywatna przed publicznymi lub osobny `/api/me/products`; jawna lista publicznych endpointów. Kolejność reguł ma znaczenie — [Spring Security](https://docs.spring.io/spring-security/reference/servlet/authorization/authorize-http-requests.html). **Test:** anonimowy dostęp do katalogu działa, do własnych produktów daje 401; użytkownik nie ma dostępu do administracji.

### B08 · P2 · Pobranie produktu wczytuje kolekcję jego użyć

[FoodEntity.java:61](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/model/FoodEntity.java:61), [DietDayEntity.java:35](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/model/DietDayEntity.java:35).

EAGER na `FoodEntity.mealFoods` oznacza, że nawet publiczna strona wyników może inicjalizować historię użyć produktów. `@JsonIgnore` blokuje serializację, nie pobieranie z bazy. EAGER także na dniach i posiłkach zwiększa koszt odczytów. Dokładnej liczby zapytań i N+1 nie zmierzyłem.

**Zmiana:** LAZY, projekcje DTO dla wyszukiwarki, kontrolowany fetch dla szczegółów i agregacje dla statystyk. Wyłączyć OSIV po przeniesieniu mapowania do transakcyjnych odczytów. **Test:** liczba pobranych rekordów dla strony katalogu nie rośnie wraz z liczbą użyć produktu; pomiar SQL na reprezentatywnych danych.

### B09 · P2 · Nieograniczone parametry odczytów

[PageConfig.java:9](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/controller/PageConfig.java:9), [DietDayController.java:51](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/controller/DietDayController.java:51).

`size` trafia bezpośrednio do `PageRequest`, brak limitu długości zakresu dat. Duże publiczne zapytania w połączeniu z EAGER mogą kosztować dużo pamięci i czasu. Ujemne parametry nie mają spójnej walidacji. Sortowanie tylko po nazwie nie stabilizuje kolejności produktów o tej samej nazwie.

**Zmiana:** np. `size` 1–100, `page >= 0`, ograniczony zakres dat i tekstu, sortowanie `name, id`. Wartości limitów są propozycją do zatwierdzenia jako kontrakt produktu. **Test:** wartości graniczne, duże parametry, start po końcu i produkty o tej samej nazwie.

### B10 · P2 · Statusy błędów ukrywają rzeczywistą przyczynę

[MealController.java:32](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/controller/MealController.java:32), [DietDayController.java:32](/Users/dandez/Programowanie/well-eater-backend/src/main/java/pl/well_eater/controller/DietDayController.java:32).

Szerokie `catch (Exception)` zamienia brak zasobu, niedozwoloną operację i konflikt na 500 bez szczegółów. W innych miejscach zalogowany użytkownik bez prawa do zasobu dostaje 401. Nagłówki Location przy tworzeniu wskazują ścieżki inne niż kontrolery, a edycja ilości zwraca 201.

**Zmiana:** `@RestControllerAdvice`, spójny kontrakt błędów (np. ProblemDetail z kodem i błędami pól), 400/401/403/404/409/500, poprawne Location, 200 lub 204 po edycji. 404 zamiast 403 można świadomie stosować dla ukrycia istnienia cudzych zasobów. Logować nieoczekiwane błędy z request ID.

### B11 · P2 · Test przechodzi mimo niedziałającego schematu bazy

[application-test.yml:10](/Users/dandez/Programowanie/well-eater-backend/src/main/resources/application-test.yml:10), [application.yml:27](/Users/dandez/Programowanie/well-eater-backend/src/main/resources/application.yml:27), [WellEaterApplicationTests.java:7](/Users/dandez/Programowanie/well-eater-backend/src/test/java/pl/well_eater/WellEaterApplicationTests.java:7).

Profil testowy ustawia H2 przez `database-platform`, ale dziedziczy jawne `hibernate.dialect=MySQLDialect`. W wykonanym teście Hibernate generował `engine=InnoDB`, odrzucane przez H2. Jedyny test ładuje kontekst i nie sprawdza odczytu/zapisu; Flyway jest wyłączony.

**Zmiana:** usunąć konflikt ustawień. Testy integracyjne uruchamiać na jednorazowym MySQL z migracjami Flyway i `ddl-auto=validate`; test kontekstu uzupełnić prawdziwymi operacjami. **Test:** migracja pustej bazy i bazy w poprzedniej wersji, zapis i odczyt diety, rollback i ograniczenia UNIQUE.

### F01 · P1 · Główny layout wymusza szerokość desktopową

[App.css:2](/Users/dandez/Programowanie/well-eater-frontend/src/App.css:2), [DietDays.module.css:4](/Users/dandez/Programowanie/well-eater-frontend/src/components/diet/DietDays.module.css:4), [MyProductsContent.module.css:3](/Users/dandez/Programowanie/well-eater-frontend/src/components/my_products/MyProductsContent.module.css:3).

Kontener ma `width: 80rem` — zwykle 1280 px. Tydzień ma 115 kolumn z ręcznym pozycjonowaniem dni; produkty zawsze pięć kolumn. Dochodzą 40rem szerokości posiłku, 25rem wykresu, stałe wysokości kart i niełamana nawigacja. W CSS nie znalazłem media queries. Samo `width: 100%` kontenera nie naprawi dzieci.

**Zmiana:** przebudowa mobile-first opisana niżej. **Odbiór:** brak poziomego przewijania dokumentu przy 320, 375, 768, 1024 i 1440 px; osobny scroll tabeli dopuszczalny. Sprawdzić długie nazwy, 200% zoom i klawiaturę ekranową.

### F02 · P1 · „Anuluj” w dodawaniu produktu do posiłku jest submit buttonem

[AddFoodForm.jsx:156](/Users/dandez/Programowanie/well-eater-frontend/src/components/diet/dietDay/meal/AddFoodForm.jsx:156), [AddFoodForm.jsx:42](/Users/dandez/Programowanie/well-eater-frontend/src/components/diet/dietDay/meal/AddFoodForm.jsx:42).

Przycisk w formularzu bez `type="button"` ma domyślną semantykę submit. Handler zamknięcia nie anuluje zdarzenia domyślnego; kod należy poprawić, aby anulowanie nie mogło uruchomić zapisu. Dodatkowo „Zapisz” jest aktywne bez wybranego produktu, a handler odczytuje `selectedFood.id`, co wtedy rzuca wyjątek. Wpływ zamknięcia na submit wymaga testu komponentu w obecnej wersji React.

**Zmiana:** jawny typ anulowania, walidacja produktu i dodatniej ilości w handlerze, pending blokujący kolejne zapisy. **Test:** anulowanie nigdy nie wywołuje API; zapis bez wyboru nie rzuca wyjątku.

### F03 · P2 · Tydzień w stanie komponentu rozjeżdża się z adresem

[DietWeek.jsx:12](/Users/dandez/Programowanie/well-eater-frontend/src/pages/DietWeek.jsx:12).

`useState(data.currentMonday)` działa tylko przy montowaniu. Po przejściu A → B przyciskiem i powrocie historią przeglądarki do A loader zwraca A, ale stan może nadal wskazywać B. Kafelki filtrują dane A datami B i mogą wyglądać jak puste dni.

**Zmiana:** wyprowadzać aktualny tydzień z loadera/URL, bez jego drugiej kopii w stanie. To odpowiada zasadzie unikania redundantnego stanu w [dokumentacji React](https://react.dev/learn/choosing-the-state-structure). **Test:** wstecz/dalej oraz link „Moja Dieta” zawsze synchronizują adres, daty i zawartość.

### F04 · P2 · Wyszukiwanie może pokazać wynik starego zapytania

[ProductsView.jsx:16](/Users/dandez/Programowanie/well-eater-frontend/src/components/product_base/ProductsView.jsx:16), [AddFoodForm.jsx:19](/Users/dandez/Programowanie/well-eater-frontend/src/components/diet/dietDay/meal/AddFoodForm.jsx:19).

Każda zmiana tekstu odpala request bez anulowania lub kontroli kolejności. Opóźniona odpowiedź A może nadpisać nowsze B, także po wyczyszczeniu pola. Wyszukiwarka myli błąd sieci z brakiem wyników. Tekst jest wklejany do URL bez kodowania, więc `&` lub `#` zmieniają znaczenie zapytania.

**Zmiana:** wspólny hook/API wyszukiwania, debounce, AbortController lub identyfikator aktualnego requestu, `URLSearchParams`, rozdzielone stany loading/empty/error. **Test:** odpowiedzi w odwróconej kolejności i znaki specjalne.

### F05 · P2 · Walidacja produktu korzysta z poprzedniego stanu

[ProductForm.jsx:98](/Users/dandez/Programowanie/well-eater-frontend/src/components/my_products/ProductForm.jsx:98), [ProductForm.jsx:113](/Users/dandez/Programowanie/well-eater-frontend/src/components/my_products/ProductForm.jsx:113).

Po `setValidations` natychmiast wywoływane jest `validateForm`, które widzi poprzedni render. Przycisk zapisu może pozostawać aktywny po wpisaniu nieprawidłowej liczby lub nieaktywny po poprawieniu. `product !== undefined` uznaje także przekazane `null` za istniejący produkt. Handler submit nie sprawdza ponownie poprawności danych.

**Zmiana:** czysta funkcja walidacji bieżących wartości; `isValid` wyliczane zamiast przechowywane osobno; touched do komunikatów; walidacja przed requestem. Nie trzeba do tego od razu biblioteki formularzy. **Test:** zmiana poprawnej wartości na ujemną, poprawienie ostatniego pola, spacje w nazwie, edycja istniejącego produktu.

### F06 · P2 · `/auth` pokazuje rejestrację, ale wysyła logowanie

[AuthForm.jsx:25](/Users/dandez/Programowanie/well-eater-frontend/src/components/AuthForm.jsx:25), [Authentication.jsx:15](/Users/dandez/Programowanie/well-eater-frontend/src/pages/Authentication.jsx:15).

Bez parametru `action` UI traktuje tryb jako signup, natomiast akcja domyślnie przyjmuje login. Taki adres jest właśnie celem przekierowania chronionych loaderów.

**Zmiana:** jeden parser trybu z domyślnym login użyty w UI i action, albo osobne trasy. **Test:** `/auth`, `?action=login`, `?action=signup` oraz błędny parametr.

### F07 · P2 · Poprzednia sesja może wylogować nową

[Root.jsx:22](/Users/dandez/Programowanie/well-eater-frontend/src/pages/Root.jsx:22), [auth.js:35](/Users/dandez/Programowanie/well-eater-frontend/src/util/auth.js:35).

Efekt ustawia timer bez cleanup. Po wylogowaniu i ponownym zalogowaniu poprzedni timer nadal istnieje i może zakończyć nową sesję. Dodatkowo `checkAuthLoader` przepuszcza truthy string `EXPIRED`, więc chronione loadery mogą wysłać `Bearer EXPIRED`, zanim efekt roota obsłuży wylogowanie. Termin sesji jest ręcznie kopiowany jako 12 godzin, zamiast pochodzić z odpowiedzi serwera.

**Zmiana:** cleanup timerów, jednolity model sesji, brak tokenu dla wygasłej sesji, expiresAt z backendu, centralne 401. **Test:** fake timers, login → logout → login oraz ponowne otwarcie aplikacji po wygaśnięciu.

### F08 · P2 · Zapis i błędy API nie mają spójnej obsługi w UI

[MealContent.jsx:26](/Users/dandez/Programowanie/well-eater-frontend/src/components/diet/dietDay/meal/MealContent.jsx:26), [ProductForm.jsx:67](/Users/dandez/Programowanie/well-eater-frontend/src/components/my_products/ProductForm.jsx:67).

Mutacje często kończą błędy wyłącznie `console.error`; użytkownik nie wie, czy zapis się udał. Własne produkty wymagają `window.location.reload()`, tracąc stan listy. Brakuje wspólnego pending i ochrony przed wielokrotnym wysłaniem.

**Zmiana:** jeden klient HTTP zachowujący status odpowiedzi, błędy przy formularzu, loading i blokada zapisu. Po mutacji rewalidacja danych zamiast reload całej strony. W pierwszym etapie wykorzystać obecne loadery/actions/fetcher React Router; osobną bibliotekę cache wprowadzać tylko przy uzasadnionej potrzebie.

### F09 · P2 · Wybór produktu i modale nie obsługują pełnej nawigacji klawiaturą

[ProductsView.jsx:71](/Users/dandez/Programowanie/well-eater-frontend/src/components/product_base/ProductsView.jsx:71), [MealContent.jsx:176](/Users/dandez/Programowanie/well-eater-frontend/src/components/diet/dietDay/meal/MealContent.jsx:176).

Klikalny `li` nie jest standardowym kontrolkiem klawiaturowym. Modale są zwykłymi divami bez semantyki dialogu, zarządzania fokusem i Escape. Część etykiet formularzy nie wskazuje inputów. Dialogi nie ograniczają wysokości do viewportu, co grozi niedostępnymi przyciskami na niskim ekranie.

**Zmiana:** button w li albo poprawny combobox; wspólny Dialog z tytułem, fokusem, powrotem fokusu i Escape; powiązane label/id, opisowe nazwy ikon i przycisków. Wzorzec: [WAI-ARIA Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). **Test:** pełny przepływ samą klawiaturą i przewijanie dialogu na małym ekranie.

## Pozostałe ryzyka i porządki

- **Bezpieczeństwo:** CORS dopuszcza dowolny origin z credentials, a konfiguracja włącza HTTP Basic obok JWT przy wyłączonym CSRF. Dla modelu bearer-only ograniczyć originy i wyłączyć nieużywane Basic. Jeżeli wybierzesz sesję cookie, zaprojektować CSRF, SameSite, Secure i HttpOnly razem. Samo przechowywanie tokenu w localStorage zwiększa skutki XSS, ale w review nie potwierdziłem XSS. Role z localStorage mogą sterować widocznością UI; nie są zabezpieczeniem. Backend już sprawdza właściciela dnia, posiłku i produktu — zachować i objąć testami dwóch kont.
- **Konfiguracja:** produkcja powinna wymagać jawnych danych bazy zamiast fallbacków root/rootroot; osobne profile lokalne, testowe i produkcyjne. Klucz publiczny JWT nie jest sekretem. Klucz prywatny jest pobierany ze środowiska. Dodać konfigurację testowego klucza oraz czytelne instrukcje lokalnego startu, bez kopiowania kluczy produkcyjnych.
- **Katalog:** filtry kategorii i typu nie stosują `toDelete=false`, choć wyszukiwanie tekstowe tak. Ujednolicić widoczność archiwalnych produktów i blokadę nowych dodań, zachowując dostęp historii do snapshotu.
- **Kontrakt API:** zwracanie `FoodEntity` ujawnia m.in. `addedBy` w publicznym katalogu oraz wiąże odpowiedź z JPA. Ustalić, czy autor ma być publiczny, i zastosować jawne DTO. Uprościć zagnieżdżenie `stats.stats` oraz własny paginowany response zamiast przypadkowego kształtu `Page`.
- **Model danych:** powiązania użytkownika przez username zastąpić stabilnym user ID i FK; `system` zamodelować jawnie jako źródło produktu. Spójne nullability w migracjach i encjach; obecnie np. unit i diet_day_id są w SQL słabsze niż model. Dla współbieżnych edycji rozważyć `@Version` i 409 przy konflikcie.
- **Obliczenia:** regułę zaokrąglania stosować na końcu agregacji, nie po każdej pozycji. Zdefiniować precyzję i ewentualnie DECIMAL/BigDecimal. Opisać, czy średnia dzieli przez dni aktywne czy wszystkie dni zakresu; pusty zakres obsłużyć jawnie. `areAllMeanDataZero` w DietDaysSummary sprawdza białko dwa razy, pomijając kcal.
- **Daty:** jawna reprezentacja daty kalendarzowej; `new Date('YYYY-MM-DD')` i lokalne gettery wymagają testów różnych stref oraz DST. Nie przestawiać całej logiki dat bez takich testów.
- **Jakość:** brak testów frontendu, jedynie contextLoads backendu. W repozytoriach nie znalazłem pipeline CI ani konfiguracji kontenerowego środowiska. README frontendu to dwa wiersze, backend nie opisuje kompletu zmiennych i kluczy. Brak dowodu konfiguracji monitoringu, backupów i wdrożeń poza repozytoriami — należy je sprawdzić osobno.
- **Zależności:** inwentaryzacja pokazuje React 18, Vite 5, Spring Boot 3.3.1, JJWT 0.11.5. Zaplanować audyt podatności i wspieranych wersji, aktualizować w osobnych PR-ach z testami. Wiek wersji sam w sobie nie jest dowodem konkretnej podatności.

## Docelowa struktura frontendu

```text
src/
  app/
    router.jsx
    App.jsx
    layouts/AppLayout.jsx
    styles/tokens.css
    styles/global.css
  features/
    auth/
      api.js
      session.js
      routes/
      components/
    diet/
      api.js
      routes/
      components/
      model/                 # daty i reguły prezentacji diety
    products/
      api.js
      routes/
      components/            # wyszukiwarka i formularz produktu
    admin/
      api.js
      routes/
      components/
  shared/
    api/client.js
    ui/                      # Button, Dialog, Field, Pagination, AsyncState
    lib/                     # wyłącznie faktycznie współdzielone funkcje
  test/
    setup.js
    fixtures/
```

Testy komponentów obok implementacji; E2E w katalogu głównym `e2e/`. CSS Modules obok komponentów. Przy obecnej skali nie tworzyć wszystkich pustych katalogów ani barrel exports automatycznie.

Zależności: `app → features → shared`; shared nie importuje funkcji biznesowych. Admin może korzystać z jawnie udostępnionego formularza produktów, ale nie importować transportu HTTP z komponentu strony. Obecny import `searchFoodBySubstring` z ProductsView jest przykładem takiego sprzężenia. Przenieść funkcję do `features/products/api.js`.

TypeScript rekomenduję etapowo: klient API, typy odpowiedzi, daty i formularze, potem widoki. Nie łączyć pełnej konwersji TS z naprawą danych lub redesignem. Jeśli pozostajesz przy JS, wprowadzić JSDoc/checkJs lub PropTypes i spójną konfigurację lint. CSS Modules są wystarczające; zmiana na Tailwind nie jest warunkiem jakości.

## Docelowa struktura backendu

```text
pl.well_eater/
  identity/
    api/                     # auth controller, request/response
    application/             # rejestracja i operacje sesji
    persistence/             # użytkownik i repository
  catalog/
    api/
    application/             # tworzenie, wersjonowanie, archiwizacja
    domain/                  # reguły produktu i wartości odżywcze
    persistence/
  diary/
    api/
    application/             # dzień, posiłek, pozycja, podsumowanie
    domain/
    persistence/
  security/                  # filtry, principal, konfiguracja
  shared/
    error/                   # jednolity handler błędów
    config/
```

Podział według katalogu, dziennika i tożsamości utrzymuje jedną funkcję w jednym miejscu. Dzisiejszy podział controller/service/repository sam w sobie nie jest błędem, ale wraz z rozwojem rozprasza zmiany funkcji po całym repozytorium. W mniejszych modułach można początkowo zachować płaski pakiet zamiast czterech podpakietów.

Kontroler odpowiada za HTTP i walidację requestu. Serwis aplikacyjny wykonuje cały przypadek użycia w transakcji. Reguły domeny obejmują ilości, niezmienność historii i dostęp. Repository odpowiada za odczyty/zapisy. Mapper mapuje DTO i nie inicjuje nowych zapisów. Nie tworzyć interfejsu dla każdej klasy ani osobnego modelu domenowego tylko dla zgodności z diagramem.

Rozdzielić obecny MealFoodService: operacje pozycji, mapowanie i obliczenia makro mają różne odpowiedzialności. Uprościć DietDayFacade: jeden przebieg po dniach zamiast ponownego wyszukiwania encji dla każdego DTO, jedno liczenie statystyk zamiast powielania.

## Responsywność: konkretna przebudowa

1. AppLayout: `width: 100%`, `max-width: 80rem`, wyśrodkowanie i responsywny padding; `min-width: 0` na dzieciach flex/grid. Globalne obrazki `max-width: 100%; height: auto`.
2. Tydzień i produkty: zwykły grid `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`, bez ręcznych numerów kolumn i klas pozycji dla dnia. Renderować konfigurację dni przez map. Warianty 1/2/3/4 kolumn wynikać mają z treści i dostępnej szerokości.
3. Poszczególne karty: naturalna wysokość, łamanie długich nazw, brak `width: 14rem` na przyciskach wymuszających rozmiar. Jeśli potrzebna równa wysokość, osiągać ją gridem, nie ucinaniem treści.
4. Nawigacja: na małych ekranach zwijana z dostępnym przyciskiem albo zawijana; desktop zachowuje pełne menu. Statystyki posiłku przechodzą do gridu 2×2, a nagłówki mogą się zawijać.
5. Wykres: kontener płynny z max-width i aspect-ratio, bez sztywnego 25rem; opis i wartości pozostają dostępne tekstowo.
6. Dialog: szerokość ograniczona viewportem, `max-height: calc(100dvh - 2rem)`, `overflow-y: auto`, margines od krawędzi, dostępne zamknięcie. Sprawdzić telefon poziomo i klawiaturę ekranową.
7. Tabela administracyjna: kontener z własnym poziomym przewijaniem lub uproszczone karty na telefonie. Nie ukrywać istotnych danych bez alternatywy.

Nie skalować całej aplikacji `transform: scale` ani nie maskować błędów `overflow-x: hidden`. Breakpointy dobierać po testach realnej zawartości.

## Plan wdrażania w małych PR-ach

1. **Wiarygodne środowisko i baza jakości.** Uporządkować profil testowy, uruchomić MySQL w testach integracyjnych, dokumentację startu, konfigurację przykładową i CI. Frontend: lint z sensownymi regułami, build oraz szkielet testów. Odbiór: świeży checkout uruchamia się według README; CI wykonuje prawdziwy zapis/odczyt i Flyway.
2. **Integralność danych.** Testy reprodukujące B01–B05, walidacja, transakcje, snapshot/wersja produktu, archiwizacja i UNIQUE. Osobne migracje dodające nowe pola, backfill, zmiana kodu, dopiero później usuwanie starych pól. Snapshot starych wpisów można odtworzyć wyłącznie z obecnych danych — dawnych wartości już utraconych nie da się odzyskać samą migracją. Odbiór: historia stabilna, rollback i współbieżność sprawdzone.
3. **Sesja i kontrakt API.** B06–B10, DTO, błędy i klient HTTP, timer, spójny auth. Odbiór: testy dwóch kont, anonima i administratora, błędnych tokenów oraz kontrolowanych błędów w formularzach.
4. **Błędy interakcji.** F02–F06: formularze, tydzień z URL, wyszukiwanie, rewalidacja. Odbiór: testy anulowania, opóźnionych odpowiedzi, walidacji i historii przeglądarki.
5. **Responsywność i dostępność.** Wspólne UI, layout i migracja widoków kolejno: logowanie → katalog → tydzień → dzień/posiłek → własne produkty → admin. Odbiór: uzgodnione viewporty, zoom, klawiatura, dialogi i długie nazwy.
6. **Porządek modułów i typowanie.** Przenoszenie funkcja po funkcji bez zmiany zachowania; oddzielne PR-y od redesignu. Odbiór: brak importów transportu z UI, poprawny lint, testy i build; stopniowe typowanie kontraktów.
7. **Odczyty i gotowość operacyjna.** Projekcje, pomiar SQL, optymalizacja statystyk i dopiero zmierzonych wąskich gardeł. Audyt zależności, logi z request ID, health/readiness, metryki błędów i opóźnień, limitowanie logowania, backup z próbą odtworzenia, staging i rollback. Odbiór: wdrożenie ze świeżej bazy i aktualizacja istniejącej bazy sprawdzone, odtworzenie backupu udokumentowane.

## Minimalne testy chroniące refaktoryzację

- Backend integracyjnie: użytkownik A nie czyta ani nie edytuje diety B; role administratora; anonimowe i uwierzytelnione wyszukiwanie; wygaśnięcie tokenu; ujemna ilość; niekompletny request; rollback; dwa jednoczesne tworzenia dnia; archiwizacja i zmiana produktu nie zmieniają historii.
- Backend jednostkowo: sumy makro, precyzja, pusta dieta i definicja średniej. Nie mockować całego JPA zamiast testów rzeczywistych ograniczeń bazy.
- Frontend komponentowo: anulowanie bez requestu, submit bez wyboru produktu, bieżąca walidacja, stan pending, odpowiedzi wyszukiwania w odwrotnej kolejności, wyświetlenie błędu API, timer sesji.
- E2E: rejestracja → logowanie → utworzenie dnia → dodanie/edycja/usunięcie pozycji → kontrola statystyk; historia przeglądarki; desktop i telefon; klawiatura w dialogach. Fixture ze zbyt długimi nazwami i wieloma wynikami.

Rekomendowany pierwszy etap prac to wiarygodne testy i ochrona danych, z osobnym małym PR-em naprawiającym formularz dodawania. Następnie przebudowa layoutu. Taka kolejność daje widoczną poprawę, a jednocześnie ogranicza ryzyko utraty historii podczas dalszego rozwoju.
