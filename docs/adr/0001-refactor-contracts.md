# ADR 0001: kontrakty pierwszego etapu refaktoryzacji

Data: 2026-10-21. Status: przyjęty do realizacji w T06–T27. W kodzie backendu 2.0 działają część „Błędy HTTP” (T06) oraz reguły danych wejściowych (T07, T08); pozostałe opisują stan docelowy.

## Kontekst

Katalog produktów jest współdzielony. Dzisiejsza edycja i usunięcie produktu mogą zmieniać historyczne diety. Frontend potrzebuje jednolitego formatu błędów i terminu sesji. Decyzje poniżej są wspólnym kontraktem obu repozytoriów. Źródłem prawdy jest ten dokument w repozytorium frontendowym; zmiana backendu odwołuje się do jego wersji/commitu. Przykłady: [JSON](../contracts/t01-examples.json).

## Decyzje

### Historia posiłków

Pozycja posiłku zapisuje snapshot nazwy, kategorii, typu, jednostki i makro na 100 g lub 100 ml w chwili dodania. foodId pozostaje referencją do katalogu, mealFoodId identyfikuje wpis dziennika. DTO zachowuje obecne pola name, category, foodType, unit, amount, macros. Wszystkie te dane opisowe pochodzą ze snapshotu. Edycja katalogu wpływa wyłącznie na przyszłe dodania. Edycja ilości istniejącej pozycji korzysta z jej snapshotu; nie odświeża go z katalogu.

amount musi być dodatnie; makro nieujemne. Brak liczby w request nie oznacza zera. Nazwa po trim ma 1–60 znaków. Wymagane są enumy i data; data mieści się w latach 1000–9999 (zakres typu DATE w bazie), a enum podany jako numer to MALFORMED_REQUEST. Kody pól: REQUIRED, TOO_SHORT, TOO_LONG, TOO_LARGE, POSITIVE_REQUIRED, NOT_NEGATIVE_REQUIRED, INVALID. Limity dodatkowe można wprowadzić później jako jawne zmiany kontraktu.

Sumujemy niezaokrąglone wartości pozycji, wynik odpowiedzi zaokrąglamy do dwóch miejsc, HALF_UP. Frontend może prezentować podgląd, ale backend jest źródłem sum. Średnia obejmuje utworzone dni, także puste; UI nazywa ją „średnią na aktywny dzień”. Pusty zakres zwraca zera, bez dzielenia przez zero. Nie zmieniamy w tej serii kształtu stats.stats.

Migracja: nowe nullable pola → backfill → zapis i odczyt snapshotów → zatrzymanie starych wersji zapisujących → końcowy backfill → NOT NULL. Backfill kopiuje dostępne obecnie dane, nie odtwarza utraconych dawnych wartości. Po wymuszeniu NOT NULL rollback wymaga wersji zapisującej snapshot.

### Archiwizacja

archived jest niezależnym statusem od toDelete (zgłoszenia do moderacji). Zgłoszenie nie niszczy historii. Zachowujemy obecne wykluczanie zgłoszeń z listy dostępnych produktów i ujednolicamy je dla wszystkich filtrów. Administrator może odrzucić zgłoszenie lub zarchiwizować produkt. Archiwizacja jest idempotentna: ponowienie daje 204. Nie usuwamy rekordów produktu ani jego historycznych użyć.

Dotychczasowy DELETE /api/admin/food/delete/{foodId} wykonuje archiwizację i zwraca 204 bez body. Nieistniejący identyfikator daje 404. Nowe dodanie produktu archived lub toDelete do posiłku daje 409 PRODUCT_UNAVAILABLE; stare pozycje pozostają czytelne i edytowalne ilościowo. Zmiana, zgłoszenie lub przywrócenie produktu archived także daje 409 PRODUCT_UNAVAILABLE; nadal można go odczytać po identyfikatorze. Kontrola statusu i zapis odbywają się w jednej transakcji; implementacja musi uwzględnić równoległą archiwizację.

Odpowiedź produktu nie zawiera addedBy, bo to nazwa konta autora; pole usunięto po N19, frontend go nie używał. Odpowiedź może otrzymać addytywne archived; nie zmieniamy istniejącej paginacji ani nazw pól. Status moderacji nie jest ujawniany publicznie w tej serii. Przywracanie archiwum pozostaje poza zakresem.

### Błędy HTTP

Content-Type: application/problem+json. Pola: type (na razie about:blank), title, status, detail, instance (ścieżka bez query), code, requestId oraz fieldErrors (zawsze tablica obiektów field/code/message). Żadnych stack trace, tokenów, haseł ani odrzuconych wartości. requestId generuje serwer; pojawia się też w logach i nagłówku X-Request-ID. Walidacja może zwrócić wiele błędów; klient nie zakłada ich kolejności. Klient podejmuje decyzje po status i code, a komunikaty lokalizuje po kodzie; detail jest bezpiecznym opisem pomocniczym.

- 400 VALIDATION_FAILED: niepoprawne dane; MALFORMED_REQUEST: nieczytelny JSON, niepoprawny typ/enum lub brak parametru. Ten sam kod mają inne odrzucone żądania, np. 405 i 415, z właściwym statusem HTTP.
- 401 AUTHENTICATION_REQUIRED: brak sesji; INVALID_TOKEN: nieważny, wygasły lub uszkodzony bearer. Bez ujawniania przyczyny kryptograficznej. Nagłówek WWW-Authenticate: Bearer.
- 403 ACCESS_DENIED: brak roli do operacji administracyjnej.
- 404 RESOURCE_NOT_FOUND: brak zasobu albo cudzy dzień/posiłek/produkt przy próbie niedozwolonej modyfikacji. Nie ujawniamy jego istnienia.
- 409 RESOURCE_CONFLICT: duplikat dnia lub produktu w posiłku; CONCURRENT_CHANGE: ten sam wpis zmieniło lub usunęło równoczesne żądanie; USERNAME_TAKEN: zajęty lub zastrzeżony login; PRODUCT_UNAVAILABLE: archiwalny/zgłoszony produkt.
- 429 TOO_MANY_ATTEMPTS: zbyt wiele nieudanych logowań (N12); czas oczekiwania w sekundach podaje nagłówek Retry-After.
- 500 INTERNAL_ERROR: nieoczekiwany błąd, ogólny komunikat i requestId.

Limity odczytów (T18), po przekroczeniu 400 VALIDATION_FAILED: strona do 100 pozycji, zakres dat do 31 dni włącznie z końcami, szukany tekst do 60 znaków. Koniec zakresu przed początkiem to także 400.

Błędne logowanie przed przekroczeniem limitu zawsze daje 401 INVALID_CREDENTIALS bez rozróżniania nieistniejącego konta i hasła. Konflikt rejestracji przechodzi z obecnego 400 na 409; frontend w okresie migracji rozumie oba statusy.

Nowe konto (N11): nazwa po trim ma 5–50 znaków i jest zapisywana małymi literami, hasło ma co najmniej 8 znaków i najwyżej 72 bajty UTF-8. Logowanie nie sprawdza tych limitów, bo starsze konta mogą ich nie spełniać.

### Sesja

Pozostaje Authorization: Bearer, bez sesji cookie i bez HTTP Basic. Rola z localStorage steruje prezentacją, a uprawnienia weryfikuje backend. Login zachowuje token i roles; dodaje expiresAt jako string ISO 8601 UTC odpowiadający dokładnie claimowi exp JWT. Backend nie przyjmuje terminu sesji od klienta. Nie dodajemy refresh tokenów.

Frontend traktuje wygasłą sesję jako brak tokenu, usuwa timer poprzedniej sesji i centralnie obsługuje 401. Publiczne odczyty nie muszą wysyłać Authorization. Wylogowanie usuwa lokalną sesję; wydany JWT pozostaje ważny do exp.

Zmiana hasła i usunięcie konta (N19) unieważniają wszystkie wcześniejsze tokeny konta: claim key musi być równy users.session_key, a konta i tokeny sprzed wersji 2.0 nie mają żadnego z nich. Dzięki temu stary token nie otworzy też nowego konta o tej samej nazwie.

### Konto

Obie operacje wymagają currentPassword. Błędne hasło to 400 VALIDATION_FAILED z polem currentPassword i kodem INVALID, a nie 401, które oznacza koniec sesji. Próby liczą się do limitu logowań (429).

- POST /api/user/account/change-password {currentPassword, newPassword}: 200 z tym samym kształtem co logowanie; nowe hasło podlega regułom rejestracji.
- POST /api/user/account/delete {currentPassword}: 204. Usuwa konto, dni, posiłki i pozycje. Dodane produkty zostają we wspólnej bazie z autorem system. Konto administratora: 403 ACCESS_DENIED.

### Kompatybilność i kolejność

Najpierw T06–T18 w backendzie, następnie integracja FE T19–T27. Obecne sukcesy zachowują kształt; expiresAt i archived są addytywne. Wyjątki: edycja ilości zwraca 200 z dotychczasowym DTO zamiast 201, a błędy przechodzą na opisany kontrakt. Location wskazuje istniejącą trasę odczytu. Tworzenie daje 201, usunięcie/archiwizacja 204. Przejściowo klient obsługuje też stare puste/tekstowe błędy i brak expiresAt (dotychczasowy fallback); fallback usuwa się po zakończeniu migracji.

Nie zmieniamy ścieżek API, paginacji ani stats.stats podczas tych napraw. Reguły powyżej mają testy backendu, a frontend używa tych samych przykładów jako fixtures. Zmiana kontraktu aktualizuje ADR, JSON i testy obu stron.

## Kryterium ukończenia T01

Opisane są: niezmienność historii, odrębność moderacji i archiwum, błędy pól i statusy, expiresAt, kompatybilność oraz kolejność migracji. JSON zawiera przykłady sukcesów i błędów; sprawdzono jego składnię. Implementacja należy do kolejnych tasków.
