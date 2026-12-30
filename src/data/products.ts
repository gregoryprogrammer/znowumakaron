import type { BuiltinDepartment, Route } from './route';

export const products = {
  eggs: { name: 'Jajka', unit: 'szt.', department: 'eggs', tile: 0 },
  flour: { name: 'Mąka', unit: 'g', department: 'pantry', tile: 1 },
  powder: { name: 'Proszek do pieczenia', unit: 'łyżeczki', department: 'pantry', tile: 2 },
  cheese: { name: 'Serek wiejski', unit: 'g', department: 'cheeses', tile: 3 },
  kefir: { name: 'Kefir', unit: 'g', department: 'dairy', tile: 4 },
  milk: { name: 'Mleko', unit: 'g', department: 'dairy', tile: 5 },
  butter: { name: 'Masło', unit: 'odrobina', department: 'dairy', tile: 6 },
} satisfies Record<
  string,
  { name: string; unit: string; department: BuiltinDepartment; tile: number }
>;

export type Product = keyof typeof products;

// Pozycje w obu arkuszach ilustracji. Te same identyfikatory stosujemy w trasach sklepów.
type Grocery = { name: string; department: BuiltinDepartment; tile: number };
export const groceries: Record<string, Grocery> = {
  ...products,
  syrup: { name: 'Syrop klonowy', department: 'pantry', tile: 7 },
  strawberries: { name: 'Truskawki', department: 'fruit', tile: 8 },
  tomatoes: { name: 'Pomidory', department: 'vegetables', tile: 9 },
  onion: { name: 'Cebula', department: 'vegetables', tile: 10 },
  garlic: { name: 'Czosnek', department: 'vegetables', tile: 11 },
  basil: { name: 'Bazylia', department: 'vegetables', tile: 12 },
  mushrooms: { name: 'Pieczarki', department: 'vegetables', tile: 13 },
  parsley: { name: 'Natka pietruszki', department: 'vegetables', tile: 14 },
  parmesan: { name: 'Parmezan', department: 'cheeses', tile: 15 },
  cream: { name: 'Śmietanka', department: 'dairy', tile: 17 },
  spaghetti: { name: 'Spaghetti', department: 'pasta', tile: 18 },
  gnocchi: { name: 'Gnocchi', department: 'pasta', tile: 19 },
  croutons: { name: 'Grzanki', department: 'bakery', tile: 20 },
  oliveOil: { name: 'Oliwa', department: 'pantry', tile: 21 },
  broth: { name: 'Bulion warzywny', department: 'pantry', tile: 22 },
  seasoning: { name: 'Sól i pieprz', department: 'pantry', tile: 23 },
  bread: { name: 'Chleb', department: 'bakery', tile: 24 },
};

export const normalize = (name: string) =>
  name
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ł', 'l')
    .trim()
    .replace(/\s+/g, ' ');

const identifiers = new Map(
  Object.entries(groceries).map(([id, product]) => [normalize(product.name), id]),
);
export function groceryId(name: string) {
  return identifiers.get(normalize(name));
}

// Nazwa na półce może być inna w każdym sklepie. Przepis nadal używa identyfikatora z katalogu.
export function routeProductId(route: Route, name: string) {
  const key = normalize(name);
  const alias = Object.entries(route.productNames ?? {}).find(
    ([, label]) => normalize(label) === key,
  );
  return groceryId(name) ?? alias?.[0] ?? 'extra:' + key;
}
