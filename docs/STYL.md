# Styl „Znowu Makaron?!”

Sandra i Grzegorz wybrali wygląd pierwszej okładki jako wzorzec dla całej aplikacji. Chcemy, żeby otwieranie przepisu przypominało przewracanie kart ich domowej książki kucharskiej. Kremowy papier, ciemnozielony druk i czerwony odręczny dopisek mają wystarczyć do rozpoznania tej książki nawet tam, gdzie brakuje miejsca na duże ilustracje.

## Wzorzec wizualny

<p>
  <img src="okladka-komputer.png" width="73%" alt="Okładka na komputerze. Tytuł w jednym wierszu, pod nim czerwony podpis, w rogach ilustracje składników i makaronu.">
  <img src="okladka-telefon.png" width="21%" alt="Okładka na telefonie. Tytuł w dwóch wierszach, ilustracje przy górnej i dolnej krawędzi.">
</p>

Zrzuty pokazują pierwszą wersję okładki z commita `c542385`. [Komputer, 1080 × 675](okladka-komputer.png) · [Telefon, 390 × 844](okladka-telefon.png)

## Co zachowujemy

| Element | Wygląd na okładce | Rola w kolejnych widokach |
| --- | --- | --- |
| Papier | Ciepły krem `#fff7e6` z drobnym, ledwo widocznym ziarnem | Wspólne tło stron. Faktura pozostaje delikatna także przy drobnym tekście. |
| Druk | Głęboka zieleń `#233e2e` | Podstawowy kolor tekstu, nagłówków i cienkich linii. |
| Odręczny akcent | Pomidorowa czerwień `#c33823` | Podpisy, krótkie uwagi i znak garnka. Kolor przyciąga uwagę dzięki oszczędnemu użyciu. |
| Tytuł | Fraunces 700, wyraziste szeryfy, lekko zbliżone litery | Nazwy dań i tytuły stron. Rozmiar zależy od długości tekstu i dostępnego miejsca. |
| Podpis | Caveat 600, na okładce obrócony o −3° | Krótki osobisty dopisek, jak „Sandra i Grzegorz”. Ilości, instrukcje i nazwy produktów zapisujemy prostym, czytelnym krojem. |
| Tekst pomocniczy | Kursywa Georgia oraz małe wersaliki kroju systemowego z rozstrzelonymi literami | Kursywa do krótkich zdań, wersaliki do zwięzłych etykiet. Cienkie kreski po bokach wyróżniają pojedynczy napis. |

### Ilustracje i kompozycja

- Czerwony [garnek z sercem](../public/garnek.svg) jest znakiem rozpoznawczym. Ma lekko uniesioną pokrywkę i kilka swobodnych kresek sugerujących ruch.
- Ilustracje wyglądają jak malowane gwaszem i wykańczane kredką. Widać kierunek pociągnięć, nieregularne brzegi, światło i cienie. Kolejne rysunki powinny pasować do pomidorowej czerwieni, zieleni ziół, złotego makaronu i ciepłego brązu drewna.
- Na okładce pomidory z bazylią zajmują lewy górny róg, a łyżka na kraciastej ściereczce prawy. Na dole są cytryna z czosnkiem i talerz spaghetti. Częściowe wykadrowanie przy krawędziach zostawia dużo miejsca wokół tytułu. Pojedyncze listki i ziarenka pieprzu przełamują symetrię.
- Pod przyciskiem „Zobacz przepisy” na środku okładki siedzi [Sheldon](../src/assets/sheldon.webp) na małym krzesełku. Spod stolika widać jego zwisające łapki. Całą scenę malujemy jako jedną ilustrację, z tą samą fakturą i oświetleniem od czubków uszu po nogi stolika. Kratka obrusu nawiązuje do ściereczki w prawym górnym rogu, a serduszko na chustce do znaku garnka. Całą ilustrację zostawiamy w kadrze, z odstępem od przycisku.
- Na szerokim ekranie tytuł mieści się w jednym wierszu. Na telefonie dzieli się po słowie „Znowu”. Przy mniejszej ilości miejsca najpierw przesuwamy, kadrujemy lub ukrywamy ozdoby. Tekst i przyciski pozostają czytelne i dostępne.

### Okrągłe ilustracje dań

**Każde danie pokazujemy w okrągłej kompozycji.** Zasada dotyczy wszystkich posiłków, od obiadu po kolację i szybką przekąskę. Obowiązuje zarówno w miniaturze na liście, jak i na stronie przepisu.

- Najczęściej malujemy danie na okrągłym talerzu widzianym z góry. Zupę możemy podać w misce, a dip w małej miseczce.
- Gdy talerz byłby nienaturalny, koło może tworzyć samo danie lub układ składników. Na przykład kawałki tortilli można ułożyć wokół miseczki z sosem.
- Pokazujemy cały obrys z niewielkim marginesem. Sprawdzamy, czy danie nadal łatwo rozpoznać w małej ilustracji na telefonie.

<img src="ilustracje-dan.webp" width="600" alt="Dziewięć dań z makiety katalogu widzianych z góry. Spaghetti, zupy, pierogi i pozostałe potrawy łączy okrągły obrys naczynia.">

### Język

Piszemy po polsku, krótko i z domowym humorem. Zachowujemy pisownię **Znowu Makaron?!**. Zdanie „Woda już się gotuje…” dobrze oddaje ton strony. Przy gotowaniu i zakupach ważna jest jednoznaczność poleceń, np. „Dodaj do listy” i „Eksportuj JSON”.

## Autorstwo przepisu

**Ustalenie.** Wszystkie przepisy należą do tej samej książki. Najpierw zauważamy nazwę dania i ilustrację, potem podpis, a na końcu drobny osobisty detal. U Grzegorza pojawia się pixel art w stylu 16-bitowych gier arcade. U Sandry delikatna kreska może nawiązywać do jogi i robótek na drutach. Wspólne przepisy mają jeden podpis dla obojga.

### Podpisy w makietach

![Trzy przykładowe nagłówki. Obok podpisu Grzegorza jest pikselowe serce, u Sandry nitka tworzy lotos, a we wspólnym przepisie łączy kłębek z sercem.](podpisy-przepisow.png)

Dania, czasy i porcje są przykładowe. Poniższe detale pokazują, jak zachować rozpoznawalny podpis także przy małej ilustracji.

| Podpis w Caveat | Przykład detalu |
| --- | --- |
| Przepis Grzegorza | Małe pikselowe serce z delikatnym światłem i kilkoma złotymi iskrami, jak dodatkowe życie w grze. |
| Przepis Sandry | Kłębek z dwoma drutami. Swobodnie poprowadzona nitka układa się w kwiat lotosu. |
| Nasz wspólny przepis | Nić z kłębka prowadzi do pikselowego serca. Razem tworzą jeden rysunek. |

### Jak zachować proporcje

- Zmieniamy drobiazg przy podpisie. Tło, kroje pisma, kolory, malarskie ilustracje i układ treści pozostają wspólne. Pikselowa forma dotyczy tylko ozdobnika.
- Na początek wystarczy motyw wysokości jednej linii podpisu. Pozostawiamy wolne miejsce między nim a tytułem. Unikamy neonów, animacji i powtarzania symbolu przy każdym kroku.
- Autorstwo podajemy tekstem. Rysunek jest dekoracyjny, więc pomijamy go w odczycie czytnika ekranu. Na wąskim ekranie można go uprościć lub ukryć, zachowując cały podpis.
- Przy porównywaniu wariantów sprawdzamy, czy po zakryciu podpisu wszystkie trzy strony nadal wyglądają jak karty tej samej książki.

## Układy ekranów

[Trzy makiety i podglądy](makiety/README.md) pokazują, jak przenosimy styl okładki do środka książki. Na górze zostają garnek i nazwa **Znowu Makaron?!**. Nawigacja prowadzi do przepisów, ulubionych i listy zakupów. Aktywny widok wyróżniają czerwień i odręczne podkreślenie. Na telefonie widoczne są same ikony z dostępnymi nazwami.

### Katalog przepisów

[Komputer](makiety/podglady/katalog-komputer.png) · [Telefon](makiety/podglady/katalog-telefon.png)

- Pod nagłówkiem „Nasze przepisy” i dopiskiem „Co dziś na obiad?” umieszczamy wyszukiwarkę, filtry, wybór autora i sortowanie.
- Na dużym ekranie pokazujemy trzy dania w rzędzie. Delikatne linie rozdzielają wpisy. Na średnim ekranie mieszczą się dwie kolumny, a na telefonie każdy przepis zajmuje jeden wiersz z talerzem po lewej.
- W każdym układzie widać nazwę, podpis autora, czas, jeśli jest znany, i opis ilości przy 1×. Serce zapisuje przepis w ulubionych, a plus dodaje składniki do zakupów.

### Pojedynczy przepis

[Komputer](makiety/podglady/przepis-komputer.png) · [Telefon](makiety/podglady/przepis-telefon.png)

- Tytuł i podpis autora sąsiadują z okrągłą ilustracją. Pod nimi pokazujemy czas, jeśli jest znany, trudność oraz wyróżnioną na czerwono akcję dodania do zakupów. Obok są serce i drukowanie.
- Na komputerze składniki z mnożnikiem znajdują się po lewej, a numerowane kroki po prawej. Na telefonie składniki poprzedzają kroki. Skrót „Przejdź do przygotowania” pozwala pominąć listę.
- Przy składnikach pokazujemy mnożnik od 1×. Opis 1× pozostaje stały i nie przelicza się na liczbę osób. Kropki prowadzą od nazwy składnika do ilości. Odręczny dopisek ze strzałką zostawiamy na osobistą wskazówkę. Każdy krok ma czerwony numer i krótki zielony nagłówek.

### Lista zakupów

[Komputer](makiety/podglady/zakupy-komputer.png) · [Telefon](makiety/podglady/zakupy-telefon.png) · [Wybór sklepu i edycja](makiety/podglady/zakupy-trzy-widoki.png)

- Pod tytułem i dopiskiem „Tylko po kilka rzeczy…” są wybór placówki i przycisk „Edytuj trasę”. Nad produktami pokazujemy licznik, pasek postępu oraz przełącznik „Ukryj kupione”.
- Produkty grupujemy pod nazwami działów. W wierszu jest pole wyboru, mały rysunek produktu, nazwa, ilość i uchwyt z sześciu kropek. Pojedyncze produkty zachowują naturalny kształt. Okrągła kompozycja obowiązuje przy gotowych daniach.
- Kupioną pozycję oznaczamy haczykiem i przekreśleniem. W trybie edycji przy produktach i działach pojawiają się strzałki. Nad listą są dwa przyciski obok siebie, „Dodaj dział” i „Dodaj produkt”. Czerwony ołówek przy nazwie działu otwiera okno edycji. Kliknięcie produktu z ikoną ołówka otwiera edycję jego nazwy i działu oraz opcję usunięcia z trasy. Nazwa sklepu oraz przyciski „Anuluj” i „Eksportuj JSON” pozostają widoczne podczas przewijania listy.
- Na komputerze wybrane dania z podpisami i talerzami są w prawej kolumnie. Na telefonie trafiają pod produkty, żeby na początku ekranu było miejsce na zakupy.

Przy ocenie zmian porównujemy widoki z okładką i makietami na obu szerokościach. Sprawdzamy długie polskie nazwy, czytelność ilości i dostęp do przycisków przy małej szerokości ekranu.

## Pliki źródłowe

[Okładka](../src/pages/index.astro) · [Style i typografia](../src/styles/cover.css) · [Faktura papieru](../src/scripts/paper.ts) · [Ilustracje](../src/assets/kuchnia.jpg) · [Lokalne fonty](../src/assets/fonts/)
