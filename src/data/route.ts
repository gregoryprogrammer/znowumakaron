export const departments = {
  bakery: 'Pieczywo',
  fruit: 'Owoce',
  vegetables: 'Warzywa',
  cheeses: 'Sery',
  dairy: 'Nabiał',
  frozen: 'Mrożonki',
  pasta: 'Makarony',
  eggs: 'Jajka',
  chilled: 'Produkty chłodzone',
  pantry: 'Spiżarnia',
  snacks: 'Słodycze i przekąski',
  meat: 'Mięso i ryby',
  drinks: 'Napoje',
  other: 'Inne',
};
export type BuiltinDepartment = keyof typeof departments;
export type Department = BuiltinDepartment | `custom-${string}`;
export type Item = { id: string; name: string; amount: string; department: Department };
export type Route = {
  productNames?: Record<string, string>;
  sections: Department[];
  names: Partial<Record<Department, string>>;
  products: Partial<Record<Department, string[]>>;
};
export type Shop = { id: string; name: string; route: Route };
export type StoreFile = {
  productNames?: Record<string, string>;
  name: string;
  departments: { id: string; name?: string; products: string[] }[];
};

const defaults = Object.keys(departments) as BuiltinDepartment[];

export function departmentName(route: Route, key: Department) {
  return route.names[key] ?? departments[key as BuiltinDepartment] ?? departments.other;
}

export function availableSections(route: Route): Department[] {
  return [...new Set([...route.sections, ...defaults.map((key) => fallbackSection(route, key))])];
}

const labelKey = (name: string) =>
  name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pl').normalize();

export function setDepartment(route: Route, value: string, key?: Department): Department {
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name || name.length > 60) throw new Error('Wpisz nazwę działu o długości do 60 znaków.');
  if (
    route.sections.some(
      (id) => id !== key && labelKey(departmentName(route, id)) === labelKey(name),
    )
  )
    throw new Error('Taki dział już istnieje w tym sklepie.');
  if (!key) {
    const builtin = defaults.find(
      (id) => labelKey(departments[id]) === labelKey(name) && !route.sections.includes(id),
    );
    const slug =
      labelKey(name)
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'dzial';
    key = builtin ?? `custom-${slug}`;
    for (let n = 2; route.sections.includes(key); n++) key = `custom-${slug}-${n}`;
    route.sections.push(key);
    route.products[key] = [];
  }
  route.names[key] = name;
  return key;
}

export function removeDepartment(route: Route, key: Department, destination?: Department) {
  const items = route.products[key];
  if (!items || route.sections.length <= 1)
    throw new Error('W sklepie musi zostać przynajmniej jeden dział.');
  if (items.length) {
    if (!destination || destination === key || !route.products[destination])
      throw new Error('Wybierz inny dział dla produktów.');
    route.products[destination].push(...items);
  }
  route.sections = route.sections.filter((id) => id !== key);
  delete route.products[key];
  delete route.names[key];
}

export function addRouteProduct(route: Route, section: Department, id: string, name: string) {
  const existing = route.sections.find((key) => route.products[key]?.includes(id));
  if (existing)
    throw new Error('Ten produkt jest już w dziale „' + departmentName(route, existing) + '”.');
  const target = route.products[section];
  if (!target) throw new Error('Wybierz dział na trasie.');
  target.push(id);
  if (id.startsWith('extra:')) (route.productNames ??= {})[id] = name;
}

function clearProductName(route: Route, id: string) {
  if (!route.productNames) return;
  delete route.productNames[id];
  if (!Object.keys(route.productNames).length) delete route.productNames;
}

export function removeRouteProduct(route: Route, section: Department, id: string) {
  const products = route.products[section];
  if (!products?.includes(id)) return;
  products.splice(products.indexOf(id), 1);
  clearProductName(route, id);
}

export function editRouteProduct(
  route: Route,
  id: string,
  from: Department,
  to: Department,
  name: string,
  defaultName?: string,
) {
  const label = name.trim().replace(/\s+/g, ' ');
  if (!label || label.length > 70) throw new Error('Wpisz nazwę produktu o długości do 70 znaków.');
  if (!route.products[from]?.includes(id) || !route.products[to])
    throw new Error('Wybierz dział na trasie.');
  if (
    Object.entries(route.productNames ?? {}).some(
      ([key, value]) => key !== id && labelKey(value) === labelKey(label),
    )
  )
    throw new Error('Taki produkt jest już na trasie.');
  if (label === defaultName) clearProductName(route, id);
  else (route.productNames ??= {})[id] = label;
  moveProduct(route, id, from, to);
}

export function moveProduct(route: Route, id: string, from: Department, to: Department) {
  const source = route.products[from],
    target = route.products[to];
  if (!source?.includes(id) || !target || from === to) return;
  source.splice(source.indexOf(id), 1);
  target.push(id);
}

export function parseShop(id: string, file: StoreFile): Shop {
  const route: Route = { sections: [], names: {}, products: {} };
  if (!file.name?.trim() || !Array.isArray(file.departments) || !file.departments.length)
    throw new Error('Niepoprawne dane sklepu: ' + id);
  const assigned = new Set<string>();
  for (const section of file.departments) {
    const key = section.id as Department;
    const builtin = Object.hasOwn(departments, key);
    if ((!builtin && !/^custom-[a-z0-9-]+$/.test(key)) || route.sections.includes(key))
      throw new Error('Nieznany lub powtórzony dział: ' + id + ' / ' + key);
    const name = section.name ?? (builtin ? departments[key as BuiltinDepartment] : '');
    if (typeof name !== 'string') throw new Error('Niepoprawna nazwa działu: ' + key);
    setDepartment(route, name, key);
    if (!Array.isArray(section.products)) throw new Error('Niepoprawna lista produktów: ' + key);
    for (const product of section.products) {
      if (typeof product !== 'string' || !product.trim() || assigned.has(product))
        throw new Error('Niepoprawny lub powtórzony produkt: ' + id + ' / ' + key);
      assigned.add(product);
    }
    route.sections.push(key);
    route.products[key] = [...section.products];
  }
  for (const [product, label] of Object.entries(file.productNames ?? {})) {
    if (
      Object.hasOwn(Object.prototype, product) ||
      !assigned.has(product) ||
      typeof label !== 'string' ||
      !label.trim()
    )
      throw new Error('Niepoprawna nazwa produktu: ' + product);
    (route.productNames ??= {})[product] = label;
  }
  return { id, name: file.name, route };
}

export function storeFile(name: string, route: Route): StoreFile {
  return {
    name,
    ...(route.productNames && { productNames: { ...route.productNames } }),
    departments: route.sections.map((id) => ({
      id,
      name: departmentName(route, id),
      products: route.products[id] ?? [],
    })),
  };
}

// Przypisanie w wybranym sklepie ma pierwszeństwo przed kategorią z katalogu.
function fallbackSection(route: Route, key: Department): Department {
  if (route.sections.includes(key)) return key;
  const fallback = Object.hasOwn(departments, key) ? key : 'other';
  const label = labelKey(departmentName(route, fallback));
  return route.sections.find((id) => labelKey(departmentName(route, id)) === label) ?? fallback;
}

export function sectionFor(route: Route, id: string, fallback: Department): Department {
  const configured = route.sections.find((key) => route.products[key]?.includes(id));
  if (configured) return configured;
  return fallbackSection(route, fallback);
}

// Na zakupach pokazujemy tylko potrzebne pozycje, w edytorze całą trasę.
export function listRoute(saved: Route, items: Item[], full = false): Route {
  const wanted = new Map<Department, Set<string>>();
  for (const item of items) {
    const key = sectionFor(saved, item.id, item.department);
    if (!wanted.has(key)) wanted.set(key, new Set());
    wanted.get(key)!.add(item.id);
  }
  const route: Route = { sections: [], names: {}, products: {} };
  for (const key of availableSections(saved)) {
    const ids = wanted.get(key);
    if (!ids && !(full && saved.sections.includes(key))) continue;
    route.sections.push(key);
    route.names[key] = departmentName(saved, key);
    route.products[key] = [...new Set([...(saved.products[key] ?? []), ...(ids ?? [])])].filter(
      (id) => full || ids?.has(id),
    );
  }
  if (full && saved.productNames) route.productNames = { ...saved.productNames };
  return route;
}
