import { getCollection } from 'astro:content';
import plate from '../assets/talerz.svg';
import { createProductIndex } from './products';
import { validateIngredients, validSlug } from './recipes';
import { shops } from './stores';

export async function getCatalog() {
  const [products, entries] = await Promise.all([
    getCollection('products'),
    getCollection('recipes'),
  ]);
  const groceries = Object.fromEntries(products.map(({ id, data }) => [id, data]));
  createProductIndex(groceries);
  for (const shop of shops) {
    for (const ids of Object.values(shop.route.products)) {
      for (const id of ids ?? []) {
        if (!id.startsWith('extra:') && !Object.hasOwn(groceries, id))
          throw new Error(shop.id + ': nieznany produkt na trasie ' + id);
      }
    }
  }

  const slugs = new Set(entries.map((entry) => entry.id));
  const recipes = entries.map(({ id: slug, data }) => {
    if (!validSlug(slug)) throw new Error('Niepoprawna nazwa pliku przepisu: ' + slug);
    const related = data.related?.id;
    if (related !== undefined && (related === slug || !slugs.has(related)))
      throw new Error(slug + ': błędne powiązanie z przepisem ' + related);
    const ingredients = data.ingredients.map(({ product, ...rest }) => ({
      product: product.id,
      ...rest,
    }));
    validateIngredients(slug, ingredients, groceries);
    return {
      ...data,
      slug,
      related,
      ingredients,
      image: data.image ?? plate,
      alt: data.alt ?? (data.image ? data.title : 'Talerz z sercem'),
    };
  });
  recipes.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug, 'pl'));
  return { groceries, recipes };
}

export type Catalog = Awaited<ReturnType<typeof getCatalog>>;

// Teksty kroków są już w HTML bieżącego przepisu.
export function browserCatalog({ groceries, recipes }: Catalog) {
  return {
    groceries,
    recipes: recipes.map(({ slug, title, image, ingredients }) => ({
      slug,
      title,
      image: image.src,
      ingredients,
    })),
  };
}
