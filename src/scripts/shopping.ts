import { groceries, routeProductId } from '../data/products';
import { recipes, products, quantity, ingredientName, type Product } from '../data/recipes';
import {
  departmentName,
  sectionFor,
  listRoute,
  storeFile,
  type Item,
  type Route,
  type Department,
} from '../data/route';
import {
  state,
  totals,
  updateBasket,
  toggle,
  subscribe,
  persist,
  modal,
  notify,
  panel,
  view,
} from './state';
import {
  currentShop,
  editDepartment,
  editRouteProductDialog,
  chooseShop,
  addProduct,
  illustration,
  el,
  icon,
  button,
} from './shop-dialogs';
import { draggable } from './drag';

const get = (id: string) => document.getElementById(id)!;
const page = get('shopping');
const list = get('list');
const edit = get('edit') as HTMLButtonElement;
let draft: Route | undefined;
// Podgląd po eksporcie wygasa przy przeładowaniu. Źródłem trwałej trasy jest plik JSON.
const previews = new Map<string, Route>();
function activeRoute() {
  const shop = currentShop();
  return previews.get(shop.id) ?? shop.route;
}

function routeId(item: Item) {
  if (!item.id.startsWith('extra:') || activeRoute().productNames?.[item.id]) return item.id;
  return routeProductId(activeRoute(), item.name);
}
function orderedItems(items: Item[], full = false) {
  return listRoute(
    activeRoute(),
    items.map((item) => ({ ...item, id: routeId(item) })),
    full,
  );
}

function getItems() {
  const dishes = recipes.filter((r) => state.basket[r.slug]);
  const items: Item[] = Object.entries(totals()).map(([key, n]) => {
    const id = key as Product;
    return {
      id,
      name: ingredientName(id, dishes),
      amount: quantity(id, n),
      department: products[id].department,
    };
  });
  // Jeśli dopisano składnik dania ręcznie, oba wpisy mają to samo miejsce na trasie.
  const positions = new Map<string, Department>();
  return items.concat(state.extras).map((item) => {
    const id = routeId(item);
    const department = positions.get(id) ?? sectionFor(activeRoute(), id, item.department);
    positions.set(id, department);
    const label = activeRoute().productNames?.[id];
    const name =
      label && !item.id.startsWith('extra:') && groceries[id]
        ? label + item.name.slice(groceries[id].name.length)
        : (label ?? item.name);
    return { ...item, department, name };
  });
}

function start() {
  // Zakupy spoza konfiguracji nie mogą przywracać usuniętych pozycji.
  draft = structuredClone(activeRoute());
  render();
  get('cancel').focus({ preventScroll: true });
}
function finish() {
  draft = undefined;
  render();
  edit.focus({ preventScroll: true });
}

function exportRoute() {
  if (!draft) return;
  const shop = currentShop();
  const data = JSON.stringify(storeFile(shop.name, draft), null, 2) + '\n';
  const file = new Blob([data], { type: 'application/json;charset=utf-8' });
  const link = el('a');
  link.href = URL.createObjectURL(file);
  link.download = shop.id + '.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  previews.set(shop.id, draft);
  finish();
  notify('Podgląd trasy do odświeżenia strony. Plik: ' + link.download);
}

// Wiersze stanowią osobne grupy dla działów i produktów z każdego działu.
function orderTools(
  row: HTMLElement,
  rows: HTMLElement[],
  ids: string[],
  index: number,
  section?: Department,
) {
  const tools = el('div', 'rowTools');
  const label = row.dataset.name!;
  function move(to: number, focus = 'grip') {
    // Przy przeciąganiu z listy uwzględnij tylko dwie wskazane pozycje spoza trasy.
    draft ??= orderedItems(
      getItems().filter((item) => [ids[index], ids[to]].includes(routeId(item))),
      true,
    );
    const order: string[] = section ? draft.products[section]! : draft.sections;
    const from = order.indexOf(ids[index]);
    const dest = order.indexOf(ids[to]);
    order.splice(dest, 0, ...order.splice(from, 1));
    render();
    const moved = Array.from(
      list.querySelectorAll<HTMLElement>(section ? `[data-section="${section}"] .line` : '.group'),
    ).find((r) => r.dataset.key === ids[index])!;
    const control =
      moved.querySelector<HTMLButtonElement>('.' + focus + ':enabled') ??
      moved.querySelector<HTMLButtonElement>('.grip')!;
    control.focus({ preventScroll: true });
    moved.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    get('move-status').textContent = label + ' · pozycja ' + (dest + 1) + ' z ' + order.length;
  }
  function position() {
    modal('Wybierz pozycję');
    view.append(
      el(
        'p',
        'shop-note',
        'Przenieś „' +
          label +
          '” ' +
          (section
            ? 'w dziale „' + departmentName(draft ?? activeRoute(), section) + '”.'
            : 'na trasie sklepu.'),
      ),
    );
    rows.forEach((entry, i) => {
      const option = el('button', 'pick', i + 1 + '. ' + entry.dataset.name);
      if (i === index) {
        option.setAttribute('aria-current', 'true');
        option.append(icon('tick'));
      }
      option.onclick = () => {
        panel.close();
        move(i);
      };
      view.append(option);
    });
  }
  if (ids.length < 2) return;
  if (draft) {
    const up = button('arr up', 'W górę – ' + label, 'top', () => move(index - 1, 'up'));
    const down = button('arr down', 'W dół – ' + label, 'down', () => move(index + 1, 'down'));
    up.disabled = index === 0;
    down.disabled = index === ids.length - 1;
    tools.append(up, down);
  }
  const grip = button('grip', 'Zmień pozycję – ' + label, 'grip', position);
  grip.setAttribute('aria-haspopup', 'dialog');
  draggable(grip, row, rows, move);
  tools.append(grip);
  row.append(tools);
}

function productRow(item: Item) {
  const { id, name, amount } = item;
  const row = el('li', 'line');
  row.dataset.key = id;
  row.dataset.name = name;
  const bought = state.bought.includes(id);
  row.classList.toggle('checked', bought);
  const label = el('label');
  const box = el('input');
  box.type = 'checkbox';
  box.checked = bought;
  box.onchange = () => {
    const checkboxes = Array.from(list.querySelectorAll('input'));
    const index = checkboxes.indexOf(box);
    state.bought = toggle(state.bought, id);
    persist();
    const remaining = list.querySelectorAll('input');
    (remaining[Math.min(index, remaining.length - 1)] ?? get('hide')).focus({
      preventScroll: true,
    });
  };
  const entry = el('span', 'item');
  entry.append(el('span', '', name));
  if (amount) entry.append(el('i'), el('b', '', amount));
  label.append(box, illustration(routeId(item)), entry);
  row.append(label);
  if (id.startsWith('extra:')) {
    row.append(
      button('remove', 'Usuń produkt – ' + name, 'close', () => {
        state.extras = state.extras.filter((extra) => extra.id !== id);
        state.bought = state.bought.filter((key) => key !== id);
        persist();
      }),
    );
  }
  return row;
}

function departmentChanged(id: Department, message: string, productId?: string) {
  panel.close();
  render();
  const block = list.querySelector<HTMLElement>('[data-section="' + id + '"]')!;
  const target = productId
    ? Array.from(block.querySelectorAll<HTMLElement>('.line')).find(
        (row) => row.dataset.key === productId,
      )!
    : block.querySelector<HTMLElement>('.group')!;
  target
    .querySelector<HTMLButtonElement>('.edit-department, .edit-product')!
    .focus({ preventScroll: true });
  target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  get('move-status').textContent = message;
}

function render(external = false) {
  if (external && draft) {
    draft = undefined;
    notify('Lista zmieniła się w innej karcie. Edycja kolejności została przerwana.');
  }
  const shop = currentShop();
  const items = getItems();
  get('custom-note').hidden = !draft?.sections.some((key) =>
    draft?.products[key]?.some((id) => id.startsWith('extra:')),
  );
  const bought = (id: string) => state.bought.includes(id);
  const n = items.filter((item) => bought(item.id)).length;
  const order = draft ?? orderedItems(items);
  page.classList.toggle('editing', !!draft);
  page.querySelector('.subtitle')!.textContent = draft
    ? 'Alejka po alejce…'
    : 'Tylko po kilka rzeczy…';
  get('shop').textContent = get('forShop').textContent = shop.name;
  get('store').setAttribute('aria-label', 'Wybierz sklep – ' + shop.name);
  get('summary').hidden = !!draft || items.length === 0;
  get('editing').hidden = !draft;
  get('route-actions').hidden = !draft;
  page.querySelector('aside')!.inert = !!draft;
  get('progress').textContent = 'W koszyku ' + n + ' z ' + items.length;
  get('fill').style.width = (n * 100) / (items.length || 1) + '%';
  get('hide').setAttribute('aria-checked', String(state.hideBought));
  get('no-meals').hidden = recipes.some((recipe) => state.basket[recipe.slug]);
  for (const meal of document.querySelectorAll<HTMLElement>('[data-meal]')) {
    const slug = meal.dataset.meal!;
    const factor = state.basket[slug];
    meal.hidden = !factor;
    meal.querySelector('small')!.textContent = factor + '×';
    meal.querySelector('button')!.onclick = () => updateBasket(slug, 0);
  }
  list.replaceChildren();
  const groups: HTMLElement[] = [];
  for (const section of order.sections) {
    const all = order.products[section]!;
    // Ręczny wpis i składnik dania mają osobne odhaczenia, ale jedno miejsce na trasie.
    const entries = new Map<string, Item[]>();
    const inSection = items.filter((item) => item.department === section);
    for (const item of inSection) {
      if (!draft && state.hideBought && bought(item.id)) continue;
      const key = routeId(item);
      const slot = entries.get(key) ?? [];
      slot.push(item);
      entries.set(key, slot);
    }
    const ids = all.filter((id) => draft || entries.has(id));
    if (!draft && !ids.length) continue;
    const block = el('section');
    block.dataset.section = section;
    const header = el('div', 'group');
    header.dataset.key = section;
    const name = departmentName(order, section);
    header.dataset.name = name;
    const heading = el('h2', '', name);
    header.append(heading);
    if (draft) {
      const pencil = button('edit-department', 'Edytuj dział – ' + name, 'pencil', () =>
        editDepartment(order, departmentChanged, section),
      );
      pencil.setAttribute('aria-haspopup', 'dialog');
      header.append(pencil);
    }
    header.append(el('i'));
    if (!draft)
      header.append(
        el(
          'small',
          '',
          inSection.filter((item) => bought(item.id)).length + ' / ' + inSection.length,
        ),
      );
    groups.push(header);
    const ul = el('ul');
    const rows = ids.map((id) => {
      const slot = entries.get(id) ?? [];
      if (draft) {
        const name =
          order.productNames?.[id] ??
          groceries[id]?.name ??
          slot[0]?.name ??
          id.replace(/^extra:/, '');
        const row = el('li', 'line');
        row.dataset.key = id;
        row.dataset.name = name;
        const editProduct = el('button', 'edit-product');
        editProduct.setAttribute('aria-label', 'Edytuj produkt – ' + name);
        editProduct.setAttribute('aria-haspopup', 'dialog');
        editProduct.title = 'Edytuj produkt';
        editProduct.append(illustration(id), el('span', '', name), icon('pencil'));
        editProduct.onclick = () =>
          editRouteProductDialog(order, departmentChanged, { id, name, section });
        row.append(editProduct);
        ul.append(row);
        return row;
      }
      const lines = slot.map(productRow);
      ul.append(...lines);
      return lines[0];
    });
    rows.forEach((row, i) => orderTools(row, rows, ids, i, section));
    if (!ids.length) ul.append(el('li', 'empty-dept', 'Brak produktów w tym dziale'));
    block.append(header, ul);
    list.append(block);
  }
  if (draft) groups.forEach((row, i) => orderTools(row, groups, order.sections, i));
  if (!groups.length)
    list.append(
      el(
        'p',
        'empty',
        items.length
          ? 'Wszystko w koszyku!'
          : 'Lista jest pusta. Dodaj produkt lub wybierz przepis.',
      ),
    );
}
get('store').onclick = chooseShop;
get('extra').onclick = () => addProduct(activeRoute());
get('hide').onclick = () => {
  state.hideBought = !state.hideBought;
  persist();
};
edit.onclick = start;
get('add-route-product').onclick = () => {
  if (draft) editRouteProductDialog(draft, departmentChanged);
};
get('add-department').onclick = () => {
  if (draft) editDepartment(draft, departmentChanged);
};
get('cancel').onclick = finish;
get('export').onclick = exportRoute;
subscribe(render);
