import type { Groceries, Grocery } from './products';

export const mealTypes = ['Śniadanie', 'Obiad', 'Kolacja', 'Uniwersalny'] as const;

export type Amounts = Record<string, number | null>;
type Ingredient = { product: string; amount: number | null; alternative?: string };
type Dish = { ingredients: Ingredient[] };

export function validateIngredients(slug: string, ingredients: Ingredient[], groceries: Groceries) {
  const seen = new Set<string>();
  for (const { product } of ingredients) {
    if (!Object.hasOwn(groceries, product)) throw new Error(slug + ': nieznany produkt ' + product);
    if (!groceries[product].unit) throw new Error(slug + ': brak jednostki dla ' + product);
    if (seen.has(product)) throw new Error(slug + ': powtórzony produkt ' + product);
    seen.add(product);
  }
}

const plurals = new Intl.PluralRules('pl');
const units = {
  ząbki: { one: 'ząbek', few: 'ząbki', many: 'ząbków', other: 'ząbka' },
  łyżeczki: { one: 'łyżeczka', few: 'łyżeczki', many: 'łyżeczek', other: 'łyżeczki' },
};

export function quantity({ unit }: Grocery, amount: number | null, factor = 1) {
  if (amount === null) return unit!;
  const n = amount * factor;
  if (unit === 'łyżeczki' || unit === 'ząbki') {
    const value = n % 1 === 0.5 ? (Math.floor(n) || '') + '½' : n.toLocaleString('pl-PL');
    const form = plurals.select(n);
    const names = units[unit];
    return (
      value +
      ' ' +
      (form === 'one' || form === 'few' || form === 'many' ? names[form] : names.other)
    );
  }
  return n.toLocaleString('pl-PL') + ' ' + unit;
}

// Na wspólnej liście zamiennik musi pasować do wszystkich dań z tym składnikiem.
export function ingredientName(id: string, groceries: Groceries, dishes: Dish[]) {
  const sources = dishes.flatMap((recipe) =>
    recipe.ingredients.filter((item) => item.product === id),
  );
  const alternative = sources[0]?.alternative;
  const name = groceries[id].name;
  return alternative && sources.every((item) => item.alternative === alternative)
    ? `${name} lub ${alternative}`
    : name;
}

export function recipeUrl(slug: string) {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/przepisy/' + slug + '/';
}

export function validSlug(slug: string) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !(slug in Object.prototype);
}

export function editorUrl(slug = '') {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/edytor/' + (slug ? slug + '/' : '');
}
