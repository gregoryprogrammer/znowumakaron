# Znowu Makaron?! — funkcje i pomysły

Domowa książka kucharska Sandry i Grzegorza ma pomóc odpowiedzieć na pytanie **„Co ugotujemy na obiad i co trzeba kupić?”** W sklepie lista powinna prowadzić nas przez alejki w takiej kolejności, w jakiej zwykle robimy zakupy.

Z [okładki](https://znowumakaron.pl/) przechodzimy do katalogu przepisów. [Trzy lokalne makiety](docs/makiety/README.md) pokazują uzgodniony kierunek projektu. Poniżej opisujemy docelowe zachowanie aplikacji, a osobno pomysły do sprawdzenia i otwarte decyzje. Makiety mają niezależne dane przykładowe i nie synchronizują urządzeń.

## Pierwsza wersja lokalna

W [katalogu Astro](src/pages/przepisy/index.astro) są dwa wspólne przepisy na pankejki. Strony obsługują zmianę mnożnika, odhaczanie składników, tryb gotowania, drukowanie, ulubione i wspólną dla obu przepisów listę zakupów. Wspólne składniki sumujemy po identyfikatorze. Odhaczenie na liście znika, jeśli zmieniła się potrzebna ilość produktu.

[Lista zakupów](src/pages/zakupy.astro) grupuje produkty według działów, pokazuje ilustracje, postęp i wybrane przepisy. Ręczne wpisy pozostają osobne, również gdy mają tę samą nazwę co składnik przepisu. Można je usunąć niezależnie od dań. Zmiana ilości składnika w przepisie nie wpływa na odhaczenie ręcznego wpisu.

[Lidl - Braniborska](src/data/stores/lidl-braniborska.json) to pierwsza trasa w repozytorium. Działy w kolejności przejścia to pieczywo, owoce, warzywa, sery, nabiał, mrożonki, makarony i jajka. Kolejność produktów w każdym dziale określamy osobno. Spiżarnia i pozostałe działy spoza trasy pojawiają się w razie potrzeby na końcu. Rozbudowane filtry i synchronizacja należą do kolejnych etapów. W tej wersji przepisy i produkty opisujemy w [TypeScripcie](src/data/recipes.ts). Decyzja o docelowym formacie pozostaje otwarta.

## Ustalenia

### Przepisy i produkty

- Gromadzimy własne przepisy i prowadzimy wspólny katalog produktów. Zaczynamy od obiadów. Ten sam układ i [okrągłe ilustracje](docs/STYL.md#okrągłe-ilustracje-dań) stosujemy też do kolacji, przekąsek i pozostałych posiłków.
- Każdy przepis oznaczamy jako **przepis Grzegorza**, **przepis Sandry** albo **przepis wspólny**. Autorstwo określa podpis i [subtelny detal graficzny](docs/STYL.md#autorstwo-przepisu). Wspólny przepis ma jeden wpis w katalogu.
- Dane przepisów i produktów przechowujemy w repozytorium. Chcemy móc dodawać kolejne przepisy bez zmieniania kodu interfejsu.
- Wybieramy jeden lub kilka przepisów. Na tej podstawie aplikacja generuje jedną listę zakupów.
- Jeśli ten sam produkt występuje w kilku daniach, na liście widzimy go raz z sumą potrzebnych ilości w zgodnych jednostkach.

### Wybór dań w katalogu

- Szukamy po nazwie dania lub składnika, również bez polskich znaków. Możemy ograniczyć listę do przepisów Sandry, Grzegorza albo wspólnych.
- Łączymy filtry rodzaju dania i czasu przygotowania. Sortujemy od najnowszych, alfabetycznie lub od najszybszych. Gdy nic nie pasuje, można wyczyścić filtry.
- Otwieramy szczegóły dania lub korzystamy z akcji na karcie. Serce steruje ulubionymi, a plus dodaje składniki do zakupów. Ponowne użycie zaznaczonego przycisku otwiera listę, gdzie można usunąć danie. Te dwie akcje są niezależne.

### Gotowanie z przepisu

- Przy nazwie dania widzimy autora, czas, opis bazowej ilości i trudność. Możemy zapisać przepis w ulubionych, wydrukować go lub dodać składniki do zakupów.
- Mnożnik przelicza ilości składników w pełnych wielokrotnościach przepisu od 1×. Tylko przy 1× opisujemy, dla kogo zwykle wystarcza ta ilość. W obu wersjach pankejków to około 7 sztuk na śniadanie dla dwóch osób. Kolejne mnożniki nie wyznaczają liczby osób. Dla składników określonych jako „do smaku” zostaje ten opis. Gdy danie już jest na liście, po zmianie mnożnika możemy zaktualizować zakupy.
- Podczas gotowania odhaczamy przygotowane składniki niezależnie od zakupów. W trybie gotowania widzimy jeden krok, jego numer, liczbę kroków oraz przyciski przejścia wstecz i dalej. Na końcu wybieramy „Gotowe!”.

### Wspólna lista zakupów

Sandra wybiera obiady na swoim telefonie. Grzegorz otwiera tę samą listę na swoim telefonie i odhacza kupione produkty. Sandra widzi zmiany bez przesyłania nowej kopii listy.

- Lista i stan odhaczenia produktów synchronizują się między urządzeniami.
- Na liście widać wybrane dania. Po dodaniu lub usunięciu przepisu przeliczamy sumy. W przykładowym zestawie 500 g pomidorów do spaghetti i 1 kg do zupy daje jedną pozycję 1,5 kg.
- Można ręcznie dopisać produkt, ilość i dział, a później usunąć taki wpis.
- Licznik i pasek pokazują, ile pozycji jest w koszyku. Każdy dział ma własny licznik. „Ukryj kupione” tymczasowo chowa zaznaczone pozycje bez usuwania ich z listy.
- Kolejność możemy zmienić na komputerze i telefonie.
- Zmiana kolejności dotyczy sposobu wyświetlania. Nie zmienia ilości ani informacji o tym, co już kupiliśmy.

### Kolejność zakupów w konkretnym sklepie

- Każdy sklep może mieć własny zapisany porządek produktów. Dwie placówki tej samej sieci mogą mieć różne układy alejek.
- Sklep wybieramy bezpośrednio na liście. Po zmianie placówki stosujemy jej zapisany układ. Osobno ustalamy kolejność całych działów oraz produktów wewnątrz działu.
- W trybie „Edytuj trasę” dodajemy działy i zmieniamy ich nazwy. Po usunięciu działu jego produkty trafiają na koniec wybranego działu w dotychczasowej kolejności. Sklep ma zawsze co najmniej jeden dział.
- Kliknięcie produktu pozwala nadać mu nazwę używaną w danym sklepie, zmienić dział lub usunąć go z trasy po potwierdzeniu. Zmiana samej nazwy zachowuje miejsce na trasie i powiązanie ze składnikiem przepisu. Po przeniesieniu produkt trafia na koniec nowego działu.
- Usunięcie produktu z trasy zachowuje go w zakupach, jeśli był na liście. Ilości i odhaczenia pozostają bez zmian. Edytor otwiera zapisaną trasę bez automatycznego dodawania produktów z bieżących zakupów.
- Aby zmienić kolejność, przeciągamy uchwyt, używamy strzałek lub wybieramy pozycję po dotknięciu uchwytu. „Eksportuj JSON” pobiera konfigurację bieżącej placówki i włącza podgląd do odświeżenia strony. [Publikacja pliku z repozytorium](README.md#aktualizacja-trasy-sklepu) udostępnia nowy układ na obu telefonach. „Anuluj” odrzuca całą bieżącą edycję trasy.
- Przy kolejnych zakupach można zastosować zapisany porządek do nowej listy. Zmiana sklepu pozwala ułożyć te same zakupy według innej trasy.

Przykładowo te same cztery produkty mogą pojawić się w dwóch różnych kolejnościach.

| Pozycja | Sklep przy domu | Sklep przy pracy |
| --- | --- | --- |
| 1 | Pomidory | Chleb |
| 2 | Chleb | Mleko |
| 3 | Mleko | Pomidory |
| 4 | Makaron | Makaron |

**Jak zapisać kolejność, gdy kupujemy tylko część produktów?**

W profilu sklepu zapamiętaliśmy kolejność „pomidory → ogórki → papryka → cebula → marchew”. Dzisiaj kupujemy tylko pomidory, paprykę i marchew. Po zmianie ich kolejności zapis powinien zachować wiedzę o ogórkach i cebuli. Gdy wrócą na listę, nie powinniśmy układać ich od początku. [Edytor](src/scripts/shopping.ts) pokazuje pełną trasę, w tym ogórki i cebulę. Możemy od razu ustawić je w odpowiednim miejscu. Nowe pozycje domyślnie pojawiają się na końcu działu. Eksport uwzględnia też puste działy oraz produkty kupione i ukryte.

## Pomysły do rozważenia

### Katalog i planowanie posiłków

- Osobny adres każdego przepisu i filtrowanie katalogu według tagów.
- Wspólny jadłospis na tydzień z możliwością utworzenia listy zakupów z wybranych dni.

### Obliczanie ilości i zakupy w sklepie

- Przeliczanie zgodnych jednostek przed sumowaniem, np. kilogramów na gramy. Bez ustalonego przelicznika pozostawiamy osobne ilości, np. sztuki i gramy.
- Podpowiedź liczby opakowań, jeśli znamy ich wielkość. Zaokrąglamy dopiero po zsumowaniu wszystkich przepisów.
- Opcjonalne przenoszenie kupionych produktów na koniec listy bez zmiany zapamiętanej trasy.
- Dostęp do listy i odhaczanie produktów bez internetu. Po odzyskaniu zasięgu zmiany trafiają na drugie urządzenie.

Przykład dla trzech obiadów pokazuje różnicę między ilością potrzebną do gotowania a liczbą opakowań do kupienia.

| Produkt | Obiad 1 | Obiad 2 | Obiad 3 | Razem | Do kupienia |
| --- | ---: | ---: | ---: | ---: | --- |
| Makaron | 200 g | 250 g | 200 g | 650 g | 2 × 500 g |
| Parmezan | 50 g | 30 g | 70 g | 150 g | 2 × 100 g |
| Cebula | — | 2 szt. | 1 szt. | 3 szt. | 3 szt. |

### Profile sklepów

- Kopiowanie trasy z podobnego sklepu, wybór sklepu domyślnego i przywracanie domyślnego porządku.
- Rozszerzenie podpowiedzi działu o zapamiętywanie własnych nazw produktów.

## Dane i architektura

Projekt korzysta z Astro, TypeScript i CSS. GitHub Actions buduje statyczną stronę dla GitHub Pages. Szczegóły uruchomienia i publikacji są w [README](README.md).

### Proponowany model katalogu

| Element | Dane i powiązania |
| --- | --- |
| Produkt | Stały identyfikator, nazwa, kategoria, jednostka bazowa, ilustracja i opcjonalna wielkość opakowania |
| Kategoria produktu | Identyfikator, nazwa i domyślna kolejność na liście |
| Jednostka | Nazwa, symbol i ewentualne przeliczniki |
| Przepis | Identyfikator, nazwa, autorstwo (Grzegorz, Sandra lub oboje), opis ilości przy 1×, czas przygotowania, trudność, ilustracja, opcjonalna wskazówka i tagi |
| Składnik | Odwołanie do produktu w przepisie, ilość i jednostka |
| Krok przygotowania | Pozycja w kolejności i treść instrukcji |

Przepisy powinny odwoływać się do tego samego produktu przez stały identyfikator, np. `parmezan`. Dzięki temu zmiana nazwy produktu nie rozbije sumowania ani zapisanych tras. Przy publikacji warto sprawdzać poprawność danych i wykrywać odwołania do nieistniejących produktów.

Najbardziej skłaniamy się ku **Astro Content Collections**, ale decyzja jeszcze nie zapadła. Każdy przepis miałby osobny plik Markdown ze składnikami w nagłówku i opisem przygotowania w treści. Produkty i kategorie trzymalibyśmy w JSON. Schematy Zod służyłyby do walidacji danych, a Astro wyprowadzałoby z nich typy TypeScript.

Rozważaliśmy także pliki TypeScript i bazę **SQLite** odczytywaną podczas budowania strony. Bazę można przechowywać jako plik `.db` albo tworzyć podczas kompilacji ze skryptów SQL, których zmiany łatwiej przejrzeć w Git. Astro może wygenerować z tych danych strony HTML oraz JSON do filtrowania i obliczeń.

### Dane zmienne i prywatność

Wybór dań, mnożniki, ręcznie dodane pozycje, odhaczenia i wybór placówki mogą zmieniać się podczas zakupów. Zmiany powinny być widoczne bez ponownego budowania strony.

- Do synchronizacji rozważaliśmy Supabase i Firebase. Chcemy oddzielić logikę listy od sposobu zapisu danych, żeby można było zmienić usługę bez przebudowy interfejsu. Wybór usługi pozostaje otwarty.
- `localStorage` lub SQLite w przeglądarce przez WebAssembly i OPFS mogą przechować lokalną kopię. Sam taki zapis nie synchronizuje telefonów.
- Okładka jest publiczna. `noindex` ogranicza indeksowanie, ale każdy odwiedzający może odczytać dane wysłane do przeglądarki. Opublikowane konfiguracje sklepów są publiczne. Dostęp do przyszłej synchronizowanej listy zakupów powinien być ograniczony do Sandry i Grzegorza.

## Otwarte decyzje

1. Czy opublikowane przepisy mogą być publiczne? Jak oboje uzyskamy dostęp do prywatnej listy?
2. Czy wybieramy Astro Content Collections? Jak zapisujemy jednostki, przeliczniki i wielkości opakowań?
3. Czy ręczne wpisy łączyć ze składnikami z przepisów, gdy da się porównać jednostki?
4. Czy po włączeniu synchronizacji wybór aktywnego sklepu będzie wspólny, czy osobny na każdym telefonie?
5. Którą usługę wybrać? Jak pogodzić jednoczesne zmiany, zwłaszcza po pracy bez internetu?
6. Czy szczegóły z katalogu otwieramy jako szybki podgląd, czy od razu jako pełną stronę przepisu? Jak połączyć oba widoki i zachować ustawione filtry przy powrocie?
7. Czy interakcje obsłużymy w samym TypeScripcie, czy przy większej złożoności wykorzystamy też komponenty Vue w Astro?
