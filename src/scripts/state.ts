import { recipes, type Amounts, type Product } from '../data/recipes';
import { departments, type Item } from '../data/route';
import { shops } from '../data/stores';
import { groceries, groceryId } from '../data/products';

type BookState = {
  favorites: string[];
  basket: Record<string, number>;
  multipliers: Record<string, number>;
  prepared: string[];
  bought: string[];
  extras: Item[];
  shopId: string;
  hideBought: boolean;
};

const storageKey = 'znowumakaron:book:v2';
export const maxMultiplier = 6;

// W pierwszej wersji obie receptury były zapisane na dwie osoby.
// Niepełne partie zaokrąglamy w górę do pełnego przepisu.
function readFactors(values: Record<string, number>, legacy = false) {
  const result: Record<string, number> = {};
  for (const [slug, value] of Object.entries(values)) {
    if (Number.isFinite(value) && value > 0)
      result[slug] = Math.min(maxMultiplier, Math.ceil(legacy ? value / 2 : value));
  }
  return result;
}
function readState(): BookState {
  const empty: BookState = {
    favorites: [],
    basket: {},
    multipliers: {},
    prepared: [],
    bought: [],
    extras: [],
    shopId: shops[0].id,
    hideBought: false,
  };
  try {
    const saved = localStorage.getItem(storageKey);
    const legacy = saved === null;
    const raw = JSON.parse(saved ?? localStorage.getItem('znowumakaron:book:v1') ?? '{}');
    const basket = readFactors(raw.basket ?? {}, legacy);
    const multipliers = readFactors((legacy ? raw.servings : raw.multipliers) ?? {}, legacy);
    // Stary zapis mógł zawierać lokalne profile i połączony dział owoców z warzywami.
    const extras: Item[] = Array.isArray(raw.extras)
      ? raw.extras.map((item: Item) => {
          const known = groceries[groceryId(item.name) ?? ''];
          if (
            !Object.hasOwn(departments, item.department) &&
            !shops.some((shop) => shop.route.sections.includes(item.department))
          )
            return {
              ...item,
              department:
                known?.department ??
                (String(item.department) === 'produce' ? 'vegetables' : 'other'),
            };
          if (raw.shops && (item.department === 'dairy' || item.department === 'pantry') && known)
            return { ...item, department: known.department };
          return item;
        })
      : [];
    const next: BookState = {
      basket,
      multipliers,
      extras,
      shopId: shops.find((shop) => shop.id === raw.shopId)?.id ?? shops[0].id,
      favorites: raw.favorites ?? [],
      prepared: raw.prepared ?? [],
      bought: raw.bought ?? [],
      hideBought: raw.hideBought === true,
    };
    if (legacy) {
      // Zmiana ilości oznacza, że część zakupów trzeba sprawdzić ponownie.
      const changed = recipes.filter(
        (r) => basket[r.slug] && basket[r.slug] * 2 !== raw.basket[r.slug],
      );
      next.bought = next.bought.filter(
        (id) => !changed.some((r) => r.ingredients[id as Product] != null),
      );
    }
    return next;
  } catch {
    return empty;
  }
}
export let state = readState();
const listeners: Array<(external: boolean) => void> = [];
export function subscribe(render: (external: boolean) => void) {
  listeners.push(render);
  render(false);
}
function reload() {
  state = readState();
  if (panel.open) panel.close();
  for (const render of listeners) render(true);
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) reload();
});
window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) reload();
});
export function persist() {
  for (const render of listeners) render(false);
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    notify('Zmiany będą widoczne tylko na tej stronie.');
  }
}
export function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export const panel = document.querySelector<HTMLDialogElement>('#panel')!;
const heading = document.querySelector<HTMLElement>('#modal-heading')!;
export const view = document.querySelector<HTMLElement>('#view')!;
const toast = document.querySelector<HTMLElement>('#toast')!;
let timer: number;
export function notify(text: string) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (toast.hidden = true), 2400);
}

export function totals() {
  const result: Amounts = {};
  for (const recipe of recipes) {
    const factor = state.basket[recipe.slug];
    if (!factor) continue;
    for (const [key, n] of Object.entries(recipe.ingredients)) {
      const id = key as Product;
      result[id] = n === null ? null : (result[id] ?? 0) + n * factor;
    }
  }
  return result;
}

export function modal(title: string) {
  heading.textContent = title;
  view.replaceChildren();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

export function updateBasket(slug: string, factor: number) {
  const before = totals();
  if (factor) state.basket[slug] = factor;
  else delete state.basket[slug];
  const after = totals();
  state.bought = state.bought.filter(
    (id) =>
      state.extras.some((item) => item.id === id) ||
      (Object.hasOwn(after, id) && before[id as Product] === after[id as Product]),
  );
  persist();
}
