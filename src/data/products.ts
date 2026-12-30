import type { CollectionEntry } from 'astro:content';
import type { Route } from './route';

export type Grocery = CollectionEntry<'products'>['data'];
export type Groceries = Record<string, Grocery>;

export const normalize = (name: string) =>
  name
    .toLocaleLowerCase('pl')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ł', 'l')
    .trim()
    .replace(/\s+/g, ' ');

export function createProductIndex(groceries: Groceries) {
  const identifiers = new Map<string, string>();
  for (const [id, product] of Object.entries(groceries)) {
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id) || id in Object.prototype)
      throw new Error('Niepoprawny identyfikator produktu: ' + id);
    const key = normalize(product.name);
    if (identifiers.has(key)) throw new Error('Powtórzona nazwa produktu: ' + product.name);
    identifiers.set(key, id);
  }
  function groceryId(name: string) {
    return identifiers.get(normalize(name));
  }

  // Nazwa na półce może być inna w każdym sklepie. Przepis nadal używa identyfikatora z katalogu.
  function routeProductId(route: Route, name: string) {
    const key = normalize(name);
    const alias = Object.entries(route.productNames ?? {}).find(
      ([, label]) => normalize(label) === key,
    );
    return groceryId(name) ?? alias?.[0] ?? 'extra:' + key;
  }

  return { groceryId, routeProductId };
}
