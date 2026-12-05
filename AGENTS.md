# Instrukcje pracy w repozytorium Story Manager

## Zapisywanie postępów pracy

Po wykonaniu zadania aktualizuj dokumentację wyłącznie w zakresie faktycznie wprowadzonych zmian.

### `PROJECT_STATUS.md`

Aktualizuj, gdy zmienia się rzeczywisty stan działających funkcji lub architektury projektu.

- Opisuj aktualny stan, a nie historię wykonywania zadania.
- Nie oznaczaj prototypu jako ukończonej funkcji.
- Nie dopisuj drobnych poprawek wizualnych, jeżeli nie zmieniają możliwości aplikacji.
- Zachowuj zwięzłość i zgodność z kodem.

### `TASKS.md`

Aktualizuj kolejkę zadań zgodnie z rzeczywistym stanem.

- Ukończone elementy przenoś do sekcji `Zakończone`.
- Następne uzgodnione zadanie umieszczaj w odpowiedniej sekcji.
- Nie oznaczaj zadania jako ukończonego, jeżeli pozostały wymagane testy albo blokady.
- Znaleziony dług techniczny zapisuj tylko wtedy, gdy jest konkretny i potwierdzony.
- Nie rozszerzaj samodzielnie zakresu produktu.

### `docs/decisions.md`

Aktualizuj tylko wtedy, gdy podjęto trwałą decyzję architektoniczną lub produktową.

Każdy wpis powinien określać:

- przyjęte rozwiązanie;
- jego zakres;
- najważniejsze ograniczenia;
- odłożone elementy;
- istotną semantykę danych lub API.

Nie zapisuj tutaj zwykłego przebiegu implementacji ani szczegółów kosmetycznych.

### `docs/worklog.md`

Dodawaj krótki wpis po zakończeniu istotnego etapu pracy.

Wpis powinien zawierać:

- datę;
- zakres;
- wynik;
- wykonane kontrole i testy;
- znane ostrzeżenia lub pozostawiony dług techniczny.

Przykład:

```md
## YYYY-MM-DD — Nazwa etapu

- Zakres: krótki opis wykonanej pracy.
- Wynik: co rzeczywiście działa po zmianie.
- Testy: uruchomione polecenia i ich rezultat.
- Uwagi: znane ograniczenia lub świadomie odłożone elementy.
```

Aktualizuj istniejący wpis bieżącego etapu zamiast tworzyć wiele wpisów opisujących kolejne drobne poprawki tego samego zakresu.

### Prywatny worklog

Jeżeli istnieje ignorowany plik `.local-notes/ai-worklog.md`, można zapisywać w nim informacje robocze, takie jak:

- hash lokalnego commita;
- wykonane komendy;
- krótkie wyniki testów;
- ręcznie potwierdzone scenariusze;
- problemy środowiskowe;
- kontekst potrzebny do wznowienia pracy.

Plik musi pozostać ignorowany przez Git i nie może wejść do commita.

### Zasady ogólne

- Nie wspominaj o AI ani agentach w dokumentacji śledzonej przez Git.
- Nie zapisuj sekretów, haseł, tokenów ani danych testowych użytkowników.
- Nie przedstawiaj ręcznej checklisty jako zaliczonej, jeżeli nie została wykonana.
- Nie zapisuj wyniku testu, którego faktycznie nie uruchomiono.
- Dokumentacja musi opisywać stan kodu znajdującego się na aktualnym branchu.
- Nie aktualizuj dokumentacji tylko po to, aby zwiększyć liczbę zmian.
- Przed zakończeniem sprawdź spójność dokumentów oraz uruchom `git diff --check`.
