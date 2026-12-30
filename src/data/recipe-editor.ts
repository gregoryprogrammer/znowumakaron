import type { Catalog } from './catalog';
import { mealTypes } from './recipes.ts';
import { normalize } from './products.ts';

type Dish = Catalog['recipes'][number];
type Illustration = { image?: string; alt?: string };
export type RecipeFile = Omit<Dish, 'slug' | 'image' | 'alt' | 'related'> &
  Illustration & {
    related?: string;
  };

export function slugFromTitle(title: string) {
  return normalize(title)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function parseAmount(text: string) {
  const value = text.trim().replace(',', '.');
  const n = Number(value);
  return /^(?:\d+\.?\d*|\.\d+)$/.test(value) && Number.isFinite(n) && n > 0 ? n : NaN;
}

// Wartości pochodzą ze sprawdzonych pól formularza w kolejności widocznej w edytorze.
export function recipeFile(data: FormData, illustration: Illustration = {}): RecipeFile {
  const field = (name: string) => String(data.get(name) ?? '').trim();
  const column = (name: string) => data.getAll(name).map((value) => String(value).trim());
  const meal = mealTypes.find((value) => value === field('meal'));
  if (!meal) throw new Error('Nieznany rodzaj posiłku');
  const amounts = column('amount');
  const alternatives = column('alternative');
  const texts = column('stepText');
  return {
    order: Number(field('order')),
    title: field('title'),
    author: field('author') as Dish['author'],
    meal,
    difficulty: field('difficulty'),
    description: field('description'),
    baseYield: field('baseYield'),
    ...(illustration.image && { image: illustration.image }),
    ...(illustration.alt && { alt: illustration.alt }),
    ingredients: column('product').map((product, index) => ({
      product,
      amount: amounts[index] ? parseAmount(amounts[index]) : null,
      ...(alternatives[index] && { alternative: alternatives[index] }),
    })),
    ...(field('note') && { note: field('note') }),
    ...(field('related') && { related: field('related') }),
    steps: column('stepTitle').map((title, index) => ({ title, text: texts[index] })),
  };
}
