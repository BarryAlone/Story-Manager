# Status projektu Story Manager

## Opis

Story Manager to aplikacja webowa wspierająca tworzenie książek i komiksów. Porządkuje projekty narracyjne, rozdziały, postacie, ich atrybuty i relacje, wydarzenia oraz materiały graficzne.

## Stack i architektura

- Backend: PHP 8.3, Laravel 13, Eloquent i REST API.
- Frontend docelowy: osobne SPA w katalogu `frontend/`, oparte na React 19, React Router 7, Vite 8 i Tailwind CSS 4.
- Baza deweloperska: SQLite.
- Uwierzytelnianie: sesje cookie obsługiwane przez Laravel Sanctum; tokeny API nie są planowane.
- React SPA w katalogu `frontend/` jest jedynym interfejsem użytkownika; backend nie zawiera już warstwy Inertia ani rootowego buildu frontendowego.

## Stan obszarów

### Backend

Zadanie z terminem może mieć świadomie włączone przypomnienie widoczne w aplikacji od siedmiu dni przed terminem. Chroniony endpoint projektu zwraca wyłącznie niewykonane, aktywne przypomnienia, w tym zadania zaległe.

Backend udostępnia chronione API dla projektów, rozdziałów, postaci, wspólnych definicji i wartości atrybutów oraz relacji między postaciami. Projekt posiada osobne notatki HTML i pełnoprawne zadania z tytułem, opcjonalną treścią HTML, terminem, stanem i kolejnością. Zadanie może istnieć samodzielnie albo być powiązane z wieloma notatkami tego samego projektu; usunięcie notatki usuwa tylko jej powiązania. API obsługuje częściowe aktualizacje notatek i zadań, przypinanie, filtrowanie, ukończenie i atomowe porządkowanie. Notatki i zadania mogą mieć bezpośrednie, organizacyjne powiązania `Dotyczy` z postaciami, rozdziałami oraz elementami świata. Osobne API udostępnia atomową synchronizację, wyszukiwanie celów, backlinki i filtrowanie list; linki są izolowane do projektu, nie propagują się przez inne relacje i są sprzątane wraz ze źródłem, celem lub projektem. API sekcji opisowych postaci zarządza wspólnymi dla projektu definicjami, ich kolejnością i bezpiecznym usuwaniem oraz indywidualnymi treściami postaci; zapis oczyszcza długi HTML, a brak rekordu oznacza pustą sekcję bez automatycznego tworzenia danych. Postać może także posiadać uporządkowaną galerię dodatkowych obrazów z opcjonalnymi podpisami; galeria ma osobne chronione API i bezpieczny cykl życia plików, a dotychczasowy `character_image` pozostaje niezależnym portretem. Fundament danych elementów świata obejmuje kategorie `WorldElementCategory` oraz należące do nich obiekty `WorldElement`. API kategorii i elementów obsługuje ich listowanie, wyszukiwanie oraz podstawowe operacje zapisu, a element może mieć jeden opcjonalny obraz obsługiwany przez wspólny bezpieczny cykl życia plików. Relacyjny system atrybutów obsługuje zakresy postaci i kategorii elementów świata, typy `text` i `number` oraz izolację właściciela. Chronione API definicji pozwala je listować, tworzyć, zmieniać nazwę i bezpiecznie zmieniać typ lub usuwać z kontrolą istniejących wartości. Wspólny synchronizator wartości jest podłączony do tworzenia, szczegółów i aktualizacji postaci oraz elementów świata; dane encji, wartości i obrazy zachowują jeden atomowy przebieg zapisu. Rozdziały przechowują synopsis, właściwą treść i zwykłe notatki, rozróżniają rękopis od szkiców oraz obsługują dwupoziomową hierarchię i techniczną kolejność. HTML właściwej treści jest przed zapisem oczyszczany po stronie serwera według jawnej listy elementów i wartości stylów zgodnej z funkcjami edytora. Para postaci może mieć tylko jedną relację, niezależnie od kolejności jej końców, a właściciel może zmienić nazwę istniejącej relacji. Przepływ konta obejmuje rejestrację, logowanie, wylogowanie, pobieranie i aktualizację użytkownika, zmianę hasła, usunięcie konta oraz reset hasła z linkiem kierującym do SPA.

### Frontend

Globalny pasek projektu zawiera dzwonek aktywnych przypomnień i komunikat najpilniejszego zadania. W szczegółach zadania przypomnienie można włączyć przy ustawionym terminie, a dane odświeżają się po istotnych zmianach oraz powrocie do karty przeglądarki.

SPA zawiera główne widoki Story Managera i komunikuje się z API przez współdzielony klient. Ma ekrany logowania, rejestracji, profilu i resetowania hasła, odtwarzanie bieżącej sesji, ochronę tras na poziomie UI, prezentację zalogowanego użytkownika i wylogowanie. Główny widok jest dashboardem użytkownika z podsumowaniem, listą projektów uporządkowaną według ostatniej edycji oraz stanami ładowania, błędu i pustej listy. Moduł notatek i zadań ma wspólny layout z wyszukiwarką oraz osobnymi trasami kolekcji i dokumentów. Notatki udostępniają zapamiętywane lokalnie widoki tabeli i galerii, a zadania — tabeli i boardu statusów. Każdy z czterech widoków kolekcji może otworzyć element na dotychczasowej pełnej stronie albo we wspólnym prawym panelu sterowanym query stringiem. Panel współdzieli edytory i autosave z pełnymi stronami, przed zmianą dokumentu wykonuje `flush()`, reaguje na historię przeglądarki, ma zapamiętywaną szerokość i na ekranie poniżej 960 px zastępuje otwarcie przejściem na pełną stronę. Lista notatek ma rozszerzalny rejestr opcjonalnych kolumn; pierwsza kolumna „Zadania” pozwala podłączać i odłączać wiele istniejących zadań bez otwierania dokumentu, a jej widoczność jest zapamiętywana osobno dla projektu. Listy zachowują chronologię od najstarszych elementów, przypięte wpisy przenoszą na początek bez utraty pierwotnego miejsca, a zaznaczenie wielu wierszy pozwala je zbiorczo przypiąć lub usunąć. Oba typy można tworzyć pełnym przepływem otwierającym dokument albo szybko na końcu bieżącego widoku. Każda notatka i każde zadanie ma własną stronę z TinyMCE i częściowym autosave; szczegóły zadania obejmują stan, termin, powiązane notatki oraz daty utworzenia i wykonania. Zadania przypisane do notatek pozostają kompaktową właściwością relacyjną i prowadzą bezpośrednio do własnych szczegółów. Wiki-like szczegóły postaci prezentują dynamiczne sekcje artykułu z automatycznym spisem treści, edycją pojedynczej treści w TinyMCE oraz panelem zarządzania wspólną strukturą sekcji projektu. Galeria dodatkowych obrazów ma podpisy, dostępny lightbox i prawy panel dodawania, edycji podpisów, porządkowania oraz usuwania; jej miejsce pomiędzy sekcjami jest częścią wspólnego układu projektu i można je zmienić w managerze sekcji. Poprzednie pole długiego opisu postaci zostało usunięte ze schematu, modelu, API i SPA. Postacie oraz elementy świata korzystają ze współdzielonych komponentów zarządzania definicjami i dynamicznymi wartościami atrybutów. Elementy świata mają własną przestrzeń roboczą z zarządzaniem kategoriami, propozycjami kategorii początkowych, wyszukiwaniem po API oraz panelem tworzenia, szczegółów, edycji i usuwania elementów. Rozdziały korzystają z przestrzeni roboczej z drzewem rękopisu, jednym poziomem podrozdziałów i szkicami, centralnym edytorem TinyMCE oraz nakładanym panelem edytowalnego synopsis, notatek i metadanych. Podrozdział można utworzyć z menu rodzica, a użytkownik nadaje mu lokalny numer prezentowany razem z numerem rodzica. Strukturę można porządkować myszą lub klawiaturą przez uchwyty drag-and-drop: w obrębie grup, między szkicami i rękopisem oraz przez przypisanie szkicu do rozdziału głównego. Wspólny zapis sygnalizuje stan zmian, obsługuje skrót klawiaturowy i ostrzega przed utratą niezapisanej pracy. Graf relacji ma odchudzony pasek wyszukiwania i ustawień, wielokrotny filtr typów w legendzie nakładanej na canvas oraz minimalistyczny prawy panel. Pełna lista, relacje wybranej postaci i relacja wskazana na grafie korzystają ze wspólnego rozwijanego kafelka z edycją nazwy i potwierdzanym usuwaniem.

### Uwierzytelnianie

Mechanizmem są sesje cookie i Sanctum, bez tokenów API. SPA inicjalizuje ochronę CSRF dla operacji modyfikujących, wysyła cookies do backendu oraz usuwa lokalny stan użytkownika po odpowiedzi `401`. Link resetujący przechodzi przez nazwaną trasę backendu i przekierowuje do adresu SPA określonego przez `FRONTEND_URL`. Weryfikacja adresu e-mail pozostaje poza MVP.

### Autoryzacja

Endpoint bieżącego użytkownika i wszystkie istniejące endpointy domenowe są chronione przez `auth:sanctum`. Właściciela określa `Project.user_id`, a rozdziały, postacie, atrybuty i relacje dziedziczą własność przez projekt. Listy są ograniczone do danych zalogowanego użytkownika, nowe projekty otrzymują jego identyfikator, a bezpośrednia próba dostępu do cudzego zasobu zwraca `404`.

### CI

GitHub Actions udostępnia dwa checki: pełny PHPUnit dla backendu oraz lintowanie i build React SPA. Kontrole działają dla pull requestów, pushów do `main` i uruchomień ręcznych, korzystając z izolowanej bazy SQLite w pamięci oraz zależności określonych przez lockfile.

## Działające elementy

- relacyjny model danych i migracje;
- API dla głównych zasobów narracyjnych;
- podstawowe operacje na projektach, rozdziałach, postaciach, atrybutach i relacjach;
- backendowy moduł notatek i zadań projektu z sanityzacją HTML, relacją wiele-do-wielu między zadaniami i notatkami, częściowymi aktualizacjami, filtrowaniem i atomową kolejnością;
- backendowy mechanizm `Dotyczy` dla notatek i zadań z projektowym rejestrem celów, synchronizacją, wyszukiwaniem, backlinkami, filtrowaniem oraz cleanupem bezpośrednich linków;
- projektowy katalog statusów zadań obejmujący cztery etapy MVP w kategoriach `to_do`, `in_progress` i `completed`, z tabelą, boardem oraz datą wykonania zsynchronizowanymi z wybranym etapem;
- frontend notatek projektu z kolekcją w widokach listy i galerii, osobnymi stronami dokumentów, autosave oraz zadaniami tworzonymi i podłączanymi bezpośrednio do notatki lub obsługiwanymi globalnie;
- chronione API jednopoziomowych sekcji opisowych postaci z definicjami projektu, uporządkowaniem, indywidualnymi treściami, sanitizacją HTML i bezpiecznym usuwaniem;
- frontend dynamicznych sekcji postaci z lokalną edycją, spisem treści, uzupełnianiem pustych definicji i zarządzaniem globalną strukturą;
- backendowa struktura treści rozdziałów z notatkami, rękopisem, szkicami, kolejnością i jednym poziomem podrozdziałów;
- frontendowa przestrzeń rozdziałów z numeracją głównych rozdziałów podaną przez użytkownika, tworzeniem i zwijaniem podrozdziałów, oddzielnymi szkicami i nakładanym panelem informacji;
- transakcyjne porządkowanie struktury rozdziałów przez drag-and-drop z zachowaniem numeracji, hierarchii, treści i metadanych;
- edycja właściwej treści rozdziału w TinyMCE oraz wspólny zapis treści, synopsis i notatek z ochroną niezapisanych zmian;
- osobne SPA z widokami głównych obszarów produktu;
- backendowa rejestracja, logowanie, wylogowanie i odczyt bieżącego użytkownika;
- sesyjne logowanie, rejestracja i wylogowanie w SPA wraz z ochroną tras na poziomie UI;
- zarządzanie profilem, zmiana hasła i usunięcie konta w SPA;
- żądanie resetu i ustawienie nowego hasła przez formularze SPA;
- dashboard użytkownika z liczbą projektów, wyróżnieniem ostatnio edytowanych i obsługą stanów listy;
- graf relacji z avatarami, fallbackiem inicjałów, adaptacyjnymi etykietami, wyszukiwaniem, łączonymi filtrami grupy, sąsiedztwa i wielu typów, bezpośrednimi interakcjami, lokalnym zapisem układu oraz scenariuszami wydajnościowymi dostępnymi tylko w trybie developerskim;
- serwerowa ochrona istniejących endpointów domenowych i autoryzacja właściciela zasobów;
- automatyczne kontrole backendu i React SPA w GitHub Actions;
- testy podstawowego przepływu uwierzytelniania.

## Znane ograniczenia

- wydarzenia i osobne rekordy obrazów nie mają obecnie tras API;
- elementy świata mają pełny CRUD kategorii, elementów, obrazu oraz wspólnych definicji i wartości atrybutów; relacje między elementami i finalny polish pozostają na kolejne etapy;
- pliki zapisane na dysku `public` są dostępne poza kontrolerami i nie mają prywatnej kontroli dostępu;
- część tras frontendowych i backendowych wymaga ujednolicenia;
- weryfikacja e-mail pozostaje poza MVP i nie ma interfejsu w SPA.
- SPA nie udostępnia przenoszenia podrozdziałów bezpośrednio między różnymi rodzicami ani hierarchii głębszej niż dwa poziomy.
- mechanizm `Dotyczy` nie ma jeszcze selektora, chipów, filtrów ani sekcji backlinków w SPA; wydarzenia nie są jeszcze obsługiwanym celem.

## Ostatnia aktualizacja

2026-12-06
