# Pracownia gitarowa

Strona do ćwiczenia trzech utworów na gitarę klasyczną:

- **Mauro Giuliani** – *Moderato* (nr 18)
- **Feliks Horecki** – *Amusement* op. 18 nr 10
- **Timothy Bowers** – *Ballad* (nr 12)

Dla każdego utworu strona zawiera:

- czytelne nuty przepisane ze zdjęcia (Giuliani i Horecki),
- oryginał nut z dopiskami nauczyciela,
- tryb nagrywania, w którym nuty są na całym ekranie przez cały czas gry,
- wskazówki wykonawcze takt po takcie,
- plan ćwiczeń,
- metronom z trenerem tempa,
- dźwięki do strojenia,
- ocenę nagrania z ćwiczenia,
- historię postępów.

Strona działa w całości w przeglądarce. Nie potrzebuje serwera ani instalacji, a nagrania nigdzie nie są wysyłane.

## Pliki

| Plik | Zawartość |
|---|---|
| `index.html` | struktura strony |
| `style.css` | wygląd (jasny i ciemny motyw) |
| `pieces.js` | treść o utworach: wskazówki, dopiski nauczyciela, plan, tempa, dynamika |
| `analysis.js` | analiza nagrania: uderzenia, tempo, równość ósemek, zawahania, dynamika, strój |
| `app.js` | działanie strony: przełącznik utworów, metronom, wczytywanie nagrań, wyniki, historia |
| `abcjs-basic-min.js` | biblioteka [abcjs](https://github.com/paulrosen/abcjs) 6.4.4 do wyświetlania nut (licencja MIT, w pliku `abcjs-LICENSE.md`) |
| `nuty/*.jpg` | zdjęcia nut |

## Wgranie na GitHub (ręcznie, przez przeglądarkę)

1. Na github.com kliknij **New repository** i nadaj nazwę, np. `gitara`.
2. W nowym repozytorium kliknij **uploading an existing file**.
3. Przeciągnij **całą zawartość** rozpakowanego folderu: pliki i folder `nuty`. `index.html` musi leżeć na samej górze repozytorium, nie w podfolderze.
4. Kliknij **Commit changes**.
5. Otwórz **Settings → Pages**. W polu **Source** wybierz **Deploy from a branch**, a jako gałąź `main` i folder `/ (root)`. Kliknij **Save**.
6. Po 1–2 minutach strona będzie pod adresem `https://TWOJA-NAZWA.github.io/gitara/`.

Każdy utwór ma też własny adres: `#giuliani`, `#horecki` albo `#bowers` na końcu adresu.

## Ważne: prawa autorskie do nut

Repozytorium na darmowym koncie GitHub, z którego działa strona GitHub Pages, jest **publiczne**. Każdy może wtedy zobaczyć i pobrać pliki z folderu `nuty`.

- Utwory Giulianiego i Horeckiego są w domenie publicznej (choć samo wydanie może mieć swoje prawa).
- Utwór **Timothy'ego Bowersa** (ur. 1954) jest chroniony prawem autorskim.

Bezpieczniej nie wgrywać pliku `nuty/bowers.jpg`. Strona działa bez niego normalnie, a w miejscu zdjęcia pokazuje informację o brakującym pliku. Możesz też trzymać repozytorium jako prywatne (GitHub Pages dla prywatnych repozytoriów wymaga płatnego planu) albo zostawić u siebie lokalną kopię z kompletem nut.

## Czytelne nuty

W sekcji **Nuty** przełączasz widok: **Czytelne** albo **Oryginał z dopiskami**. Czytelne nuty są zapisane w `pieces.js` w notacji ABC (pola `abc` dla szerokiego ekranu i `abcNarrow` dla telefonu) i rysowane w przeglądarce przez abcjs.

Przepisałem je ze zdjęć w niskiej rozdzielczości, więc w razie rozbieżności rozstrzyga oryginał. Najmniej pewne miejsca są wymienione pod nutami na stronie. Jeśli coś się nie zgadza, popraw w `pieces.js` daną nutę w obu wersjach: `abc` i `abcNarrow`.

Ballady Bowersa nie przepisałem, bo utwór jest chroniony prawem autorskim. Dla niej strona pokazuje tylko zdjęcie nut.

## Tryb nagrywania

Przycisk **● Nagrywaj z nutami** (w nagłówku utworu, w sekcji Nuty i w sekcji Oceń nagranie) otwiera nuty na cały ekran:

- **Nagrywaj** włącza mikrofon. Licznik czasu pokazuje, że nagranie trwa.
- **Zakończ i oceń** zamyka tryb i od razu uruchamia ocenę.
- Przełącznik **Czytelne / Oryginał** działa także w czasie nagrywania.
- Ekran nie gaśnie w trakcie gry, jeśli przeglądarka na to pozwala (Wake Lock: Chrome, Safari od iOS 16.4).

Jeśli mikrofon jest niedostępny, nuty i tak zostają na ekranie. Możesz wtedy nagrywać się telefonem i wgrać plik później.

## Jak używać oceny nagrania

1. Nagraj cały utwór, np. Dyktafonem w telefonie. Telefon połóż około 1 m od gitary, w cichym pokoju. Metronom ma być wyłączony albo grać w słuchawkach.
2. Wybierz utwór przełącznikiem w prawym górnym rogu.
3. W sekcji **Oceń nagranie** wgraj plik (m4a, mp3, wav, także wideo) albo użyj trybu nagrywania z nutami na ekranie. Na GitHub Pages przeglądarka zapyta o dostęp do mikrofonu.
4. Przy Giulianim i Horeckim zaznacz albo odznacz **Grałem z powtórkami**. Od tego zależy trafność numerów taktów.

Ocena mierzy:

- tempo i jego stałość,
- dryf tempa, czyli przyspieszanie lub zwalnianie,
- równość ósemek, w tym „galop”,
- proporcję długa–krótka w 6/8 u Horeckiego,
- zatrzymania i zawahania,
- dynamikę: u Bowersa w porównaniu z dynamiką zapisaną w nutach,
- przypadkowe akcenty,
- „dziury” w brzmieniu,
- strój względem A = 440 Hz,
- przybliżony udział dźwięków spoza tonacji.

Numery taktów są szacowane, więc traktuj je jako „około”. Strona nie porównuje konkretnych nut ani palcowania. Do tego potrzebne będzie nagranie nauczyciela albo nuty w formacie MusicXML.

Historia ocen i odhaczone etapy planu zapisują się w pamięci przeglądarki (`localStorage`), osobno na każdym urządzeniu.

## Komentarz trenera AI

Karta „Komentarz trenera AI” pojawia się tylko wtedy, gdy strona jest otwarta jako artefakt w Claude. Na GitHub Pages jest ukryta, a cała reszta działa bez niej.

## Zmiana treści

Wskazówki, tempa docelowe i plan ćwiczeń są w `pieces.js`. Tempo zmienisz w polach `target` (tempo docelowe) i `start` (tempo początkowe). Dynamikę Ballady opisuje tablica `dyn` w postaci `[numer taktu, poziom]`, gdzie 1 = p, 2 = mp, 3 = mf, 4 = f.

Nowy utwór dodasz jako kolejny obiekt w `PIECES`, ze zdjęciem w folderze `nuty`. Przełącznik w prawym górnym rogu pokaże go automatycznie.
