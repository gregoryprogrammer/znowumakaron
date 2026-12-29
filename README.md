# Znowu Makaron?!

Domowa książka kucharska Sandry i Grzegorza. W pierwszej wersji publikujemy okładkę z zapowiedzią. Przepisy, produkty i lista zakupów pojawią się w kolejnych etapach.

## Uruchomienie

Użyj Node.js 24 LTS z npm. W katalogu projektu wykonaj kolejno

```sh
npm ci
npm run dev
```

Otwórz [lokalny podgląd](http://localhost:4321/). Treść strony znajduje się w [index.astro](src/pages/index.astro), a style w [cover.css](src/styles/cover.css). Fonty i ilustracje są lokalne. Licencje fontów znajdują się w [public/licenses](public/licenses/).

## Weryfikacja

- `npm run check` sprawdza typy TypeScript i komponenty Astro.
- `npm run build` generuje statyczną stronę w katalogu `dist/`.
- `npm run preview` uruchamia lokalny podgląd wygenerowanej strony.

## GitHub Pages

W ustawieniach repozytorium wybierz **Settings → Pages → Source → GitHub Actions**. [Workflow](.github/workflows/pages.yml) sprawdza i publikuje stronę po wysłaniu zmian na gałąź `master`. Można go też uruchomić ręcznie.

Podczas publikacji GitHub Pages przekazuje adres i ścieżkę do konfiguracji Astro przez `PAGES_ORIGIN` i `PAGES_BASE_PATH`. Po podłączeniu domeny `znowumakaron.pl` uruchom workflow ponownie, żeby przebudować stronę dla nowego adresu.

Okładka zawiera znacznik `noindex`. Strona po publikacji jest dostępna bez logowania.
