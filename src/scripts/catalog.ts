import type { browserCatalog } from '../data/catalog';
import { createProductIndex } from '../data/products';

export const { groceries, recipes }: ReturnType<typeof browserCatalog> = JSON.parse(
  document.body.dataset.catalog!,
);
export const { groceryId, routeProductId } = createProductIndex(groceries);
