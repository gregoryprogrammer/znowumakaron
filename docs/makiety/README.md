# Makiety „Znowu Makaron?!”

Trzy interaktywne wzorce pokazują, jak przejść od wyboru dania do gotowania i zakupów. Każdy plik HTML działa samodzielnie. Otwórz go w przeglądarce z dysku albo pobierz z GitHuba przez **Download raw file**. Zmieniaj szerokość okna, żeby porównać układy.

| Widok | Makieta HTML | Komputer · 1320 px | Telefon · 390 px |
| --- | --- | --- | --- |
| Nasze przepisy | [katalog.html](katalog.html) | [Pełny katalog](podglady/katalog-komputer.png) | [Lista dań](podglady/katalog-telefon.png) |
| Spaghetti z bazylią | [przepis.html](przepis.html) | [Dwie kolumny](podglady/przepis-komputer.png) | [Jedna kolumna](podglady/przepis-telefon.png) |
| Lista zakupów | [zakupy.html](zakupy.html) | [Produkty i dania](podglady/zakupy-komputer.png) | [Cała lista](podglady/zakupy-telefon.png) |
| Zmiana kolejności | Przycisk **Zmień kolejność** w zakupach | [Edycja na komputerze](podglady/kolejnosc-komputer.png) | [Edycja na telefonie](podglady/kolejnosc-telefon.png) |

**Dane są przykładowe.** Każda makieta zapisuje swój stan osobno w `localStorage`, o ile przeglądarka na to pozwala. Wybory z katalogu nie przechodzą do pozostałych plików. Synchronizacja między urządzeniami jest w planach. W razie potrzeby otwórz plik w nowej sesji prywatnej, aby zacząć od ustawień początkowych.

## Katalog

Wpisz „bazylia” lub „losos”, wypróbuj filtr autora i posortuj dania według czasu. Wyczyść filtry, dodaj plusem spaghetti i krem z pomidorów, a potem otwórz koszyk. Pomidory z obu przepisów powinny dać razem 1500 g.

<p>
  <img src="podglady/katalog-komputer.png" width="72%" alt="Katalog na komputerze. Dziewięć dań w trzech kolumnach pod wyszukiwarką i filtrami.">
  <img src="podglady/katalog-telefon.png" width="22%" alt="Katalog na telefonie. Jeden wiersz na danie, po lewej talerz, po prawej serce i plus.">
</p>

## Przepis

Zwiększ liczbę porcji z dwóch do trzech. Ilość spaghetti zmieni się z 200 g na 300 g. Odhacz składnik, dodaj przepis do zakupów i porównaj oba zestawy zaznaczeń. Włącz **Tryb gotowania**, aby przejść przez pięć kroków.

<p>
  <img src="podglady/przepis-komputer.png" width="72%" alt="Przepis na komputerze. Talerz spaghetti obok tytułu, poniżej składniki i przygotowanie obok siebie.">
  <img src="podglady/przepis-telefon.png" width="22%" alt="Przepis na telefonie. Pod tytułem są akcje, składniki, odręczna wskazówka i kolejne kroki.">
</p>

## Lista zakupów

Wybierz **Lidl · Lipowa**, odhacz czosnek i użyj **Zmień kolejność**. Przesuń czosnek przed cebulę, przenieś nabiał na początek i zapisz. Przełącz sklep na **Lidl · Polna** i wróć na Lipową. Porównaj kolejność działów i produktów. Czosnek powinien pozostać odhaczony w obu sklepach.

![Trzy widoki na telefonie. Odhaczanie produktów, wybór konkretnej placówki i edycja kolejności za pomocą strzałek lub uchwytów.](podglady/zakupy-trzy-widoki.png)

[Wytyczne wizualne](../STYL.md) · [Funkcjonalności](../../FUNKCJONALNOSCI.md) · [Źródła ilustracji i fontów](../../ASSETS.md) · [Strona projektu](../../README.md)
