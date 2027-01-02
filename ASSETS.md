# Zasoby „Znowu Makaron?!”

Ten rejestr obejmuje wygląd strony i ilustracje w dokumentacji. [Zasady korzystania z projektu](README.md#prawa-autorskie-i-licencje) dotyczą naszych materiałów w zakresie przysługujących nam praw. Zasoby innych autorów zachowują swoje licencje niezależnie od tego, że obecnie prowadzimy stronę niekomercyjnie.

## Fonty

| Krój i plik | Zastosowanie | Autorzy i źródło | Licencja |
| --- | --- | --- | --- |
| [Fraunces 700](src/assets/fonts/fraunces-700.ttf) | Tytuły okładki i makiet | The Fraunces Project Authors · [Google Fonts](https://fonts.google.com/specimen/Fraunces) | [SIL OFL 1.1](public/licenses/fraunces-OFL.txt) |
| [Caveat 600](src/assets/fonts/caveat-600.ttf) | Podpisy i odręczne dopiski | The Caveat Project Authors · [Google Fonts](https://fonts.google.com/specimen/Caveat) | [SIL OFL 1.1](public/licenses/caveat-OFL.txt) |

Oba pliki TTF pobraliśmy z Google Fonts i udostępniamy z własnej domeny. Przy dalszym rozpowszechnianiu fontów zachowujemy informacje o prawach autorskich i pełny tekst licencji. Astro kopiuje oba pliki licencyjne z [public/licenses](public/licenses/) do katalogu `/licenses/` na stronie. [Pełne warunki SIL Open Font License](https://openfontlicense.org/open-font-license-official-text/)

**Georgia** oraz rodziny ogólne `serif`, `cursive`, `system-ui` i `sans-serif` występują w [stylach okładki](src/styles/cover.css) i [przepisów](src/styles/recipes.css). Przeglądarka korzysta z krojów dostępnych na urządzeniu. Nie dołączamy ich plików do projektu. [Zasady Microsoft dotyczące fontów w CSS](https://learn.microsoft.com/en-us/typography/fonts/font-faq#web)

## Ilustracje i dekoracje

| Zasób | Pochodzenie i sposób użycia |
| --- | --- |
| [Talerz z sercem](src/assets/talerz.svg) | Prosty rysunek SVG przygotowany w kodzie projektu z pomocą AI. Służy jako ilustracja tymczasowa dla nowych dań. |
| [Ilustracje kuchenne](src/assets/kuchnia.jpg) | Obraz wygenerowany w ChatGPT na potrzeby okładki i zapisany jako JPEG. Cztery części przedstawiają pomidory z bazylią, łyżkę na ściereczce, cytrynę z czosnkiem i spaghetti. CSS kadruje również listki bazylii z tej samej ilustracji. |
| [Ilustracje dań](docs/ilustracje-dan.webp) | Dziewięć dań wygenerowanych w ChatGPT na potrzeby makiety katalogu. Obraz zapisaliśmy w formacie WebP. W dokumentacji służy jako wzór okrągłych kompozycji. |
| [Pankejki z serkiem wiejskim](src/assets/pankejki-z-serkiem.webp) i [pankejki na mleku](src/assets/pankejki-na-mleku.webp) | Dwa talerze wygenerowane w ChatGPT na podstawie wzorca ilustracji dań. Z jednej planszy wyodrębniliśmy dwie ilustracje. Na drugim talerzu w ChatGPT poprawiliśmy ułożenie syropu klonowego. Obie ilustracje zapisaliśmy jako kwadratowe obrazy WebP o boku 887 px. Każdy talerz pokazuje siedem pankejków. W wersji z serkiem podajemy je ze smażonymi owocami, a w mlecznej z samym syropem klonowym. |
| [Podpis wspólnego przepisu](src/components/Signature.astro) i [ikony książki](src/components/Book.astro) | Własne rysunki SVG z makiet, przeniesione do komponentów Astro. |
| [Produkty śniadaniowe](src/assets/sniadanie.webp) | Dziewięć małych ilustracji wygenerowanych w ChatGPT do listy zakupów. Arkusz 3 × 3 z przezroczystym tłem zawiera składniki pankejków, syrop klonowy i owoce. |
| [Owoce](src/assets/zakupy/owoce.webp), [warzywa i pieczywo](src/assets/zakupy/warzywa.webp), [nabiał i napoje](src/assets/zakupy/nabial.webp), [przetwory, mięso i mrożonki](src/assets/zakupy/przetwory.webp), [spiżarnia](src/assets/zakupy/spizarnia.webp), [bakalie i przekąski](src/assets/zakupy/bakalie.webp), [dodatki](src/assets/zakupy/dodatki.webp) | Ilustracje wygenerowane w ChatGPT (ImageGen) w stylu gwaszu i kredki. Za pomocą Sharp wyśrodkowaliśmy rysunki w polach 128 × 128 px i zapisaliśmy siedem arkuszy WebP po 6 × 6 pól. Lista zakupów, edytor trasy i podgląd w formularzu korzystają z tych samych rysunków. Podobne produkty mogą mieć wspólną ilustrację. |
| [Pozostałe produkty](src/assets/produkty.webp) | Arkusz 4 × 4 z makiety zakupów, zapisany jako lokalny WebP w rozmiarze 512 × 512 px. Ikony sterowania na [stronie zakupów](src/pages/zakupy.astro) pochodzą z makiety i zostały uzupełnione o ikony pobierania pliku JSON, zmiany działu i edycji nazwy. |
| [Sheldon przy stoliku](src/assets/sheldon.webp) | Całą scenę wygenerowano w ChatGPT na podstawie wcześniejszej ilustracji Sheldona z rodzinnego zdjęcia i szkicu stolika z krzesełkiem. WebP z przezroczystym tłem (672 × 840 px). Oryginalne zdjęcie pozostaje poza repozytorium. |
| [Garnek z sercem](public/garnek.svg) | Znak i ikona strony. Kod SVG powstał w projekcie z pomocą AI, bez użycia zewnętrznego zestawu ikon. |
| [Faktura papieru](src/scripts/paper.ts) | Skrypt TypeScript rysuje delikatne ziarno na elemencie Canvas w przeglądarce. |
| [Ziarenka pieprzu i linie przy zaproszeniu](src/styles/cover.css) | Dekoracje wykonane w CSS, bez dodatkowych plików graficznych. |

W przypadku materiałów wygenerowanych z pomocą AI uwzględniamy [europejskie warunki użytkowania OpenAI](https://openai.com/pl-PL/policies/eu-terms-of-use/). Wygenerowane treści mogą być podobne do wyników innych użytkowników. Nie zakładamy wyłączności na te materiały.

## Makiety interaktywne

[Katalog](docs/makiety/katalog.html), [przepis](docs/makiety/przepis.html) i [zakupy](docs/makiety/zakupy.html) zawierają osadzone zasoby, dzięki czemu działają po pobraniu pojedynczego pliku. Każdy HTML zawiera oba fonty oraz informacje o autorach i teksty licencji SIL OFL 1.1 na końcu pliku. Przy kopiowaniu makiet zachowujemy te informacje.

- Wspólne elementy pochodzą z okładki. Makieta przepisu pokazuje talerz spaghetti z ilustracji kuchennej. Katalog i zakupy korzystają z dziewięciu ilustracji dań w formacie WebP.
- Małe ilustracje produktów w [makiecie zakupów](docs/makiety/zakupy.html) powstały w ChatGPT na potrzeby projektu. Arkusz szesnastu ilustracji zapisaliśmy jako WebP i osadziliśmy w CSS. Pozycja tła wybiera produkt z siatki 4 × 4.
- Ikony nawigacji, przycisków i podpisów powstały z pomocą AI jako elementy SVG w kodzie makiet. Dane przepisów i nazwy placówek służą do demonstracji.

## Zrzuty ekranu

[Widok na komputerze](docs/okladka-komputer.png) i [widok na telefonie](docs/okladka-telefon.png) pokazują pierwszą okładkę z commita `c542385`. Przygotowaliśmy je jako wzorce do [wytycznych wizualnych](docs/STYL.md). Są częścią dokumentacji i nie zawierają plików fontów.

[Propozycja podpisów przepisów](docs/podpisy-przepisow.png) to zrzut lokalnej makiety HTML i CSS. Wykorzystuje fonty, ilustracje i fakturę okładki. Pikselowe serce, iskry, kłębek z drutami i lotos powstały na potrzeby makiety jako rysunki SVG z pomocą AI, bez użycia grafik z gier ani zewnętrznych zestawów ikon.

[Podglądy makiet](docs/makiety/podglady/) to zrzuty lokalnych plików HTML w przeglądarce Edge. Dla każdego ekranu zachowaliśmy wersje o szerokości 1320 i 390 px. [Trzy widoki na telefonie](docs/makiety/podglady/zakupy-trzy-widoki.png) pokazuje trzy stany tej samej listy zakupów.

## Dodawanie zdjęć i innych materiałów

Przy nowym zasobie dopisz jego ścieżkę, zastosowanie, autora i źródło. Przy zdjęciu własnym podaj, kto je wykonał. Przy materiale zewnętrznym zapisz link do źródła, nazwę i wersję licencji lub zakres uzyskanej zgody, wymagany podpis i wprowadzone zmiany. Przy grafice wygenerowanej przez AI wskaż narzędzie i sposób obróbki.

Jeśli zdecydujemy się na komercyjne wykorzystanie strony, przed zmianą sprawdzimy zakres zgód i licencji, szczególnie tych ograniczonych do użytku niekomercyjnego.
