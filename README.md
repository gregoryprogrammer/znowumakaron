# Znowu Makaron?!

Domowa książka kucharska Sandry i Grzegorza. Pierwsze dwa wspólne przepisy to pankejki z serkiem wiejskim i pankejki na mleku. Z okładki przycisk „Zobacz przepisy” prowadzi do [katalogu](src/pages/przepisy/index.astro).

## Pierwsze przepisy

- [Pankejki z serkiem wiejskim](http://localhost:4321/przepisy/pankejki-z-serkiem-wiejskim/)
- [Pankejki na mleku](http://localhost:4321/przepisy/pankejki-na-mleku/)

Linki działają po uruchomieniu lokalnego podglądu na domyślnym porcie. [Dane przepisów i produktów](src/data/recipes.ts) zasilają katalog oraz [szablon strony](src/pages/przepisy/[slug].astro). Przy 1× z każdej wersji wychodzi około siedmiu pankejków na śniadanie dla dwóch osób. Mnożnik zmienia ilości składników bez przeliczania liczby osób. Gramatury mleka i kefiru podajemy zgodnie z domową kartką.

Ulubione, mnożniki, odhaczenia i lista zakupów są wspólne dla stron na tym samym urządzeniu i adresie w jednej przeglądarce. Zapis korzysta z `localStorage`. Synchronizacja między urządzeniami oraz układy sklepów pozostają w planach.

## Projekt aplikacji

- [Galeria makiet na komputerze i telefonie](docs/makiety/README.md)
- [Styl, ilustracje i układy ekranów](docs/STYL.md)
- [Ustalenia funkcjonalne, pomysły i otwarte pytania](FUNKCJONALNOSCI.md)

Interaktywne makiety można otworzyć w przeglądarce bez instalowania zależności. Wybierz [katalog](docs/makiety/katalog.html), [przepis](docs/makiety/przepis.html) lub [listę zakupów](docs/makiety/zakupy.html). Na GitHubie pobierz wybrany plik HTML i otwórz go lokalnie. Każda makieta ma własne dane przykładowe. Pliki w `docs/` pozostają poza publikacją Astro.

## Uruchomienie

Użyj Node.js 24 LTS z npm. W katalogu projektu wykonaj kolejno

```sh
npm ci
npm run dev
```

Otwórz [lokalny podgląd](http://localhost:4321/). Treść okładki znajduje się w [index.astro](src/pages/index.astro), a style w [cover.css](src/styles/cover.css). Fonty i ilustracje są lokalne. Licencje fontów znajdują się w [public/licenses](public/licenses/).

## Weryfikacja

- `npm run check` sprawdza typy TypeScript i komponenty Astro.
- `npm run build` generuje statyczną stronę w katalogu `dist/`.
- `npm run preview` uruchamia lokalny podgląd wygenerowanej strony.

## GitHub Pages

W ustawieniach repozytorium wybierz **Settings → Pages → Source → GitHub Actions**. [Workflow](.github/workflows/pages.yml) sprawdza i publikuje stronę po wysłaniu zmian na gałąź `master`. Można go też uruchomić ręcznie.

Podczas publikacji GitHub Pages przekazuje adres i ścieżkę do konfiguracji Astro przez `PAGES_ORIGIN` i `PAGES_BASE_PATH`. Po podłączeniu domeny `znowumakaron.pl` uruchom workflow ponownie, żeby przebudować stronę dla nowego adresu.

Okładka zawiera znacznik `noindex`. Strona po publikacji jest dostępna bez logowania.

## Prawa autorskie i licencje

„Znowu Makaron?!” to osobista książka kucharska Sandry i Grzegorza. Obecnie prowadzimy ją niekomercyjnie.

**© 2026 Sandra i Grzegorz. Wszelkie prawa zastrzeżone** w zakresie przysługujących nam praw do kodu, tekstów i grafiki. Nie udzielamy otwartej licencji na projekt. Jeśli chcesz wykorzystać nasze materiały w zakresie wykraczającym poza uprawnienia wynikające z prawa lub [warunków GitHuba](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service), poproś nas o zgodę.

Fonty i inne zasoby zewnętrzne zachowują własne licencje. Ich źródła, warunki użycia i informacje o materiałach przygotowanych z pomocą AI opisujemy w [ASSETS.md](ASSETS.md).
