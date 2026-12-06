# Decyzje projektowe

## Architektura aplikacji

- Docelowym frontendem jest osobne React SPA rozwijane w katalogu `frontend/`.
- Laravel odpowiada za backend, logikę serwerową, dostęp do danych i API.
- Frontend komunikuje się z backendem przez API, a granica między warstwami ma pozostać czytelna.

## Uwierzytelnianie i sesja

- Uwierzytelnianie SPA wykorzystuje sesje cookie i Laravel Sanctum.
- Nie będą używane osobiste tokeny API ani własny mechanizm przechowywania tokenów po stronie przeglądarki.
- Ochrona API ma opierać się na sesji zalogowanego użytkownika, a dostęp do zasobów na sprawdzaniu ich właściciela.

## Model własności zasobów

- `Project.user_id` jest źródłem informacji o właścicielu projektu.
- Zasoby zależne dziedziczą właściciela przez relację z projektem; nie otrzymują osobnego `user_id`.
- Listy domenowe są filtrowane według zalogowanego użytkownika, a operacje na konkretnym zasobie są sprawdzane przez Policies.
- Dostęp zalogowanego użytkownika do cudzego zasobu zwraca `404`, aby nie ujawniać jego istnienia. Kod `403` pozostaje dla przyszłych przypadków, w których istnienie zasobu jest jawne, ale rola nie pozwala na daną operację.

## Notatki i zadania projektu

- Zwykłe notatki projektu są osobnymi rekordami `project_notes`; nie zastępują i nie modyfikują pola `chapters.notes`. Ewentualna przyszła integracja obu mechanizmów wymaga osobnej decyzji.
- Treść notatki projektu jest sanityzowanym HTML-em obsługiwanym przez ten sam serwis co treść rozdziałów i sekcji postaci. Lista zwraca lekkie metadane, a pełna treść jest pobierana z endpointu szczegółów.
- `PATCH` notatki ma semantykę częściowej aktualizacji: pola pominięte pozostają bez zmian, dzięki czemu kontrakt nadaje się do przyszłego autosave.
- `ProjectTask` jest pełnoprawnym zasobem projektu. Może istnieć samodzielnie albo być powiązany z wieloma rekordami `ProjectNote` z tego samego projektu przez tabelę `project_note_task`.
- Aktualizacja `project_note_ids` zastępuje pełny zestaw powiązań zadania. Usunięcie notatki usuwa wyłącznie jej wpisy w tabeli pośredniej; nie usuwa zadań ani ich pozostałych powiązań. Przypisanie nie wpływa na stan ani kolejność zadania.
- Statusy zadań są projektowymi definicjami w `project_task_statuses`. MVP udostępnia cztery stałe etapy: „Nierozpoczęte” i „Następne” w kategorii `to_do`, „W trakcie” w `in_progress` oraz „Wykonane” w `completed`. Osobne rekordy i `sort_order` przygotowują model do późniejszego rozszerzenia katalogu, ale MVP nie udostępnia zarządzania definicjami.
- Zadanie wskazuje status przez `project_task_status_id`. Wejście do kategorii `completed` ustawia `completed_at`, a przejście do pozostałych kategorii je czyści. Techniczny `sort_order` obowiązuje osobno w obrębie każdego statusu; atomowy zapis kolejności wymaga kompletnej listy identyfikatorów tego statusu.
- Przypomnienia zadań są funkcją wewnątrz aplikacji, bez e-maila, Service Workera i powiadomień systemowych. Flaga `reminder_enabled` wymaga terminu, a aktywna lista obejmuje niewykonane zadania od siedmiu dni przed datą terminu oraz wszystkie zaległe. Daty są porównywane jako lokalne dni kalendarzowe.

## Organizacyjne powiązania `Dotyczy`

- `Dotyczy` jest wyłącznie bezpośrednim, organizacyjnym przypisaniem elementu pracy do encji projektu. Nie oznacza występowania, wspomnienia w treści ani relacji fabularnej i nie jest dziedziczone lub propagowane przez inne powiązania.
- Źródłem może być tylko `ProjectNote` albo `ProjectTask`. Celami MVP są `Character`, `Chapter` i istniejący `WorldElement`; projekt, inne notatki i zadania oraz pozostałe typy nie są celami.
- Tabela `project_context_links` przechowuje stabilne aliasy domenowe zamiast nazw klas PHP. `project_id` wyznacza zakres, para źródło–cel jest unikalna, a integralność polimorficznych identyfikatorów zapewniają rejestr celów, serwis domenowy, autoryzacja właściciela i cleanup cyklu życia modeli.
- Synchronizacja przyjmuje pełny zestaw celów i zapisuje go atomowo; pusty zestaw czyści linki, a duplikat pary typ–identyfikator zwraca `422`. Odczyt, backlinki i filtry zwracają wyłącznie jawnie zapisane linki bez rekursji i relacji pośrednich.
- Wspomnienia w treści i relacje fabularne pozostają osobnymi przyszłymi mechanizmami. Wydarzenia zostaną później dopisane do rejestru celów bez zmiany schematu tabeli; początkowy moduł wydarzeń nie obejmie osi czasu.
- Onboarding, strona startowa i pomoc pozostają na końcowy etap polishu produktu.

## Warstwa interfejsu

- React SPA w katalogu `frontend/` jest jedynym interfejsem użytkownika i obsługuje rejestrację, logowanie, stan użytkownika, profil oraz resetowanie hasła.
- Warstwa Inertia, jej zależności i rootowy build frontendowy zostały usunięte po zapewnieniu równoważnych funkcji w SPA.
- Nazwana trasa backendowa resetu hasła pozostaje mostem wymaganym przez Laravel Password Broker i przekierowuje do skonfigurowanego adresu SPA.

## Weryfikacja adresu e-mail

- Weryfikacja e-mail pozostaje poza zakresem MVP.
- SPA nie otrzymuje na tym etapie interfejsu weryfikacji, a trasy produktu nie korzystają z middleware `verified`.
- Powrót do tej funkcji wymaga osobnej decyzji produktowej po ustabilizowaniu MVP.

## Struktura rozdziałów

- `description` pozostaje synopsisem, `description_long` właściwą treścią, a `notes` przechowuje zwykłe notatki.
- Hierarchia ma maksymalnie dwa poziomy: element najwyższego poziomu i jego bezpośrednie dzieci. Rodzic i dziecko muszą należeć do tego samego projektu oraz tej samej sekcji; zachowanie hierarchii w szkicach pozwala przenosić cały rozdział bez utraty struktury.
- `chapter_number` jest numerem nadawanym przez użytkownika, wyświetlanym bez przeliczania i stanowiącym podstawową kolejność rozdziałów rękopisu.
- `chapter_number` podrozdziału jest dodatnim lokalnym numerem nadawanym przez użytkownika. Interfejs łączy go z numerem rodzica, np. lokalny numer `2` pod rodzicem `3` wyświetla jako `3.2`.
- Numer główny jest unikalny wśród głównych rozdziałów projektu, a numer lokalny podrozdziału tylko wśród dzieci tego samego rodzica. Luki są dozwolone i usunięcie elementu nie przenumerowuje pozostałych.
- `sort_order` pozostaje technicznym polem struktury i kolejnością zapasową dla elementów bez właściwego numeru; nie zastępuje numeracji użytkownika. Listy rękopisu są prezentowane rosnąco według `chapter_number`.
- Zmiana struktury przez drag-and-drop korzysta z jednej autoryzowanej operacji transakcyjnej. Przy zmianie kolejności rękopisu zachowywany jest istniejący uporządkowany zestaw numerów, który zostaje przypisany elementom zgodnie z nową pozycją; szkice zachowują przechowywane numery poza aktywną numeracją.
- Rozdział posiadający dzieci nie jest usuwany kaskadowo. API blokuje taką operację odpowiedzią `409 Conflict`, dopóki dzieci nie zostaną przeniesione lub usunięte jawnie.

## Treść HTML rozdziałów

- Właściwa treść rozdziału pozostaje HTML-em w polu `description_long` i jest edytowana w SPA przez TinyMCE Cloud bez dodatków premium i bez obrazów osadzanych w treści.
- TinyMCE działa jako komponent niekontrolowany: React przechowuje stan zmiany, a HTML jest pobierany z instancji dopiero podczas jawnego zapisu.
- Backend oczyszcza nową i aktualizowaną treść przez `symfony/html-sanitizer` według jawnej listy obejmującej akapity, nagłówki, podstawowe formatowanie, listy, cytaty, łamania wiersza i bezpieczne odnośniki.
- Style czcionki, rozmiaru, interlinii, wyrównania, wcięcia i kolorów są zachowywane wyłącznie dla wartości udostępnionych przez edytor. Pozostałe właściwości CSS, skrypty, ramki, atrybuty zdarzeń i niebezpieczne schematy adresów nie są zapisywane. Istniejące rekordy nie są przepisywane migracją.

## Elementy świata

- Kategorie elementów świata są przechowywane w `world_element_categories`, a należące do nich obiekty w `world_elements`.
- Własność elementu wynika z kategorii i projektu; element nie otrzymuje osobnego `project_id` ani `user_id`.
- Nazwa kategorii jest unikalna w projekcie bez uwzględniania wielkości liter i otaczających spacji. Nazwy elementów mogą się powtarzać.
- Postacie i elementy świata korzystają z jednego mechanizmu definicji i wartości atrybutów, zachowując osobne zakresy domenowe.
- Element świata przechowuje jeden opcjonalny `image_path`. API zapisuje pliki w `world-elements/` przez `PublicImageStorage`, usuwa zastępowane pliki dopiero po udanym zapisie bazy i sprząta obrazy elementów podczas usuwania projektu. Galerie pozostają poza tym etapem.
- Kategorie „Lokalizacje”, „Przedmioty” i „Magia” nie powstają automatycznie. Przyszły interfejs pokaże je jako propozycje wymagające świadomej akcji użytkownika.
- API nie usuwa kategorii zawierającej elementy i zwraca wtedy `409 Conflict`; kaskada bazy pozostaje potrzebna wyłącznie do usuwania całego projektu oraz operacji infrastrukturalnych.

## Wspólny system atrybutów

- Definicje atrybutów postaci i kategorii elementów świata korzystają ze wspólnej tabeli `attribute_definitions`; ich zakres rozróżniają `target_type`, kategoria i techniczny `scope_key`.
- Nazwa definicji jest unikalna po normalizacji w obrębie zakresu: całego projektu dla postaci albo pojedynczej kategorii dla elementów świata.
- Wartości postaci i elementów świata korzystają ze wspólnej tabeli `attribute_values`. Dokładnie jedna encja i dokładnie jedna kolumna wartości muszą być ustawione.
- MVP obsługuje typy `text` i `number`; liczby są przechowywane jako `DECIMAL(20,6)`, bez użycia typu zmiennoprzecinkowego.
- Wspólne tabele definicji i wartości są jedynym źródłem danych atrybutów; wcześniejszy, projektowy mechanizm został usunięty bez migracji danych roboczych.
- Definicje są zarządzane przez jedno API z dwoma kontekstami: projekt określa zakres postaci, a kategoria określa zakres elementów świata. Klient nie może ustawiać pól zakresu ani kolejności.
- Typ używanej definicji nie jest automatycznie konwertowany. Zmiana typu i zwykłe usunięcie są blokowane odpowiedzią `409`, jeśli istnieją wartości; wymuszone usunięcie wymaga jawnego `force=true` i usuwa wartości kaskadowo.
- Nowe definicje otrzymują kolejny `sort_order` w swoim zakresie. Ręczne porządkowanie definicji pozostaje poza bieżącym etapem.
- Synchronizacja wartości przyjmuje pełną mapę `definition_id => value` dla jednej encji. Wartość `null`, pusty tekst, tekst złożony z białych znaków oraz pominięcie definicji usuwają jej dotychczasową wartość. Brak całego pola `attribute_values` oznacza, że kontroler nie wywołuje synchronizacji i pozostawia wartości bez zmian.
- Cały payload jest walidowany przed zapisem, a zapis odbywa się w jednej transakcji. Postać może używać wyłącznie definicji `character` swojego projektu, a element świata wyłącznie definicji `world_element` swojego projektu i bieżącej kategorii.
- Tekst ma limit 10 000 znaków. Liczby są przyjmowane jako liczby całkowite albo zwykłe ciągi dziesiętne, mają najwyżej 14 cyfr części całkowitej i 6 miejsc po przecinku oraz są normalizowane bez użycia `float`, zgodnie z `DECIMAL(20,6)`.
- API encji przyjmuje `attribute_values` jako obiekt w żądaniu JSON, a w `multipart/form-data` jako string zawierający obiekt JSON. Brak pola zachowuje wartości, obecna mapa jest pełną synchronizacją, a `{}` usuwa wszystkie wartości encji.
- Szczegóły, utworzenie i aktualizacja encji zwracają `attribute_values` jako obiekt `definition_id => value`; liczby pozostają stringami. Lekkie listy nie dołączają wartości.
- Dane encji i wartości są zapisywane w jednej transakcji. Nowy obraz jest sprzątany po dowolnym błędzie, a poprzedni plik jest usuwany dopiero po powodzeniu całej transakcji.
- Frontend utrzymuje jeden stan definicji dla aktywnego zakresu i współdzieli neutralne komponenty pól oraz zarządzania między modułami postaci i elementów świata.

## Sekcje opisowe postaci

- Definicje sekcji są wspólne dla wszystkich postaci jednego projektu i mają stabilną kolejność `sort_order`, a treść każdej definicji jest przechowywana osobno dla konkretnej postaci.
- Brak rekordu treści oznacza pustą sekcję. Dodanie definicji nie tworzy automatycznie pustych rekordów dla istniejących postaci.
- MVP obsługuje jeden poziom sekcji bez podsekcji i hierarchii.
- Treść sekcji przechowuje długi HTML oczyszczany przed zapisem przez ten sam serwis oparty na `symfony/html-sanitizer`, który obsługuje treść rozdziałów. Surowy payload ma limit 2 000 000 znaków, a HTML pozbawiony rzeczywistej treści jest odrzucany odpowiedzią `422`.
- Zwykłe usunięcie używanej definicji jest blokowane odpowiedzią `409`; jawne `force=true` usuwa definicję i wszystkie jej treści kaskadowo. Usunięcie treści konkretnej postaci jest idempotentne i nie usuwa globalnej definicji.
- Zmiana kolejności przyjmuje dokładnie raz wszystkie identyfikatory definicji projektu i wykonuje aktualizację atomowo.
- Dynamiczne sekcje są jedyną formą długiej treści postaci. Poprzednie pole długiego opisu zostało usunięte ze schematu, modelu, API i SPA bez migracji danych deweloperskich.
- „Wyczyść treść” usuwa zawartość jednej definicji tylko dla bieżącej postaci. „Usuń sekcję” usuwa globalną definicję projektu, a przy istniejących treściach wymaga osobnego świadomego wymuszenia.

## Galeria postaci

- `character_image` pozostaje pojedynczym portretem postaci i nie jest częścią galerii ani jej kolejności.
- Dodatkowe obrazy są osobnymi rekordami `character_gallery_images` z opcjonalnym podpisem i technicznym `sort_order`; nie tworzymy albumów ani drugiego oznaczenia obrazu głównego.
- Jedno żądanie dodaje jeden plik do katalogu `character-gallery/`. API zwraca publiczny URL, ale nie ujawnia wewnętrznej ścieżki dyskowej.
- Zmiana kolejności przyjmuje dokładnie raz wszystkie identyfikatory galerii danej postaci i wykonuje zapis atomowo.
- Położenie galerii pośród sekcji opisowych jest wspólnym ustawieniem projektu, ponieważ same definicje sekcji również są wspólne dla wszystkich postaci. `null` oznacza pozycję końcową, dzięki czemu nowe definicje nie są dodawane za galerią ustawioną na końcu.
- Plik jest usuwany dopiero po udanym usunięciu rekordu. Usunięcie postaci lub projektu zbiera ścieżki galerii przed kaskadą bazy i sprząta wyłącznie należące do niego pliki.
- Interfejs React galerii, masowe przesyłanie, miniatury serwerowe i użycie obrazu galerii jako portretu pozostają osobnymi etapami.
