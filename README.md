# Znowu Makaron?!

Domowa książka kucharska Sandry i Grzegorza. Pierwsze dwa wspólne przepisy to pankejki z serkiem wiejskim i pankejki na mleku. Z okładki przycisk „Zobacz przepisy” prowadzi do [katalogu](src/pages/przepisy/index.astro).

## Pierwsze przepisy

- [Pankejki z serkiem wiejskim](http://localhost:4321/przepisy/pankejki-z-serkiem-wiejskim/)
- [Pankejki na mleku](http://localhost:4321/przepisy/pankejki-na-mleku/)

Linki działają po uruchomieniu lokalnego podglądu na domyślnym porcie. [Przepisy](src/data/recipes.ts) i [produkty](src/data/products.ts) zasilają katalog oraz [szablon strony](src/pages/przepisy/[slug].astro). Przy 1× z każdej wersji wychodzi około siedmiu pankejków na śniadanie dla dwóch osób. Mnożnik zmienia ilości składników bez przeliczania liczby osób. Gramatury mleka i kefiru podajemy zgodnie z domową kartką.

## Lista zakupów

Plus przy daniu dodaje składniki, a haczyk otwiera [listę zakupów](http://localhost:4321/zakupy/). Produkty z obu przepisów sumują się automatycznie. Przycisk **Dodaj produkt** pozwala dopisać np. truskawki i syrop klonowy.

Pierwszy sklep to **Lidl - Braniborska**. Na zakupach widać tylko potrzebne produkty. Przełącznik **Ukryj kupione** chowa odhaczone pozycje. Wybrany sklep, zakupy, ulubione, mnożniki i odhaczenia zostają w `localStorage` w danej przeglądarce. Synchronizacja zakupów między telefonami pozostaje w planach.

### Aktualizacja trasy sklepu

1. Na stronie zakupów wybierz sklep i kliknij **Edytuj trasę**. Edytor pokazuje całą trasę, również przy pustej liście zakupów.
2. Użyj **Dodaj dział** lub ołówka obok nazwy, aby zmienić nazwę albo usunąć dział. Przy usuwaniu działu z produktami wskaż, dokąd je przenieść. Trafią na koniec wybranego działu w dotychczasowej kolejności.
3. W edytorze użyj **Dodaj produkt**, wpisz nazwę lub wybierz podpowiedź i wskaż dział. **Dodaj do trasy** umieszcza produkt na końcu działu. Bieżące zakupy pozostają bez zmian. Kliknij nazwę produktu, aby zmienić jego nazwę w tym sklepie, przenieść go do innego działu lub wybrać **Usuń z trasy**. Po potwierdzeniu usunięcia produkt nadal może wystąpić w zakupach, np. jako składnik przepisu. Ponowne otwarcie edytora pokazuje wyłącznie pozycje trasy. Przesuwaj działy oraz produkty w każdym dziale strzałkami, przeciągając uchwyt lub dotykając go i wybierając pozycję.
4. Kliknij **Eksportuj JSON**. Przeglądarka pobierze plik o nazwie wybranej placówki i pokaże nową kolejność do odświeżenia strony. **Anuluj** odrzuca bieżącą edycję.
5. Przejrzyj plik i zastąp nim [src/data/stores/lidl-braniborska.json](src/data/stores/lidl-braniborska.json). Eksport obejmuje również identyfikatory dopisanych produktów. Identyfikatory z prefiksem `extra:` i nazwy produktów dla tego sklepu w polu `productNames` będą publiczne po wdrożeniu. Ilości, wybrane dania i odhaczenia pozostają w przeglądarce.
6. Sprawdź zmianę, zrób commit i push na `master`. GitHub Pages opublikuje trasę dla wszystkich.

Każdy sklep ma osobny plik w [src/data/stores](src/data/stores/). Nazwa pliku bez rozszerzenia jest stałym identyfikatorem. Astro automatycznie wczyta nowe pliki JSON podczas budowania. Pole `name` zawiera nazwę placówki. Tablica `departments` określa kolejność [działów](src/data/route.ts), a tablica `products` w każdym dziale określa kolejność [produktów](src/data/products.ts). Każdy dział ma własny identyfikator `id` i nazwę `name`. Zmiana nazwy zachowuje identyfikator. Przypisanie produktu do działu dotyczy tylko tej placówki. Produkty i działy spoza konfiguracji trafiają na koniec odpowiedniej listy.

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

- `node --test tests/route.test.mjs` sprawdza zapisywanie tras także przy częściowej liście zakupów.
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
