import { normalize } from '../data/products';
import { groceries, groceryId, routeProductId } from './catalog';
import {
  addRouteProduct,
  availableSections,
  sectionFor,
  departmentName,
  setDepartment,
  removeDepartment,
  editRouteProduct,
  removeRouteProduct,
  type Department,
  type Route,
} from '../data/route';
import { shops } from '../data/stores';
import { state, persist, modal, panel, view, notify } from './state';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
export function icon(name: string) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'ico');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}
export function button(cls: string, label: string, symbol: string, action: () => void) {
  const btn = el('button', cls);
  btn.type = 'button';
  btn.title = label;
  btn.setAttribute('aria-label', label);
  btn.append(icon(symbol));
  btn.onclick = action;
  return btn;
}
function formFrom(id: string, title: string) {
  modal(title);
  const template = document.querySelector<HTMLTemplateElement>('#' + id)!;
  view.append(template.content.cloneNode(true));
  const form = view.querySelector('form')!;
  const input = form.querySelector('input')!;
  input.focus();
  input.oninput = () => input.setCustomValidity('');
  return form;
}
function invalid(input: HTMLInputElement, message: string) {
  input.setCustomValidity(message);
  input.reportValidity();
}

export function currentShop() {
  return shops.find((shop) => shop.id === state.shopId) ?? shops[0];
}
export function chooseShop() {
  modal('Wybierz sklep');
  view.append(el('p', 'shop-note', 'Każdy sklep ma własną kolejność działów i produktów.'));
  for (const shop of shops) {
    const pick = button('pick', shop.name, 'store', () => {
      state.shopId = shop.id;
      panel.close();
      persist();
    });
    pick.append(el('span', '', shop.name));
    if (shop === currentShop()) {
      pick.setAttribute('aria-current', 'true');
      pick.append(icon('tick'));
    }
    view.append(pick);
  }
  view.querySelector<HTMLButtonElement>('[aria-current]')?.focus();
}

const sheets = import.meta.glob<string>('../assets/zakupy/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function illustration(id: string) {
  const tile = groceries[id]?.tile;
  const food = el('i', 'food');
  food.setAttribute('aria-hidden', 'true');
  if (tile === undefined) {
    food.append(icon('basket'));
    return food;
  }
  let size: number;
  let pos: number;
  if (Array.isArray(tile)) {
    size = 6;
    pos = tile[1];
    food.style.backgroundImage = `url("${sheets['../assets/zakupy/' + tile[0] + '.webp']}")`;
    food.style.backgroundSize = '600%';
  } else {
    size = tile < 9 ? 3 : 4;
    pos = tile < 9 ? tile : tile - 9;
    food.classList.add(size === 4 ? 'pantry' : 'illustrated');
  }
  food.style.backgroundPosition =
    ((pos % size) * 100) / (size - 1) + '% ' + (Math.floor(pos / size) * 100) / (size - 1) + '%';
  return food;
}

const productsByName = Object.entries(groceries).sort(([, a], [, b]) =>
  a.name.localeCompare(b.name, 'pl'),
);

function previewProduct(input: HTMLInputElement, route: Route) {
  const preview = el('span', 'product-preview');
  input.after(preview);
  input.addEventListener('input', () => {
    const id = routeProductId(route, input.value);
    preview.replaceChildren();
    if (groceries[id]) preview.append(illustration(id));
  });
}
type RouteEntry = { id: string; name: string; section: Department };

function confirmRemoval(route: Route, changed: OnChange, entry: RouteEntry) {
  modal('Usunąć produkt z trasy?');
  view.append(
    el(
      'p',
      'shop-note',
      '„' +
        entry.name +
        '” zniknie z trasy sklepu „' +
        currentShop().name +
        '”. Bieżące zakupy i przepisy pozostaną bez zmian.',
    ),
  );
  const actions = el('div', 'dept-actions');
  const cancel = el('button', '', 'Anuluj');
  cancel.onclick = () => panel.close();
  const confirm = el('button', 'solid', 'Usuń z trasy');
  confirm.onclick = () => {
    removeRouteProduct(route, entry.section, entry.id);
    changed(entry.section, 'Usunięto „' + entry.name + '” z trasy.');
  };
  actions.append(cancel, confirm);
  view.append(actions);
  cancel.focus();
}

export function editRouteProductDialog(route: Route, changed: OnChange, entry?: RouteEntry) {
  const form = formFrom('product-form', entry ? 'Edytuj produkt' : 'Dodaj produkt do trasy');
  const product = form.querySelector('input')!;
  const section = form.querySelector('select')!;
  const options = form.querySelector('datalist')!;
  form.querySelector('[name=amount]')!.closest('label')!.remove();
  const submit = form.querySelector('button')!;
  submit.textContent = entry ? 'Zastosuj' : 'Dodaj do trasy';
  section.required = true;
  section.append(new Option('Wybierz dział', ''));
  for (const key of route.sections) section.append(new Option(departmentName(route, key), key));

  if (entry) {
    section.value = entry.section;
    product.value = entry.name;
    product.removeAttribute('list');
    product.select();
    const actions = el('div', 'dept-actions');
    const remove = el('button', 'delete-product', 'Usuń z trasy');
    remove.type = 'button';
    remove.onclick = () => confirmRemoval(route, changed, entry);
    const note = form.querySelector<HTMLElement>('#assigned-note')!;
    note.textContent = 'Nazwa i dział dotyczą tylko tego sklepu.';
    note.hidden = false;
    actions.append(remove, submit);
    form.append(actions);
  } else {
    const assigned = new Set(route.sections.flatMap((key) => route.products[key] ?? []));
    previewProduct(product, route);
    for (const [id, { name }] of productsByName) {
      if (!assigned.has(id)) options.append(new Option(name, name));
    }
    let chosen = '';
    section.onchange = () => {
      chosen = section.value;
    };
    product.addEventListener('input', () => {
      const known = groceries[groceryId(product.value) ?? ''];
      section.value =
        chosen || (known && route.sections.includes(known.department) ? known.department : '');
      product.setCustomValidity(
        assigned.has(routeProductId(route, product.value)) ? 'Ten produkt jest już na trasie.' : '',
      );
    });
  }

  form.onsubmit = (event) => {
    event.preventDefault();
    const name = product.value.trim().replace(/\s+/g, ' ');
    if (!normalize(name)) return invalid(product, 'Wpisz nazwę produktu.');
    const match = routeProductId(route, name);
    const key = section.value as Department;
    try {
      if (entry) {
        if (
          match !== entry.id &&
          (groceries[match] || route.sections.some((s) => route.products[s]?.includes(match)))
        )
          return invalid(product, 'Ta nazwa należy już do innego produktu.');
        editRouteProduct(route, entry.id, entry.section, key, name, groceries[entry.id]?.name);
      } else addRouteProduct(route, key, match, name);
    } catch (error) {
      return invalid(product, (error as Error).message);
    }
    changed(
      key,
      (entry ? 'Zmieniono' : 'Dodano') +
        ' „' +
        name +
        '” w dziale „' +
        departmentName(route, key) +
        '”.',
      entry?.id ?? match,
    );
  };
}

export function addProduct(route: Route) {
  const form = formFrom('product-form', 'Dodaj produkt');
  const product = form.querySelector('input')!;
  const amount = form.querySelector<HTMLInputElement>('[name=amount]')!;
  const section = form.querySelector('select')!;
  const options = form.querySelector('datalist')!;
  previewProduct(product, route);
  for (const [id, product] of productsByName) {
    const name = route.productNames?.[id] ?? product.name;
    options.append(new Option(name, name));
  }
  for (const id of route.sections.flatMap((key) => route.products[key] ?? [])) {
    if (id.startsWith('extra:')) {
      const name = route.productNames?.[id] ?? id.slice('extra:'.length);
      options.append(new Option(name, name));
    }
  }
  for (const key of availableSections(route))
    section.append(new Option(departmentName(route, key), key));
  section.value = sectionFor(route, '', 'other');
  let chosen = section.value;
  section.onchange = () => {
    chosen = section.value;
  };
  product.addEventListener('input', () => {
    const id = routeProductId(route, product.value);
    const assigned = route.sections.find((key) => route.products[key]?.includes(id));
    section.disabled = !!assigned;
    form.querySelector<HTMLElement>('#assigned-note')!.hidden = !assigned;
    section.value = sectionFor(route, id, groceries[id]?.department ?? (chosen as Department));
  });
  form.onsubmit = (event) => {
    event.preventDefault();
    const name = product.value.trim().replace(/\s+/g, ' ');
    if (!name) return invalid(product, 'Wpisz nazwę produktu.');
    const department = section.value as Department;
    const linked = routeProductId(route, name);
    const id = linked.startsWith('extra:')
      ? linked
      : 'extra:' + normalize(groceries[linked]?.name ?? name);
    if (state.extras.some((item) => item.id === id || routeProductId(route, item.name) === linked))
      return invalid(product, 'Ten produkt jest już dopisany do listy.');
    state.extras.push({
      id,
      name: groceries[linked]?.name ?? name,
      amount: amount.value.trim(),
      department,
    });
    panel.close();
    notify('Dodano do działu „' + departmentName(route, department) + '”');
    persist();
  };
}

type OnChange = (department: Department, message: string, productId?: string) => void;

export function editDepartment(route: Route, changed: OnChange, key?: Department) {
  const form = formFrom('department-form', key ? 'Edytuj dział' : 'Dodaj dział');
  const input = form.querySelector('input')!;
  const remove = form.querySelector<HTMLButtonElement>('.delete-department')!;
  if (key) {
    input.value = departmentName(route, key);
    input.select();
    remove.disabled = route.sections.length === 1;
    if (remove.disabled) remove.title = 'W sklepie musi zostać przynajmniej jeden dział.';
    remove.onclick = () => transferDialog(route, key, changed);
  } else {
    remove.remove();
    form.querySelector('[type=submit]')!.textContent = 'Dodaj dział';
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    let id: Department;
    try {
      id = setDepartment(route, input.value, key);
    } catch (error) {
      return invalid(input, (error as Error).message);
    }
    changed(
      id,
      (key ? 'Zmieniono nazwę działu na „' : 'Dodano dział „') + departmentName(route, id) + '”',
    );
  };
}

function transferDialog(route: Route, from: Department, changed: OnChange) {
  const name = departmentName(route, from);
  const transfer = !!route.products[from]?.length;
  modal('Usunąć dział?');
  const form = el('form', 'shop-form');
  const message =
    'Usuwasz dział „' +
    name +
    '”.' +
    (transfer
      ? ' Produkty trafią na koniec wybranego działu w dotychczasowej kolejności.'
      : ' Dział jest pusty.');
  form.append(el('p', 'shop-note', message));
  const select = el('select');
  const targets = route.sections.filter((key) => key !== from);
  if (transfer) {
    const label = el('label', '', 'Przenieś produkty do działu');
    select.name = 'destination';
    select.required = true;
    select.append(new Option('Wybierz dział', ''));
    for (const key of targets) select.append(new Option(departmentName(route, key), key));
    label.append(select);
    form.append(label);
  }
  const actions = el('div', 'dept-actions');
  const back = el('button', '', 'Anuluj');
  back.type = 'button';
  back.onclick = () => panel.close();
  const confirm = el('button', 'solid', 'Usuń dział');
  actions.append(back, confirm);
  form.append(actions);
  view.append(form);
  (transfer ? select : back).focus();
  form.onsubmit = (event) => {
    event.preventDefault();
    const destination = transfer ? (select.value as Department) : targets[0];
    removeDepartment(route, from, destination);
    changed(destination, 'Usunięto dział „' + name + '”');
  };
}
