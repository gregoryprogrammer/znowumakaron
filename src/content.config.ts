import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { mealTypes } from './data/recipes';
import { departments, type BuiltinDepartment } from './data/route';

const text = z.string().trim().min(1);

const products = defineCollection({
  loader: file('src/content/products.json'),
  schema: z.strictObject({
    name: text,
    department: z.enum(Object.keys(departments) as BuiltinDepartment[]),
    unit: text.optional(),
    tile: z.union([
      z.int().min(0).max(24),
      z.tuple([
        z.enum(['owoce', 'warzywa', 'nabial', 'przetwory', 'spizarnia', 'bakalie', 'dodatki']),
        z.int().min(0).max(35),
      ]),
    ]).optional(),
  }),
});

const recipes = defineCollection({
  loader: glob({
    base: './src/content/recipes',
    pattern: '*.json',
    generateId: ({ entry }) => entry.slice(0, -'.json'.length),
  }),
  schema: ({ image }) =>
    z.strictObject({
      order: z.int().positive(),
      title: text,
      author: z.enum(['wspólny', 'Sandra', 'Grzegorz']),
      meal: z.enum(mealTypes),
      difficulty: text,
      description: text,
      baseYield: text,
      image: image().optional(),
      alt: text.optional(),
      ingredients: z
        .array(
          z.strictObject({
            product: reference('products'),
            amount: z.number().positive().nullable(),
            alternative: text.optional(),
          }),
        )
        .min(1),
      steps: z.array(z.strictObject({ title: text, text })).min(1),
      note: text.optional(),
      related: reference('recipes').optional(),
    }),
});

export const collections = { products, recipes };
