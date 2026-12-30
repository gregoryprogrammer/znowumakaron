import {
  ingredientName,
  recipes,
  recipeUrl,
  quantity,
  type Amounts,
  type Product,
} from '../data/recipes';

type BookState = {
  favorites: string[];
  basket: Record<string, number>;
  multipliers: Record<string, number>;
  prepared: string[];
  bought: Product[];
};

const storageKey = 'znowumakaron:book:v2';
const maxMultiplier = 6;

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
  const empty: BookState = { favorites: [], basket: {}, multipliers: {}, prepared: [], bought: [] };
  try {
    const saved = localStorage.getItem(storageKey);
    const legacy = saved === null;
    const raw = JSON.parse(saved ?? localStorage.getItem('znowumakaron:book:v1') ?? '{}');
    const basket = readFactors(raw.basket ?? {}, legacy);
    const multipliers = readFactors((legacy ? raw.servings : raw.multipliers) ?? {}, legacy);
    const next: BookState = { ...empty, ...raw, basket, multipliers };
    if (legacy) {
      // Zmiana ilości oznacza, że część zakupów trzeba sprawdzić ponownie.
      const changed = recipes.filter(
        (r) => basket[r.slug] && basket[r.slug] * 2 !== raw.basket[r.slug],
      );
      next.bought = next.bought.filter((id) => !changed.some((r) => r.ingredients[id] != null));
      return {
        favorites: next.favorites,
        basket,
        multipliers,
        prepared: next.prepared,
        bought: next.bought,
      };
    }
    return next;
  } catch {
    return empty;
  }
}
let state = readState();
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    notify('Zmiany będą widoczne tylko na tej stronie.');
  }
}
function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

const panel = document.querySelector<HTMLDialogElement>('#panel')!;
const heading = document.querySelector<HTMLElement>('#modal-heading')!;
const view = document.querySelector<HTMLElement>('#view')!;
const count = document.querySelector<HTMLElement>('#count')!;
const toast = document.querySelector<HTMLElement>('#toast')!;
const current = recipes.find((r) => r.slug === document.querySelector('main')?.dataset.recipe);
let timer: number;
function notify(text: string) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (toast.hidden = true), 2400);
}

function totals() {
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

function refresh() {
  const n = Object.keys(totals()).length;
  count.hidden = !n;
  count.textContent = String(n);
  for (const root of document.querySelectorAll<HTMLElement>('[data-recipe]')) {
    const slug = root.dataset.recipe!;
    const recipe = recipes.find((r) => r.slug === slug)!;
    const factor = state.multipliers[slug] ?? 1;
    const favorite = root.querySelector<HTMLButtonElement>('[data-favorite]')!;
    const liked = state.favorites.includes(slug);
    favorite.setAttribute('aria-pressed', String(liked));
    favorite.title = liked ? 'Usuń z ulubionych' : 'Dodaj do ulubionych';
    favorite.setAttribute('aria-label', favorite.title + ' – ' + recipe.title);
    const button = root.querySelector<HTMLButtonElement>('[data-add]')!;
    const added = state.basket[slug] === factor;
    const title = added
      ? 'Zobacz listę zakupów'
      : state.basket[slug]
        ? 'Zaktualizuj listę'
        : 'Dodaj do listy zakupów';
    button.classList.toggle('is-added', added);
    button.title = title;
    button.setAttribute('aria-label', title + ' – ' + recipe.title);
    button
      .querySelector('use')!
      .setAttribute('href', added ? '#i-tick' : current ? '#i-basket' : '#i-plus');
    const label = button.querySelector('span');
    if (label) label.textContent = title;
  }
  if (!current) return;
  const factor = state.multipliers[current.slug] ?? 1;
  document.querySelector('#multiplier')!.textContent = factor + '×';
  document.querySelector<HTMLButtonElement>('#less')!.disabled = factor <= 1;
  document.querySelector<HTMLButtonElement>('#more')!.disabled = factor >= maxMultiplier;
  for (const box of document.querySelectorAll<HTMLInputElement>('[data-product]')) {
    const id = box.dataset.product as Product;
    box.checked = state.prepared.includes(current.slug + ':' + id);
    box.closest('label')!.querySelector('b')!.textContent = quantity(
      id,
      current.ingredients[id] ?? null,
      factor,
    );
  }
}
function modal(title: string) {
  heading.textContent = title;
  view.replaceChildren();
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
}

function favorites() {
  modal('Ulubione');
  const liked = recipes.filter((r) => state.favorites.includes(r.slug));
  if (!liked.length) view.textContent = 'Zaznacz serce przy przepisie, żeby zachować go tutaj.';
  for (const r of liked) {
    const link = document.createElement('a');
    link.href = recipeUrl(r.slug);
    link.className = 'entry';
    const img = new Image(56, 56);
    img.src = r.image.src;
    img.alt = '';
    link.append(img, r.title);
    view.append(link);
  }
}

function updateBasket(slug: string, factor: number) {
  const before = totals();
  if (factor) state.basket[slug] = factor;
  else delete state.basket[slug];
  const after = totals();
  state.bought = state.bought.filter((id) => id in after && before[id] === after[id]);
  persist();
  refresh();
  basket();
}

function basket() {
  modal('Lista zakupów');
  const amounts = totals();
  if (!Object.keys(amounts).length) {
    view.textContent = 'Lista jest pusta. Dodaj składniki z wybranego przepisu.';
    return;
  }
  const selected = recipes.filter((recipe) => state.basket[recipe.slug]);
  for (const r of selected) {
    const factor = state.basket[r.slug];
    const row = document.createElement('div');
    row.className = 'selected';
    const remove = document.createElement('button');
    remove.textContent = 'Usuń';
    remove.setAttribute('aria-label', 'Usuń z listy – ' + r.title);
    remove.onclick = () => updateBasket(r.slug, 0);
    row.append(r.title + ' · ' + factor + '×', remove);
    view.append(row);
  }
  const list = document.createElement('ul');
  for (const [key, amount] of Object.entries(amounts)) {
    const id = key as Product;
    const li = document.createElement('li');
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = state.bought.includes(id);
    box.onchange = () => {
      state.bought = toggle(state.bought, id);
      persist();
    };
    const item = document.createElement('span');
    item.className = 'item';
    const value = document.createElement('b');
    value.textContent = quantity(id, amount);
    item.append(ingredientName(id, selected), document.createElement('i'), value);
    label.append(box, item);
    li.append(label);
    list.append(li);
  }
  view.append(list);
}

function cooking(index: number) {
  if (!current) return;
  const steps = current.steps;
  modal('Krok ' + (index + 1) + ' z ' + steps.length);
  const h = document.createElement('h3');
  h.textContent = steps[index].title;
  const p = document.createElement('p');
  p.textContent = steps[index].text;
  const controls = document.createElement('div');
  controls.className = 'controls';
  const prev = document.createElement('button'),
    next = document.createElement('button');
  prev.textContent = 'Wstecz';
  prev.disabled = index === 0;
  prev.onclick = () => cooking(index - 1);
  next.className = 'solid';
  const last = index === steps.length - 1;
  next.textContent = last ? 'Gotowe!' : 'Dalej →';
  next.onclick = () => {
    if (last) {
      panel.close();
      notify('Smacznego!');
    } else cooking(index + 1);
  };
  controls.append(prev, next);
  view.append(h, p, controls);
  next.focus();
}
panel.querySelector<HTMLButtonElement>('.dismiss')!.onclick = () => panel.close();
panel.onclick = (e) => {
  if (e.target !== panel) return;
  const b = panel.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
    panel.close();
};
document.querySelector<HTMLButtonElement>('[data-open="favorites"]')!.onclick = favorites;
document.querySelector<HTMLButtonElement>('[data-open="basket"]')!.onclick = basket;
for (const root of document.querySelectorAll<HTMLElement>('[data-recipe]')) {
  const slug = root.dataset.recipe!;
  root.querySelector<HTMLButtonElement>('[data-favorite]')!.onclick = () => {
    state.favorites = toggle(state.favorites, slug);
    refresh();
    persist();
    notify(state.favorites.includes(slug) ? 'Zapisano w ulubionych' : 'Usunięto z ulubionych');
  };
  root.querySelector<HTMLButtonElement>('[data-add]')!.onclick = () =>
    updateBasket(slug, state.multipliers[slug] ?? 1);
}
if (current) {
  document.querySelector<HTMLButtonElement>('[data-open="cooking"]')!.onclick = () => cooking(0);
  document.querySelector<HTMLButtonElement>('#print')!.onclick = () => window.print();
  for (const button of document.querySelectorAll<HTMLButtonElement>('.stepper button')) {
    button.onclick = () => {
      const factor = state.multipliers[current.slug] ?? 1;
      state.multipliers[current.slug] = factor + (button.id === 'more' ? 1 : -1);
      refresh();
      persist();
    };
  }
  for (const box of document.querySelectorAll<HTMLInputElement>('[data-product]')) {
    box.onchange = () => {
      state.prepared = toggle(state.prepared, current.slug + ':' + box.dataset.product);
      persist();
    };
  }
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    state = readState();
    refresh();
  }
});
window.addEventListener('storage', (e) => {
  if (e.key === storageKey) {
    state = readState();
    refresh();
    if (panel.open) panel.close();
  }
});
refresh();
