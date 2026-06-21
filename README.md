# Wykaz zadań — głosowy dziennik (PWA)

Głosowy notatnik zadań dziennych na tle kalendarza. React + Vite + TypeScript,
Tailwind CSS, persystencja w IndexedDB (`idb`), rozpoznawanie mowy przez Web Speech
API (`webkitSpeechRecognition`, język **pl-PL**). Aplikacja jest instalowalna i działa
offline (manifest + service worker generowany przez `vite-plugin-pwa`).

## Funkcje

- **Kalendarz miesięczny** jako ekran główny — strzałki `‹ ›` zmieniają miesiąc,
  przycisk **Dziś** wraca do bieżącego. Dni z zadaniami mają kropkę w kolorze
  najwyższego priorytetu (czerwony / pomarańczowy / szary).
- **Widok dnia** — lista zadań + duży przycisk mikrofonu (FAB).
- **Dodawanie głosem** — tapnięcie mikrofonu uruchamia nasłuch z transkrypcją na
  żywo; tekst jest edytowalny przed zapisem. Do tego opcjonalna **godzina**,
  **priorytet** (Wysoki / Średni / Niski, domyślnie Średni) i **komentarz** —
  również dyktowany osobnym mikrofonem.
- **Fallback klawiaturowy** zawsze dostępny; gdy przeglądarka nie wspiera Web Speech
  API, pokazywany jest komunikat i pozostaje ręczne wpisywanie.
- **Sortowanie listy** (jedna funkcja, `src/sort.ts`):
  1. najpierw zadania **z godziną**, rosnąco po godzinie,
  2. potem zadania **bez godziny**,
  3. w grupie bez godziny malejąco po priorytecie, a przy remisie po `createdAt`.
- **Odhaczanie** zadań (wyszarzone + przekreślone, zostają na liście), edycja, usuwanie.
- Dane trzymane lokalnie w **IndexedDB** — przeżywają zamknięcie aplikacji i tryb offline.
  Bez logowania, bez serwera.

## Wymagania

- Node.js 18+ (testowane na Node 24) i npm.

## Uruchomienie (tryb deweloperski)

```bash
npm install
npm run dev
```

Vite wystartuje na `http://localhost:5173`. Otwórz ten adres w przeglądarce.

> Rozpoznawanie mowy działa w przeglądarkach opartych na Chromium (Chrome, Edge).
> Wymaga **HTTPS** lub `localhost` oraz zgody na dostęp do mikrofonu.

## Build produkcyjny

```bash
npm run build      # typecheck (tsc) + bundla do folderu dist/
npm run preview    # lokalny podgląd zbudowanej wersji (http://localhost:4173)
```

Zawartość `dist/` (statyczne pliki + `sw.js`, `manifest.webmanifest`) wgraj na dowolny
hosting serwujący po **HTTPS** (np. Netlify, Vercel, GitHub Pages, własny serwer).
HTTPS jest konieczny do działania service workera, instalacji PWA i mikrofonu.

## Instalacja PWA na telefonie (Android / Chrome)

1. Otwórz opublikowany adres aplikacji (przez HTTPS) w **Chrome** na telefonie.
2. Dotknij menu **⋮** (trzy kropki) w prawym górnym rogu.
3. Wybierz **„Zainstaluj aplikację"** lub **„Dodaj do ekranu głównego"**.
4. Potwierdź — ikona pojawi się na ekranie głównym i aplikacja uruchomi się w trybie
   pełnoekranowym (standalone), działając również offline.

Na **iOS (Safari)**: przycisk **Udostępnij** → **„Do ekranu początkowego"**.
(Uwaga: Web Speech API bywa ograniczone na iOS — fallback klawiaturowy zawsze działa.)

Przy pierwszym dyktowaniu przeglądarka poprosi o **zgodę na mikrofon** — należy ją
zaakceptować.

## Struktura projektu

```
src/
  App.tsx                 # stan aplikacji, przełączanie kalendarz ↔ dzień, mutacje
  main.tsx                # bootstrap + rejestracja service workera
  types.ts                # model Task, etykiety i wagi priorytetów
  sort.ts                 # JEDYNA funkcja sortująca zadania dnia
  db.ts                   # warstwa IndexedDB (idb)
  speech.ts               # hook useSpeech — Web Speech API, pl-PL, transkrypcja live
  dates.ts                # pomocniki dat (siatka miesiąca, formatowanie PL)
  ui.ts                   # kolory priorytetów, generator id
  index.css               # Tailwind + motyw ciemny, animacje mikrofonu
  components/
    CalendarView.tsx      # widok miesiąca z kropkami priorytetu
    DayView.tsx           # lista zadań dnia + FAB mikrofonu
    TaskItem.tsx          # pojedyncze zadanie (checkbox, priorytet, komentarz)
    TaskEditor.tsx        # modal dodawania/edycji z dyktowaniem głosowym
```
