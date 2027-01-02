# Znowu Makaron?!

Domowa książka kucharska Sandry i Grzegorza. Pierwsze dwa wspólne przepisy to pankejki z serkiem wiejskim i pankejki na mleku. Z okładki przycisk „Zobacz przepisy” prowadzi do [katalogu](src/pages/przepisy/index.astro).

## Pierwsze przepisy

- [Pankejki z serkiem wiejskim](http://localhost:4321/przepisy/pankejki-z-serkiem-wiejskim/)
- [Pankejki na mleku](http://localhost:4321/przepisy/pankejki-na-mleku/)

Linki działają po uruchomieniu lokalnego podglądu na domyślnym porcie. [Przepisy](src/content/recipes/) i [produkty](src/content/products.json) zasilają katalog oraz [szablon strony](src/pages/przepisy/[slug].astro). Przy 1× z każdej wersji wychodzi około siedmiu pankejków na śniadanie dla dwóch osób. Mnożnik zmienia ilości składników bez przeliczania liczby osób. Gramatury mleka i kefiru podajemy zgodnie z domową kartką.

## Jak dodać lub zmienić przepis

### Edytor na stronie

1. W katalogu wybierz **Dodaj przepis** lub użyj ołówka przy daniu. Na stronie dania ten sam formularz otwiera **Edytuj przepis**. [Nowy przepis w lokalnym podglądzie](http://localhost:4321/edytor/).
2. Uzupełnij opis, składniki i przygotowanie. Produkty wybierasz z katalogu, który określa ich jednostki. Ilości dziesiętne można wpisać z przecinkiem lub kropką. Przy „odrobinie” i „do smaku” ilość zostaje opisowa. Strzałki zmieniają kolejność składników i kroków. Krzyżyk usuwa wiersz.
3. Wybierz rodzaj posiłku. Dostępne są cztery opcje — śniadanie, obiad, kolacja i uniwersalny. Nowy przepis można opublikować bez ilustracji. Strona pokaże wtedy talerz z sercem. Edytor zachowuje ilustrację i opis, jeśli przepis już je ma.
4. Sprawdź **Podgląd** i kliknij **Eksportuj JSON**. Nazwa nowego pliku powstaje z tytułu i można ją poprawić. Przy edycji istniejącego przepisu pozostaje stała. Jeżeli przeglądarka dopisała np. ` (1)`, usuń ten dopisek.
5. Umieść pobrany plik w [src/content/recipes/](src/content/recipes/), zastępując poprzedni przy aktualizacji. Sprawdź stronę poleceniami `npm run check` i `npm run build`, potem zrób commit i push na `master`.

Formularz działa lokalnie w przeglądarce. Odświeżenie strony przywraca wersję z repozytorium. Eksport pobiera plik na urządzenie. Publikacja następuje dopiero po wysłaniu zmian na GitHub. Nowe produkty dopisujemy w katalogu produktów przed użyciem w edytorze.

### Ręczna edycja plików

Dane zapisujemy w JSON. Astro Content Collections wczytuje je podczas budowania strony. Edycja pojedynczego przepisu wymaga zmiany jednego pliku, o ile produkty są już w katalogu.

1. W [katalogu produktów](src/content/products.json) znajdź identyfikatory składników. Dopisz brakujące produkty pod nowymi kluczami. Podaj `name`, `department` z [listy działów](src/data/route.ts) oraz `unit` dla każdego produktu używanego w przepisie. Opcjonalne `tile` wskazuje ilustrację. W [arkuszach 6 × 6](src/assets/zakupy/) podaj nazwę pliku bez rozszerzenia i numer pola od 0 do 35, licząc wierszami od lewego górnego rogu. Na przykład `["owoce", 1]` oznacza jabłko. Dwa wcześniejsze arkusze używają samych numerów (0–8 i 9–24). Bez ikony pojawi się koszyk.
2. Skopiuj np. [pankejki na mleku](src/content/recipes/pankejki-na-mleku.json) do [folderu przepisów](src/content/recipes/). Użyj nazwy w rodzaju `makaron-z-pomidorami.json`. Nazwa bez rozszerzenia wyznacza adres strony. Zachowuj istniejące nazwy plików i klucze produktów przy edycji, bo korzystają z nich ulubione, lista zakupów i trasy sklepów.
3. Zmień tytuł, opis, trudność i opis porcji dla 1×. W polu `meal` wpisz `Śniadanie`, `Obiad`, `Kolacja` lub `Uniwersalny`. W polu `author` wpisz `wspólny`, `Sandra` lub `Grzegorz`. Pole `order` ustala kolejność w katalogu. Po imporcie możesz dodać [okrągłą ilustrację](docs/STYL.md#okrągłe-ilustracje-dań) do `src/assets/`. W przepisie uzupełnij wtedy `image` ścieżką względem pliku JSON, np. `../../assets/makaron.webp`, a `alt` opisem ilustracji.
4. W `ingredients` wpisz składniki w kolejności wyświetlania. Wpis `{"product": "kefir", "amount": 30, "alternative": "woda gazowana"}` oznacza 30 g kefiru z opcjonalnym zamiennikiem. Jednostka pochodzi z produktu. Dla ilości opisowej, np. „odrobina” masła, użyj `null` zamiast liczby.
5. Uzupełnij `steps` tytułami i opisami kroków. Opcjonalne `note` zawiera wskazówkę, a `related` nazwę pliku polecanego przepisu bez rozszerzenia. Usuń te pola, jeśli ich nie potrzebujesz.
6. Uruchom `npm run check` i `npm run build`. [Schematy](src/content.config.ts) sprawdzają strukturę, a [kod budujący katalog](src/data/catalog.ts) weryfikuje powiązania między przepisami, produktami i trasami. Po sprawdzeniu podglądu opublikuj zmiany przez push na `master`.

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

Każdy sklep ma osobny plik w [src/data/stores](src/data/stores/). Nazwa pliku bez rozszerzenia jest stałym identyfikatorem. Astro automatycznie wczyta nowe pliki JSON podczas budowania. Pole `name` zawiera nazwę placówki. Tablica `departments` określa kolejność [działów](src/data/route.ts), a tablica `products` w każdym dziale określa kolejność [produktów](src/content/products.json). Każdy dział ma własny identyfikator `id` i nazwę `name`. Zmiana nazwy zachowuje identyfikator. Przypisanie produktu do działu dotyczy tylko tej placówki. Produkty i działy spoza konfiguracji trafiają na koniec odpowiedniej listy.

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

- `node --test tests/*.test.mjs` sprawdza katalog, eksport przepisów, przeliczanie składników i zapisywanie tras sklepów.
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
