import { recipeUrl, quantity } from '../data/recipes';
import { recipes, groceries } from './catalog';
import {
  state,
  maxMultiplier,
  persist,
  subscribe,
  toggle,
  panel,
  view,
  notify,
  totals,
  modal,
  updateBasket,
} from './state';

const count = document.querySelector<HTMLElement>('#count')!;
const current = recipes.find((r) => r.slug === document.querySelector('main')?.dataset.recipe);
function refresh() {
  const n = Object.keys(totals()).length + state.extras.length;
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
    const id = box.dataset.product!;
    box.checked = state.prepared.includes(current.slug + ':' + id);
    box.closest('label')!.querySelector('b')!.textContent = quantity(
      groceries[id],
      current.ingredients.find((item) => item.product === id)!.amount,
      factor,
    );
  }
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
    img.src = r.image;
    img.alt = '';
    link.append(img, r.title);
    view.append(link);
  }
}

function cooking(index: number) {
  if (!current) return;
  const steps = document.querySelectorAll('#przygotowanie ol > li');
  modal('Krok ' + (index + 1) + ' z ' + steps.length);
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
  view.append(...Array.from(steps[index].children, (child) => child.cloneNode(true)), controls);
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
for (const root of document.querySelectorAll<HTMLElement>('[data-recipe]')) {
  const slug = root.dataset.recipe!;
  root.querySelector<HTMLButtonElement>('[data-favorite]')!.onclick = () => {
    state.favorites = toggle(state.favorites, slug);
    persist();
    notify(state.favorites.includes(slug) ? 'Zapisano w ulubionych' : 'Usunięto z ulubionych');
  };
  root.querySelector<HTMLButtonElement>('[data-add]')!.onclick = () => {
    const factor = state.multipliers[slug] ?? 1;
    if (state.basket[slug] === factor) {
      document.querySelector<HTMLAnchorElement>('[data-open="basket"]')!.click();
      return;
    }
    notify(state.basket[slug] ? 'Zaktualizowano listę zakupów' : 'Dodano do listy zakupów');
    updateBasket(slug, factor);
  };
}
if (current) {
  document.querySelector<HTMLButtonElement>('[data-open="cooking"]')!.onclick = () => cooking(0);
  document.querySelector<HTMLButtonElement>('#print')!.onclick = () => window.print();
  for (const button of document.querySelectorAll<HTMLButtonElement>('.stepper button')) {
    button.onclick = () => {
      const factor = state.multipliers[current.slug] ?? 1;
      state.multipliers[current.slug] = factor + (button.id === 'more' ? 1 : -1);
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
subscribe(refresh);
