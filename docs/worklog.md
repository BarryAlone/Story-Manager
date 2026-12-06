# Rejestr zmian

## 2026-12-06 — Backendowy fundament `Dotyczy`

- Zakres: projektowe linki kontekstowe z notatek i zadań do postaci, rozdziałów oraz elementów świata, wspólny rejestr celów, synchronizacja, wyszukiwanie, backlinki, filtry list i cleanup.
- Wynik: sześć chronionych tras zwraca wyłącznie bezpośrednie linki w zakresie właściciela; pełny zestaw celów jest synchronizowany atomowo, listy zachowują dotychczasowe sortowanie, a usunięcie źródła, celu, kategorii świata lub projektu sprząta polimorficzne rekordy. Frontend i wydarzenia pozostają poza etapem.
- Testy: testy mechanizmu oraz regresja notatek, zadań, postaci, rozdziałów, elementów świata i autoryzacji — 80 testów i 619 asercji; pełny PHPUnit — 267 testów i 1884 asercje. Zmienione pliki przechodzą Pint, ścisłą walidację Composera i kontrolę sześciu tras z `auth:sanctum`; pełna kontrola Pinta nadal wskazuje wcześniejsze formatowanie niezmienianych plików.
- Uwagi: nie uruchamiano migracji na lokalnej bazie deweloperskiej ani kontroli frontendu, ponieważ frontend nie został zmieniony.

## 2026-12-05 — Panel szczegółów notatek i zadań

- Zakres: wspólny prawy panel dostępny z listy, galerii i boardu przez przycisk dzielony, stan panelu w URL, regulowana szerokość, responsywny fallback, kompaktowe nagłówki kolekcji oraz stabilizacja edytorów i danych przykładowych.
- Wynik: pełne strony pozostały domyślną akcją, panel używa istniejących edytorów i wspólnej kolejki autosave z obowiązkowym `flush()` przed zmianą kontekstu, a historia przeglądarki i odświeżenie odtwarzają wybrany element. TinyMCE zachowuje własny stan i historię undo bez zwrotnego podstawiania HTML-a po zapisie, cykl `dirty` / `saving` / `saved` działa poprawnie także w React StrictMode, a ponowne seedowanie aktualizuje przykładowe rekordy zamiast naruszać unikalność użytkownika lub je dublować.
- Testy: lint i build React SPA, testy modułu notatek i zadań (21 testów, 204 asercje), pełny PHPUnit (256 testów, 1773 asercje), Pint, dwukrotne seedowanie na tymczasowej bazie SQLite z kontrolą liczby rekordów oraz `git diff --check` zakończone powodzeniem; build nadal zgłasza znane ostrzeżenie o chunku większym niż 500 kB.

Kolejne wpisy należy dodawać na początku pliku według układu: data, zakres, wynik i testy.

## 2026-12-03 — Przypomnienia o terminach zadań

- Zakres: flaga przypomnienia zależna od terminu, chroniony endpoint aktywnych przypomnień projektu, przełącznik w dokumencie zadania oraz globalny dzwonek i komunikat najpilniejszego terminu.
- Wynik: niewykonane zadania pojawiają się od siedmiu dni przed terminem lub po jego przekroczeniu; licznik i lista są aktualizowane po istotnych mutacjach oraz po powrocie do karty, bez pollingu i mieszania danych projektów. Przypomnienie można przełączyć w szczegółach, bezpośrednio na karcie boardu, klikalnym dzwonkiem przed kalendarzem na liście oraz z menu wiersza.
- Testy: testy przypomnień, notatek i zadań, pełny PHPUnit, Pint, ścisła walidacja Composera, lint i build React SPA, kontrola tras oraz `git diff --check`.

## 2026-12-02 — Rozszerzalne kolumny listy notatek

- Zakres: menu dodawania kolumn w nagłówku tabeli, projektowa preferencja widoczności oraz pierwsza kolumna relacyjna „Zadania”.
- Wynik: kolumnę można pokazać także przy braku wcześniejszych powiązań. Kliknięcie komórki otwiera listę wybranych oraz dostępnych zadań, pozwala przejść do szczegółów i zmieniać powiązanie akcjami `+`/`−`. Ten sam selektor „Wybrane” i „Wybierz więcej” jest współdzielony przez tabelę oraz szczegóły notatki. Relacja wiele-do-wielu pozwala użyć jednego zadania w kilku notatkach, a szczegóły zadania pokazują wszystkie powiązane notatki. Tabele mają jedną wspólną kolumnę nagłówka i akcji, wybór wierszy znajduje się poza ich obramowaniem, a przypinanie jest dostępne bezpośrednio przy nazwie. Cztery etapy zadań otrzymały spójne, lekkie oznaczenia kolorystyczne w tabelach, notatkach, szczegółach i boardzie. Lista zadań pozwala zmieniać termin bez otwierania dokumentu, a komórka notatek rozwija pełną listę powiązań. Board nie powiela nazwy statusu na każdej karcie, a kolumna zadań notatki wykorzystuje całą dostępną szerokość przed pokazaniem licznika `+N`. Tytuły notatek i zadań są edytowane bezpośrednio w tabeli, a osobna kontekstowa akcja otwiera pełny dokument. Rejestr typów kolumn stanowi punkt rozszerzenia dla kolejnych encji bez zmiany obecnego API.
- Testy: testy notatek, zadań i migracji — 17 testów i 172 asercje; pełny PHPUnit — 251 testów i 1730 asercji; Pint, lint i build React SPA oraz `git diff --check` zakończone powodzeniem. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-12-01 — Chronologia i akcje zbiorcze list

- Zakres: kolejność notatek i zadań od najstarszych, przypinanie bez utraty naturalnej pozycji, dyskretny wybór wielu wierszy oraz zbiorcze przypinanie i usuwanie.
- Wynik: stan zadania znajduje się bezpośrednio po nazwie i pozostaje rozwijanym, ale wizualnie uproszczonym polem; checkboxy pojawiają się kontekstowo w osobnej kolumnie listy, a board i galeria zachowują dotychczasowe interakcje.
- Testy: testy notatek, zadań i migracji — 17 testów i 158 asercji; pełny PHPUnit — 251 testów i 1716 asercji; lint i build React SPA oraz `git diff --check` zakończone powodzeniem. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-12-01 — Etapy zadań projektu

- Zakres: projektowy katalog statusów, migracja istniejących zadań, synchronizacja daty wykonania oraz przełączenie tabeli, boardu i dokumentu zadania na cztery etapy MVP.
- Wynik: zadania korzystają ze statusów „Nierozpoczęte”, „Następne”, „W trakcie” i „Wykonane”; board buduje z nich kolumny, a model rozróżnia kategorie `to_do`, `in_progress` i `completed` bez udostępniania jeszcze zarządzania katalogiem.
- Testy: testy notatek, zadań i migracji — 15 testów i 143 asercje; pełny PHPUnit — 249 testów i 1701 asercji; lint i build React SPA zakończone powodzeniem. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-12-01 — Dokumenty zadań i dwa przepływy tworzenia

- Zakres: osobna trasa i dokument zadania, częściowy autosave tytułu, treści, terminu i notatki, przejścia między relacjami oraz pełne i szybkie tworzenie w tabelach, galerii i boardzie.
- Wynik: zadanie można otworzyć z tabeli, boardu albo chipa notatki, zmienić jego stan i relację z notatką oraz wrócić do zapamiętanego widoku kolekcji. Główne przyciski tworzą dokumenty z fokusem na tytule, a kompaktowe formularze `Enter`/`Escape` pozostawiają użytkownika w bieżącym widoku.
- Testy: lint i build React SPA zakończone powodzeniem; testy notatek i zadań — 13 testów i 117 asercji; pełny PHPUnit — 247 testów i 1675 asercji; `git diff --check` bez błędów. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-27 — Wspólny layout kolekcji notatek i zadań

- Zakres: wspólny pasek wyszukiwania i przełącznik tras, osobne paski kolekcji, lista i galeria notatek, tabela i board zadań oraz bezpieczne preferencje widoków w `localStorage`.
- Wynik: `/notes`, `/tasks` i `/notes/:noteId` korzystają ze wspólnego layoutu, wyszukiwanie obejmuje wyłącznie aktywny typ danych, a lokalnie zapamiętane widoki nie są resetowane przy przełączaniu ani odświeżeniu. Widok zadań zachowuje filtry, tworzenie, wykonanie, ponowne otwarcie, terminy, kolejność i powiązania z notatkami.
- Testy: lint i build React SPA zakończone powodzeniem; testy notatek i zadań — 13 testów i 117 asercji; pełny PHPUnit — 247 testów i 1675 asercji; `git diff --check` bez błędów. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-26 — Zadania powiązane z notatkami w SPA

- Zakres: collection-first widoki listy i galerii, osobna trasa dokumentu oraz kompaktowa właściwość relacyjna zadań z tworzeniem, podłączaniem i odłączaniem.
- Wynik: kolekcja nie montuje już bocznej listy ani stałego edytora; bezpośredni URL pobiera pojedynczą notatkę z obsługą błędu, a tworzenie przechodzi od razu do dokumentu. Zadania są prezentowane jako chipy z responsywnym `+N`, globalny widok „Zadania” i kolekcja używają jednego pobrania, a przypinanie notatki jest dostępne jako ikona w nagłówku dokumentu.
- Testy: lint i build React SPA zakończone powodzeniem; testy notatek i zadań — 13 testów i 117 asercji; pełny PHPUnit — 247 testów i 1675 asercji; `git diff --check` bez błędów. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-24 — Pełnoprawne zadania projektu

- Zakres: migracja poprzednich wpisów checklisty do `project_tasks`, relacja zadania z opcjonalną notatką, nowy chroniony kontrakt API oraz przełączenie istniejącego widoku „Do zrobienia” na tytuły i endpointy zadań.
- Wynik: zadanie ma tytuł, opcjonalną sanityzowaną treść HTML, termin, stan i stabilną kolejność; może istnieć samodzielnie lub należeć do notatki tego samego projektu. Usunięcie notatki odłącza zadania, a migracja zachowuje dotychczasową krótką treść jako tytuł.
- Testy: test migracji oraz testy notatek i zadań — 13 testów i 117 asercji; regresja z rozdziałami i autoryzacją — 56 testów i 516 asercji; pełny PHPUnit — 247 testów i 1675 asercji. Lint i build React SPA, Pint, ścisła walidacja Composera, kontrola tras oraz `git diff --check` zakończone powodzeniem.

## 2026-11-21 — Notatki projektu i checklista w React SPA

- Zakres: nawigacja modułu, widoki listy i boardu, uproszczony edytor TinyMCE z częściowym autosave oraz wspólna checklista projektu z terminami, filtrowaniem, ukończeniem i kolejnością.
- Wynik: notatki są tworzone, wyszukiwane, przypinane i usuwane bez przeładowania, a bezpieczne przejścia kończą bieżący zapis i ignorują odpowiedzi poprzedniego projektu. Checklista aktualizuje aktywne i wykonane zadania lokalnie oraz zapisuje pełną kolejność właściwej grupy przez atomowy endpoint.
- Testy: lint i build React SPA zakończone powodzeniem; regresja notatek, checklisty, rozdziałów i autoryzacji — 57 testów i 520 asercji; pełny PHPUnit — 248 testów i 1679 asercji. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-20 — Backendowy fundament notatek projektu

- Zakres: osobne notatki projektu z sanityzowanym HTML-em i przypinaniem oraz wspólna checklista z terminami, stanem wykonania, filtrowaniem i kolejnością.
- Wynik: dodano relacyjne modele, kaskady projektu, polityki `404`, chronione API, częściowe aktualizacje notatek pod przyszły autosave oraz atomowe porządkowanie aktywnych i wykonanych zadań. Istniejące `chapters.notes` pozostało niezależne.
- Testy: testy nowego modułu — 14 testów i 121 asercji; testy modułu, rozdziałów i autoryzacji — 57 testów i 520 asercji; pełny PHPUnit — 248 testów i 1679 asercji. Pint, ścisła walidacja Composera, kontrola tras i `git diff --check` zakończone powodzeniem.

## 2026-11-17 — Galeria postaci w React SPA

- Zakres: responsywna galeria w układzie dynamicznych sekcji postaci, dostępny lightbox, prawy panel pojedynczego uploadu, podpisów, kolejności i usuwania oraz projektowe zarządzanie położeniem galerii.
- Wynik: mutacje aktualizują galerię lokalnie bez przeładowania, opóźnione żądania nie mieszają postaci, lokalny plik jest walidowany i zwalniany, a zamykanie panelu chroni niezapisany obraz lub podpis. Manager sekcji traktuje galerię jako nieusuwalny element układu i zapisuje jej pozycję atomowo razem z kolejnością definicji.
- Testy: lint i build React SPA zakończone powodzeniem; testy układu, sekcji i galerii — 45 testów i 297 asercji; pełny PHPUnit — 234 testy i 1558 asercji. Build zachowuje znane, nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-17 — Backendowy fundament galerii postaci

- Zakres: relacyjna galeria dodatkowych obrazów postaci, chronione API listowania, pojedynczego przesyłania, zmiany podpisu, atomowego porządkowania i usuwania oraz sprzątanie plików przy usunięciu obrazu, postaci i projektu.
- Wynik: portret `character_image` pozostał niezależny, odpowiedzi galerii zwracają publiczne URL-e bez ścieżek dyskowych, cudze zasoby są ukrywane odpowiedzią `404`, a błędy bazy nie pozostawiają nowo przesłanych plików.
- Testy: test galerii — 12 testów i 87 asercji; regresja galerii, obrazów, postaci, autoryzacji, sekcji i atrybutów — 77 testów i 537 asercji; pełny PHPUnit — 229 testów i 1507 asercji. Pint, ścisła walidacja Composera i kontrola pięciu chronionych tras zakończyły się powodzeniem.

## 2026-11-17 — Usunięcie poprzedniego długiego opisu postaci

- Zakres: usunięcie nieużywanego pola ze schematu postaci, modelu, walidacji i odpowiedzi API, danych przykładowych oraz dokumentacji po wdrożeniu dynamicznych sekcji.
- Wynik: krótki opis `description` pozostał bez zmian, a długą treść postaci przechowują wyłącznie indywidualne treści globalnych definicji sekcji. Izolowane testy potwierdzają brak dawnej kolumny i pola w odpowiedziach API.
- Testy: zakres postaci, sekcji, autoryzacji i obrazów — 65 testów i 450 asercji; pełny PHPUnit — 217 testów i 1420 asercji. Pint, ścisła walidacja Composera oraz `git diff --check` zakończyły się powodzeniem.

## 2026-11-17 — Sekcje opisowe postaci w SPA

- Zakres: wiki-like prezentacja dynamicznych sekcji, automatyczny spis treści, edycja pojedynczej treści w TinyMCE oraz prawy panel zarządzania globalnymi definicjami.
- Wynik: SPA pokazuje wyłącznie uzupełnione sekcje, pozwala rozpocząć treść pustej definicji, rozróżnia czyszczenie treści postaci od globalnego usuwania i chroni niezapisany szkic. Frontend przestał używać poprzedniego pola długiego opisu postaci.
- Testy: lint i build React SPA, testy backendowe sekcji, postaci i autoryzacji, pełny PHPUnit oraz `git diff --check`.

## 2026-11-16 — API sekcji opisowych postaci

- Zakres: chroniony CRUD definicji, atomowa zmiana kolejności, bezpieczne wymuszone usuwanie oraz odczyt, zapis i czyszczenie indywidualnych treści postaci.
- Wynik: API zwraca wszystkie definicje w stabilnej kolejności wraz z treścią lub `null`, blokuje połączenia między projektami i oczyszcza HTML istniejącym serwisem opartym na `symfony/html-sanitizer`. Poprzednie pole długiego opisu i frontend pozostały wtedy bez zmian.
- Testy: test kontraktu API — 16 testów i 124 asercje; zestaw API, fundamentu, autoryzacji, postaci i obrazów — 65 testów i 445 asercji; pełny PHPUnit — 217 testów i 1415 asercji. Składnia PHP, Pint, lista tras, ścisła walidacja Composera i `git diff --check` zakończyły się powodzeniem.

## 2026-11-16 — Fundament sekcji opisowych postaci

- Zakres: relacyjne definicje sekcji wspólne dla projektu, indywidualne treści postaci, relacje modeli, polityki własności oraz integralność i kaskady bazy.
- Wynik: definicje mają znormalizowane, unikalne tytuły i stabilną kolejność, a jedna postać może przechowywać najwyżej jedną treść danej sekcji. Brak rekordu oznacza pustą sekcję; API, frontend, sanitizacja i sprzątanie poprzedniego pola pozostawały poza etapem.
- Testy: test fundamentu — 12 testów i 34 asercje; zestaw postaci, autoryzacji, atrybutów i obrazów — 64 testy i 378 asercji; pełny PHPUnit — 201 testów i 1291 asercji. Składnia PHP, Pint, ścisła walidacja Composera i `git diff --check` zakończyły się powodzeniem.

## 2026-11-09 — Usunięcie poprzedniego systemu atrybutów

- Zakres: usunięcie nieużywanego modelu, API, ekranu i pól starego mechanizmu po przełączeniu postaci oraz elementów świata na wspólne definicje i wartości.
- Wynik: świeży schemat zawiera wyłącznie relacyjne definicje i wartości atrybutów, a routing, nawigacja oraz kontrakty postaci nie udostępniają poprzedniego mechanizmu.
- Testy: testy wspólnego systemu — 61 testów i 321 asercji — oraz pełny PHPUnit — 189 testów i 1257 asercji — zakończone powodzeniem. Lint i build React SPA, ścisła walidacja Composera oraz kontrola różnic również przeszły; build zachowuje nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-05 — Atrybuty elementów świata w SPA

- Zakres: współdzielony hook i komponenty definicji oraz wartości, panel zarządzania atrybutami kategorii, dynamiczne pola formularza i prezentacja wartości w szczegółach elementu.
- Wynik: jeden stan definicji obsługuje przełączanie kategorii, retry i ochronę przed spóźnionymi odpowiedziami. Formularz przesyła pełną mapę przez multipart, pokazuje błędy przy polach, a zwykłe i wymuszone usuwanie respektują `values_count` i ostrzeżenie o utracie wartości.
- Testy: lint i build React SPA, testy zakresowe definicji, wartości i elementów świata — 60 testów i 385 asercji — oraz pełny PHPUnit — 189 testów i 1276 asercji — zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-05 — Integracja wartości atrybutów z API encji

- Zakres: opcjonalna pełna mapa `attribute_values` w tworzeniu i aktualizacji postaci oraz elementów świata, wspólne parsowanie JSON i multipart oraz stabilna mapa w odpowiedziach szczegółów i mutacji.
- Wynik: dane encji i wartości są zapisywane atomowo, brak pola zachowuje wartości, `{}` je czyści, a błędy atrybutów cofają dane i zachowują bezpieczny lifecycle obrazów. Lekkie listy nie zostały rozszerzone.
- Testy: test integracyjny — 15 testów i 98 asercji, testy zakresowe API, synchronizatora, autoryzacji i obrazów — 65 testów i 465 asercji — oraz pełny PHPUnit — 189 testów i 1276 asercji — zakończone powodzeniem. Pint dla zmienionych plików, walidacja Composera i kontrola różnic również przeszły.

## 2026-11-05 — Synchronizacja wspólnych wartości atrybutów

- Zakres: jeden serwis pełnej synchronizacji wartości `text` i `number` dla postaci oraz elementów świata, z walidacją zakresu definicji, precyzji i pustych wartości.
- Wynik: cały zestaw jest sprawdzany przed transakcyjnym zapisem, istniejące rekordy są aktualizowane bez duplikatów, a wartości puste i pominięte są usuwane. Synchronizator zwraca aktualny zestaw z definicjami; kontrolery i formularze nie zostały jeszcze podłączone.
- Testy: test synchronizatora — 14 testów i 40 asercji, testy zakresowe wspólnych atrybutów — 46 testów i 226 asercji — oraz pełny PHPUnit — 174 testy i 1179 asercji — zakończone powodzeniem. Pint dla zmienionych plików, walidacja Composera i kontrola różnic również przeszły.

## 2026-11-04 — Wspólne API definicji atrybutów

- Zakres: chronione endpointy listowania i tworzenia definicji postaci oraz kategorii świata, wspólna aktualizacja i bezpieczne usuwanie definicji.
- Wynik: nazwy są normalizowane i unikalne w zakresie, nowe rekordy otrzymują kolejny `sort_order`, a używane definicje blokują zmianę typu i zwykłe usunięcie odpowiedzią `409`. Jawne `force=true` usuwa definicję wraz z jej wartościami; API wartości i formularze nie należały do tego etapu.
- Testy: kontrakt API definicji — 17 testów i 131 asercji, testy zakresowe — 45 testów i 323 asercje — oraz pełny PHPUnit — 160 testów i 1139 asercji — zakończone powodzeniem. Walidacja Composera, kontrola tras, składnia PHP, Pint i kontrola różnic również przeszły.

## 2026-11-04 — Fundament wspólnego systemu atrybutów

- Zakres: nowe relacyjne tabele, modele, relacje i polityka wspólnych definicji oraz wartości atrybutów postaci i elementów świata.
- Wynik: zakres definicji, znormalizowane nazwy, typy `text` i `number`, precyzyjne wartości liczbowe, jednoznaczny właściciel wartości, unikalność oraz kaskady są chronione przez modele i bazę testową.
- Testy: testy zakresowe — 37 testów i 232 asercje — oraz pełny PHPUnit — 143 testy i 1008 asercji — zakończone powodzeniem; walidacja Composera, składnia PHP i kontrola różnic również przeszły.

## 2026-11-04 — Zarządzanie elementami świata

- Zakres: wysuwany panel tworzenia, szczegółów i edycji, usuwanie z potwierdzeniem, lokalny podgląd obrazu oraz lokalne aktualizacje gridu i liczników kategorii.
- Wynik: użytkownik zarządza nazwą, opisem i jednym opcjonalnym obrazem elementu bez przeładowywania workspace. Szczegóły i wyszukiwanie anulują nieaktualne żądania, edycja chroni niezapisane zmiany, a wynik mutacji nie może zostać nadpisany przez spóźnione wyszukiwanie. Dynamiczne atrybuty, relacje oraz finalny polish pozostają poza etapem.
- Testy: lint i build React SPA oraz pełny PHPUnit — 128 testów i 953 asercje — zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-04 — Przestrzeń robocza elementów świata

- Zakres: routing i nawigacja modułu, kompaktowa lista kategorii z tworzeniem, zmianą nazwy i bezpiecznym usuwaniem, propozycje kategorii początkowych oraz odczytowy grid elementów z wyszukiwaniem po API.
- Wynik: przełączanie kategorii i wyszukiwanie anulują nieaktualne żądania, mutacje kategorii aktualizują stan lokalnie, a widok rozróżnia ładowanie, błędy, puste kategorie i brak wyników. Tworzenie, edycja, usuwanie i szczegóły elementów oraz atrybuty pozostają poza tym etapem.
- Testy: lint i build React SPA oraz pełny PHPUnit — 128 testów i 953 asercje — zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-11-04 — API elementów świata

- Zakres: chronione endpointy listowania, wyszukiwania, tworzenia, szczegółów, częściowej aktualizacji i usuwania elementów świata wraz z obsługą jednego obrazu.
- Wynik: dane pozostają ograniczone do kategorii i właściciela projektu, nazwy mogą się powtarzać, a obrazy są bezpiecznie sprzątane po zastąpieniu, usunięciu elementu oraz usunięciu projektu. Frontend i dynamiczne atrybuty pozostają poza tym etapem.
- Testy: testy API elementów — 14 testów i 117 asercji; testy kategorii, fundamentu, cyklu życia obrazów i autoryzacji — 42 testy i 322 asercje; pełny PHPUnit — 128 testów i 953 asercje. `composer validate --strict` zakończone powodzeniem.

## 2026-11-04 — API kategorii elementów świata

- Zakres: chronione endpointy listowania, tworzenia, zmiany nazwy i usuwania kategorii wraz z route model binding, licznikiem elementów oraz walidacją znormalizowanej unikalności.
- Wynik: właściciel otrzymuje alfabetycznie uporządkowane kategorie, cudzy projekt i zasób zwracają `404`, a usunięcie kategorii zawierającej elementy jest blokowane stabilną odpowiedzią `409`. API elementów, obrazów i frontend pozostają poza tym etapem.
- Testy: API kategorii, fundament i autoryzacja — 33 testy i 248 asercji; pełny PHPUnit — 114 testów i 836 asercji; `composer validate --strict` oraz `git diff --check` zakończone powodzeniem.

## 2026-11-04 — Fundament elementów świata

- Zakres: migracje, modele, relacje i polityki dla kategorii `WorldElementCategory` oraz obiektów `WorldElement` należących pośrednio do projektu.
- Wynik: nazwy kategorii są normalizowane i unikalne w obrębie projektu, elementy mogą powtarzać nazwy, a własność jest wyprowadzana przez kategorię i projekt. Obrazy pozostają polem schematu, a API, frontend i dynamiczne atrybuty nie należą do tego etapu.
- Testy: fundament i autoryzacja — 22 testy i 177 asercji; pełny PHPUnit — 103 testy i 765 asercji; `composer validate --strict` oraz `git diff --check` zakończone powodzeniem.

## 2026-10-20 — Drag-and-drop struktury rozdziałów

- Zakres: uchwyty przeciągania dla rękopisu, podrozdziałów i szkiców, dostępne strefy upuszczania, mały formularz numeru oraz jedna autoryzowana operacja API aktualizująca strukturę w transakcji.
- Wynik: rozdziały i dzieci można porządkować w swoich grupach z zachowaniem istniejącego zestawu numerów. Szkic można przenieść jako rozdział lub podrozdział, a rozdział z dziećmi trafia do szkiców bez utraty hierarchii, treści, numerów i metadanych. Zmiana optymistyczna jest cofana po błędzie, a otwarty dokument i niezapisana treść edytora pozostają aktywne.
- Testy: testy zakresowe struktury i autoryzacji — 31 testów i 294 asercje; pełny PHPUnit — 64 testy i 483 asercje; lint i build React SPA zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-10-20 — Obsługa podrozdziałów w przestrzeni roboczej

- Zakres: tworzenie jednego poziomu podrozdziałów z menu rodzica, zwijane drzewo, numeracja prezentacyjna, wspólny edytor oraz obsługa usuwania i błędów kontraktu API.
- Wynik: użytkownik nadaje dziecku dodatni numer lokalny, a SPA prezentuje go razem z numerem rodzica, np. `3.2`. Numery główne są unikalne w projekcie, a lokalne tylko wśród dzieci jednego rodzica; obie listy są sortowane liczbowo bez automatycznego uzupełniania luk. Formularz edycji pozwala przenieść szkic do rękopisu jako rozdział główny albo podrozdział. Nowo utworzony rozdział otrzymuje kompletny stan lokalny, więc akcja dodania podrozdziału jest dostępna bez odświeżenia strony.
- Testy: testy zakresowe struktury, treści i migracji rozdziałów — 16 testów i 136 asercji; pełny PHPUnit — 56 testów i 419 asercji; lint i build React SPA zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-10-19 — Pisanie i zapis treści rozdziału

- Zakres: niekontrolowany edytor TinyMCE dla `description_long`, typowe formatowanie tekstu, edycja synopsis i notatek w panelu, wspólny zapis, status dirty, skrót `Ctrl+S`/`Cmd+S` oraz ostrzeżenia przed utratą zmian.
- Wynik: zapis aktualizuje lokalny dokument bez przeładowania strony i zachowuje jego strukturę oraz metadane. Obszar pisania ma stałą prowadnicę przewijania i odsuniętą kartę dokumentu. Backend oczyszcza HTML według jawnej listy elementów oraz wartości stylów, usuwa aktywną treść i niebezpieczne adresy oraz ogranicza długość właściwej treści i notatek.
- Testy: testy zakresowe rozdziałów — 25 testów i 222 asercje; pełny PHPUnit — 53 testy i 377 asercji; lint i build React SPA oraz `composer validate --strict` zakończone powodzeniem. `composer audit` wykrył 39 advisories w 11 istniejących pakietach; nowy `symfony/html-sanitizer` 7.4.20 nie znajduje się na liście pakietów objętych zgłoszeniami.

## 2026-10-19 — Przestrzeń robocza rozdziałów

- Zakres: modułowy widok z drzewem rękopisu i szkiców, numeracją użytkownika, centralnym obszarem dokumentu oraz prawym panelem synopsis, notatek i metadanych.
- Wynik: lista i szczegóły korzystają ze wspólnego workspace wypełniającego obszar projektu. Kompaktowe drzewo ma menu akcji i oszczędne zaznaczenie, toolbar pokazuje wybrany dokument, a panel sterowany uchwytem na prawej krawędzi nakłada się na treść i zamyka także klawiszem `Escape`. `chapter_number` jest wyświetlany bez przeliczania i porządkuje rękopis liczbowo, dlatego np. rozdziały 1, 5 i 333 zachowują właśnie te numery oraz kolejność. Zachowano dotychczasowe tworzenie, edycję danych, usuwanie i zamianę kolejności.
- Testy: lint i build React SPA oraz pełny PHPUnit — 48 testów i 339 asercji — zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-10-19 — Backendowa treść i struktura rozdziałów

- Zakres: pola zwykłych notatek, rodzica, technicznej kolejności i przynależności do rękopisu, dwupoziomowa walidacja hierarchii oraz stabilne sortowanie list rozdziałów.
- Wynik: migracja zachowuje dotychczasowy synopsis i właściwą treść, klasyfikuje starsze rekordy na podstawie `chapter_number` i nadaje im stabilne pozycje. API pozostaje zgodne ze starymi żądaniami, a usunięcie rodzica z dziećmi zwraca `409 Conflict`.
- Testy: testy zakresowe rozdziałów — 21 testów i 192 asercje; pełny PHPUnit — 48 testów i 339 asercji; `composer validate --strict` oraz `git diff --check` zakończone powodzeniem.

## 2026-10-12 — Toolbar i legenda-filtr grafu relacji

- Zakres: podział toolbara na wyszukiwanie i filtry oraz statystyki i akcje, osobny wybór grupy, ikonowe czyszczenie oraz pionowa legenda na canvasie z wielokrotnym wyborem typów relacji.
- Wynik: toolbar pozostaje zwarty bez dodatkowego popovera; legenda przy lewej krawędzi zachowuje stabilny zestaw opcji przed filtrem typu, przygasza niewybrane wpisy, obsługuje klawiaturę i `aria-pressed`, a licznik relacji otwiera istniejący prawy panel.
- Testy: lint i build React SPA zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB. `git diff --check` uruchomiono po aktualizacji dokumentacji.

## 2026-10-12 — Prawy panel i wspólne kafelki relacji

- Zakres: prawy panel nakładany na canvas, sterowanie panelem z poziomu grafu, wspólny kafelek listy i edycji oraz zwarty formularz nowej relacji.
- Wynik: pełna lista, relacje postaci i kliknięta linia korzystają z jednego `RelationshipCard`; wąski przełącznik przesuwa się razem z prawym panelem, który od krawędzi legendy przykrywa graf i przycisk resetu. Rozwijany kafelek jest kontrolowanie dosuwany do widocznego obszaru z zapasem pod ostatnim elementem; panel zapisuje zmianę nazwy przez `PATCH`, zachowuje potwierdzenie usuwania i chroni niezapisany szkic przed przypadkowym przełączeniem widoku.
- Testy: lint i build React SPA oraz `git diff --check` zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-10-12 — Kontekstowy panel i podgląd nowej relacji

- Zakres: jeden panel dla szczegółów postaci, wyboru celu, formularza, istniejącej relacji i pełnej listy oraz tymczasowa linia tworzonego połączenia.
- Wynik: panel jest domyślnie zamknięty, licznik otwiera przewijaną listę, a aktywny formularz chroni szkic przed przejściem do listy. Przerywana linia nie należy do danych ani fizyki grafu; duplikat wyróżnia istniejącą relację zamiast tworzyć podgląd.
- Testy: lint i build React SPA oraz `git diff --check` zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-10-11 — Uporządkowanie interfejsu grafu relacji

- Zakres: wspólny toolbar dla zwykłego i rozszerzonego widoku, nakładany panel narzędzi, lokalne przyciski ikonowe oraz czytelniejsza legenda.
- Wynik: usunięto powielone filtry i kontrolki panelu, przeniesiono reset układu na canvas, a otwieranie panelu nie zmienia wymiarów grafu ani nie żąda ponownego kadrowania. Zachowano dotychczasową zawartość panelu i przepływ wyboru relacji.
- Testy: lint i build React SPA oraz `git diff --check` zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-10-10 — Tworzenie relacji przez wybór na grafie

- Zakres: etapowe wskazanie źródła i celu relacji, istniejący formularz zatwierdzenia oraz nawigacja wstecz przez anulowanie i `Escape`.
- Wynik: zwykłe zaznaczenie nie porusza kamery, ponowne kliknięcie rozpoczyna wybór celu, a zapis odświeża graf i listę bez utraty zaznaczenia źródła ani lokalnego układu. SPA i backend blokują kolejną relację dla tej samej pary także przy odwróconej kolejności postaci.
- Testy: lint i build React SPA, testy autoryzacji i kontraktu relacji oraz `git diff --check`.

## 2026-10-09 — Lokalny układ grafu relacji

- Zakres: zapis pozycji postaci po przeciągnięciu, odtwarzanie układu oraz jego reset dla bieżącego użytkownika i projektu.
- Wynik: wersjonowane wpisy `localStorage` są izolowane także dla scenariuszy developerskich, odporne na brakujące postacie i niepoprawne dane; reset zwalnia pozycje i ponownie uruchamia symulację.
- Testy: lint i build React SPA oraz `git diff --check`.

## 2026-09-22 — Refaktoryzacja modułu grafu relacji

- Zakres: podział strony relacji na katalog funkcjonalny z osobnymi komponentami przestrzeni roboczej, canvasa, panelu, filtrów, szczegółów, formularza i listy oraz hookami danych i lokalnego stanu.
- Wynik: zachowano istniejące zachowanie grafu i formularza, a transformacje danych, rysowanie oraz scenariusze developerskie zostały odseparowane od komponentu nadrzędnego. Dodano dokument techniczny modułu.
- Testy: lint i build React SPA oraz `git diff --check` zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-09-20 — Wizualizacja i narzędzia dużego grafu relacji

- Zakres: avatary z fallbackiem inicjałów i cache obrazów, adaptacyjne etykiety, stabilne kolory, wyszukiwanie, filtry i interakcje grafu oraz dwukolumnowy panel roboczy bez modala.
- Wynik: wspólny combobox obsługuje wyszukiwanie grafu i wybór końców relacji, panel zawiera tworzenie, usuwanie i dostępną listę relacji, a graf ma stabilny hover, automatyczne kadrowanie sąsiedztwa i widok rozszerzony. Cztery deterministyczne scenariusze 100/200 pozostają tylko do odczytu. Zapis edycji relacji pozostaje zablokowany, ponieważ API nie udostępnia trasy aktualizacji.
- Testy: lint i build React SPA oraz `git diff --check` zakończone powodzeniem; generator zwrócił oczekiwane liczby 100/100, 100/500, 200/200 i 200/1000, a identyfikatory scenariuszy nie występują w produkcyjnym bundlu. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-09-20 — Aktualizacja README po usunięciu Inertia

- Zakres: dostosowanie opisu architektury, wymagań, konfiguracji środowiska oraz poleceń uruchamiania i kontroli jakości do jedynego React SPA w `frontend/`.
- Wynik: README opisuje aktualny sesyjny auth, konfigurację `VITE_API_URL`, wymóg spójnej nazwy hosta oraz polecenia zgodne z manifestami i CI.
- Testy: testów aplikacji ani buildów nie uruchamiano; sprawdzono poprawność diffu i zgodność poleceń z manifestami.

## 2026-09-20 — Usunięcie przejściowego frontendu Inertia

- Zakres: usunięcie widoków, tras, middleware, zależności i rootowego buildu Inertia po przeniesieniu funkcji konta do React SPA.
- Wynik: `frontend/` jest jedynym interfejsem użytkownika, endpointy auth i profilu mają wyłącznie kontrakty JSON, backendowy most resetu hasła do SPA pozostał aktywny, a CI wykonuje PHPUnit oraz lint i build SPA.
- Testy: `composer install` zakończony powodzeniem; pełny PHPUnit — 38 testów i 261 asercji; lint i build React SPA zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-09-19 — Zarządzanie kontem i reset hasła w React SPA

- Zakres: profil użytkownika, zmiana hasła, usunięcie konta, żądanie resetu i ustawienie nowego hasła z linku e-mail wraz z kontraktami JSON backendu.
- Wynik: dodano chronione endpointy konta, neutralną odpowiedź żądania resetu, konfigurowalne przekierowanie z nazwanej trasy backendu do SPA oraz formularze i routing SPA; Inertia pozostawiono do osobnego zadania usuwającego warstwę przejściową.
- Testy: pełny PHPUnit zakończony powodzeniem — 46 testów i 275 asercji; lint i build React SPA zakończone powodzeniem. Build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-09-08 — Dashboard użytkownika

- Zakres: przekształcenie głównego widoku projektów w dashboard wykorzystujący dane bieżącego użytkownika i istniejące API projektów.
- Wynik: dodano powitanie, licznik projektów, uporządkowanie według ostatniej edycji, responsywną listę oraz osobne stany ładowania, błędu z ponowieniem i pustej listy; zachowano tworzenie, otwieranie, edycję i usuwanie projektów.
- Testy: lint i build React SPA zakończone powodzeniem; build nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-08-24 — GitHub Actions CI

- Zakres: workflow dla pull requestów, pushów do `main` i uruchomień ręcznych, obejmujący backend Laravel, docelowe React SPA i tymczasowy frontend Inertia.
- Wynik: dodano dwa niezależne checki z minimalnymi uprawnieniami, anulowaniem starszych uruchomień, instalacją zależności z lockfile oraz SQLite w pamięci dla testów backendowych. Job backendowy buduje zasoby Inertia wymagane przez testy renderujące widoki Blade, bez powtarzania tego samego buildu w osobnym jobie.
- Testy: pełny PHPUnit zakończony powodzeniem — 45 testów i 243 asercje; lint i build React SPA oraz rootowy build Inertia zakończone powodzeniem. Po pierwszym uruchomieniu CI uzupełniono job backendowy o brakujący manifest Vite; build SPA nadal zgłasza nieblokujące ostrzeżenie o chunku większym niż 500 kB.

## 2026-08-21 — Autoryzacja zasobów domenowych

- Zakres: ochrona istniejących tras domenowych przez `auth:sanctum`, własność projektów, dziedziczona własność zasobów zależnych, filtrowanie list i Policies dla operacji bezpośrednich.
- Wynik: gość otrzymuje `401`, zalogowany użytkownik widzi i modyfikuje tylko własne dane, nowe projekty otrzymują jego `user_id`, a dostęp do cudzego zasobu zwraca `404`.
- Testy: celowany zestaw autoryzacji zakończony powodzeniem — 11 testów i 114 asercji; pełny PHPUnit zakończony powodzeniem — 45 testów i 243 asercje. Frontend nie był zmieniany, więc lintowania i buildu nie uruchamiano.

## 2026-08-18 — Rejestracja w React SPA

- Zakres: publiczna trasa i formularz rejestracji, sesja cookie, inicjalizacja CSRF, walidacja `422` oraz przejścia między logowaniem i rejestracją.
- Wynik: poprawna rejestracja zapisuje użytkownika w stanie auth i otwiera chronioną część aplikacji; po błędzie hasła są czyszczone, a nazwa i e-mail pozostają w formularzu.
- Testy: `npm run lint` i `npm run build` zakończone powodzeniem; 15 backendowych testów auth zakończonych powodzeniem, 80 asercji.

## 2026-08-18 — Menu użytkownika w nagłówku

- Zakres: dostępne menu rozwijane otwierane przez avatar w obu layoutach SPA.
- Wynik: nazwa i e-mail są widoczne w menu razem z wylogowaniem; menu zamyka się po ponownym kliknięciu, kliknięciu poza nim, użyciu `Escape` i poprawnym wylogowaniu.
- Testy: `npm run lint` i `npm run build` zakończone powodzeniem; interakcje menu pozostawiono do ręcznej weryfikacji w przeglądarce.

## 2026-08-18 — Sesyjne uwierzytelnianie w React SPA

- Zakres: klient API, inicjalizacja CSRF, logowanie, odtwarzanie sesji, ochrona tras na poziomie UI, bieżący użytkownik i wylogowanie.
- Wynik: docelowe SPA korzysta z sesji cookie i Sanctum; endpointy domenowe oraz autoryzacja właściciela pozostają poza zakresem tej zmiany.
- Testy: `npm run lint` i `npm run build` zakończone powodzeniem; 15 backendowych testów auth zakończonych powodzeniem, 80 asercji.

## 2026-08-18 — Dokumentacja bazowa

- Zakres: status projektu, zadania, decyzje architektoniczne, rejestr zmian i obsługa prywatnych notatek.
- Wynik: utworzono minimalny zestaw dokumentacji opisujący aktualny stan oraz ustaloną kolejność prac.
- Testy: nie uruchamiano testów aplikacji; zmiany dotyczą wyłącznie dokumentacji i konfiguracji ignorowanych plików.

---

## RRRR-MM-DD — Nazwa zadania

- Zakres:
- Wynik:
- Testy:
