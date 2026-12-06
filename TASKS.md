# Zadania

## Teraz

- [ ] Ujednolicić niespójne trasy między SPA i API.

## Następne

- [ ] Podłączyć `Dotyczy` w SPA: wspólny selektor i chipy, filtry kolekcji oraz sekcje dotyczących notatek i zadań na obsługiwanych encjach.
- [ ] Wykonać finalny polish przestrzeni elementów świata i uporządkować jej arkusze CSS.
- [ ] Dodać kierunkowość relacji jako osobny kontrakt danych i interfejs.

## Później

- [ ] Niski priorytet: usunąć zbędny poziomy scrollbar pojawiający się podczas dodawania nowego wiersza na liście zadań.
- [ ] Zaplanować kontrolowany dostęp do plików obrazów przed wprowadzeniem prywatnych materiałów.
- [ ] Po MVP zdecydować, czy i kiedy wdrożyć weryfikację adresu e-mail.

## Zakończone

- [x] Dodano backendowy fundament `Dotyczy` dla notatek i zadań: stabilne aliasy, atomową synchronizację, wyszukiwarkę celów, backlinki, filtry i cleanup.
- [x] Dodano lokalne przypomnienia o terminach zadań z przełącznikiem, chronionym endpointem, globalnym dzwonkiem i komunikatem najpilniejszego terminu.
- [x] Dodano rozszerzalne kolumny listy notatek oraz kolumnę do podłączania wielu zadań; jedno zadanie może być współdzielone przez wiele notatek.
- [x] Dodano chronologiczne listy notatek i zadań, przypinanie z powrotem na pierwotne miejsce oraz zbiorcze przypinanie i usuwanie zaznaczonych wierszy.
- [x] Dodano projektowy katalog czterech statusów zadań w trzech kategoriach oraz board grupowany według etapów.
- [x] Dodano pełne strony zadań z autosave oraz pełne i szybkie tworzenie notatek i zadań we wszystkich widokach kolekcji.
- [x] Uporządkowano notatki i zadania we wspólnym layoucie kolekcji z osobnymi trasami, wyszukiwaniem i zapamiętywanymi widokami.
- [x] Zintegrowano zadania projektu z edytorem notatki przy zachowaniu wspólnego globalnego widoku „Zadania”.
- [x] Przekształcono wpisy checklisty w pełnoprawne zadania projektu z opcjonalnym przypisaniem do notatki.
- [x] Dodano collection-first frontend notatek z listą, galerią, osobnymi stronami dokumentów, autosave i globalnym widokiem zadań.
- [x] Dodano backendowy fundament notatek projektu i wspólnej checklisty „Do zrobienia”.
- [x] Podłączono galerię obrazów do wiki-like szczegółów postaci wraz z lightboxem i panelem zarządzania.
- [x] Dodano backendowy fundament galerii postaci z podpisami, kolejnością, chronionym API i bezpiecznym cyklem życia plików.
- [x] Zintegrowano sekcje opisowe postaci z wiki-like SPA i usunięto poprzednie pole długiego opisu postaci.
- [x] Dodano backendowy fundament wspólnych definicji i indywidualnych treści sekcji opisowych postaci.
- [x] Dodano chronione API definicji i treści sekcji postaci z porządkowaniem, bezpiecznym usuwaniem i sanitizacją HTML.
- [x] Utworzono bazową strukturę backendu i API dla głównych zasobów.
- [x] Dodano podstawowy backendowy przepływ rejestracji, logowania, wylogowania i bieżącego użytkownika.
- [x] Zintegrowano sesyjne uwierzytelnianie cookie + Sanctum z React SPA, obejmując logowanie, bieżącego użytkownika, ochronę widoków i wylogowanie.
- [x] Dodano rejestrację użytkownika w React SPA wraz z obsługą walidacji formularza.
- [x] Zabezpieczono endpointy domenowe i powiązano projekty oraz zasoby zależne z zalogowanym właścicielem.
- [x] Dodano GitHub Actions CI dla backendowego PHPUnit oraz lintowania i buildu React SPA.
- [x] Przekształcono główny widok projektów w dashboard zalogowanego użytkownika.
- [x] Przeniesiono profil, zmianę hasła, usunięcie konta i reset hasła do React SPA.
- [x] Usunięto przejściowy frontend Inertia, jego zależności i rootowy build oraz pozostawiono React SPA jako jedyny interfejs.
- [x] Dodano dwukolumnową przestrzeń roboczą grafu relacji: avatary, wspólny combobox, widok sąsiedztwa, filtry, interakcje bezpośrednie, tryb rozszerzony i lokalne scenariusze 100/200 postaci.
- [x] Dodano lokalne zapisywanie i resetowanie układu grafu osobno dla użytkownika, projektu i scenariusza developerskiego.
- [x] Dodano etapowy wybór źródła i celu relacji bezpośrednio na grafie, z anulowaniem, obsługą `Escape` i ochroną przed duplikowaniem par postaci.
- [x] E1: Ukończono spójny interfejs grafu relacji obejmujący odchudzony toolbar, legendę-filtr na canvasie i kontekstowy prawy panel.
- [x] T2: Ujednolicono szczegóły, formularz i pełną listę relacji w jednym kontekstowym panelu grafu.
- [x] T4: Dodano tymczasową linię podglądu podczas wyboru i zatwierdzania nowej relacji.
- [x] Dodano właścicielską zmianę nazwy relacji w API i podłączono ją do wspólnego kafelka edycji w SPA.
- [x] E2: Dodano backendowy model treści i dwupoziomowej struktury rozdziałów z migracją istniejących danych.
- [x] E2: Dodano frontendową przestrzeń roboczą rozdziałów z drzewem rękopisu, szkicami i panelem informacji.
- [x] E2: Dodano edycję treści rozdziału w TinyMCE, wspólny zapis synopsis i notatek oraz serwerową sanitację HTML.
- [x] E2: Dodano tworzenie, zwijanie, edycję i usuwanie jednego poziomu podrozdziałów z lokalną numeracją użytkownika.
- [x] E2: Dodano transakcyjne porządkowanie rękopisu, podrozdziałów i szkiców metodą drag-and-drop.
- [x] Dodano backendowy fundament kategorii i elementów świata bez API, frontendu oraz dynamicznych atrybutów.
- [x] Dodano chronione API listowania, tworzenia, zmiany nazwy i bezpiecznego usuwania kategorii elementów świata.
- [x] Dodano chronione API elementów świata z wyszukiwaniem, pojedynczym obrazem i bezpiecznym cyklem życia plików.
- [x] Dodano przestrzeń roboczą elementów świata z zarządzaniem kategoriami, propozycjami początkowymi, wyszukiwaniem i odczytową listą elementów.
- [x] Dodano tworzenie, szczegóły, edycję i usuwanie elementów świata wraz z obsługą jednego opcjonalnego obrazu.
- [x] Dodano relacyjny fundament wspólnych definicji i wartości atrybutów dla postaci oraz elementów świata.
- [x] Dodano wspólne API definicji atrybutów dla postaci i kategorii elementów świata.
- [x] Dodano wspólny, transakcyjny synchronizator wartości atrybutów postaci i elementów świata.
- [x] Zintegrowano wspólne wartości atrybutów z atomowym tworzeniem, szczegółami i aktualizacją postaci oraz elementów świata.
- [x] Dodano zarządzanie definicjami kategorii oraz dynamiczne wartości atrybutów do formularzy i szczegółów elementów świata.
- [x] Przełączono formularze i szczegóły postaci na wspólne definicje oraz wartości atrybutów.
- [x] Usunięto poprzedni mechanizm atrybutów i jego osobny ekran; wspólny system jest jedynym źródłem danych.
- [x] Potwierdzono podstawowy przepływ auth zestawem 15 testów i 80 asercji.
- [x] Utworzono bazową dokumentację statusu, decyzji, zadań i rejestru zmian.
