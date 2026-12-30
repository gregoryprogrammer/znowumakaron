import { parseShop, type StoreFile } from './route';

// Nazwa pliku jest identyfikatorem placówki. Astro dołącza pliki podczas budowania strony.
const configs = import.meta.glob<StoreFile>('./stores/*.json', {
  eager: true,
  import: 'default',
});
export const shops = Object.entries(configs).map(([path, data]) =>
  parseShop(path.slice('./stores/'.length, -5), data),
);
if (!shops.length) throw new Error('Brak konfiguracji w src/data/stores/');
