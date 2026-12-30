import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listRoute,
  addRouteProduct,
  editRouteProduct,
  removeRouteProduct,
  parseShop,
  storeFile,
  setDepartment,
  availableSections,
  moveProduct,
  removeDepartment,
  sectionFor,
} from '../src/data/route.ts';
import { createProductIndex } from '../src/data/products.ts';
import groceries from '../src/content/products.json' with { type: 'json' };
import config from '../src/data/stores/lidl-braniborska.json' with { type: 'json' };

const { groceryId, routeProductId } = createProductIndex(groceries);

function item(id) {
  return { id, name: groceries[id].name, amount: '1 szt.', department: groceries[id].department };
}

test('Konfiguracja sklepu zawiera jednoznaczne działy i identyfikatory produktów', () => {
  const shop = parseShop('lidl-braniborska', config);
  assert.equal(shop.name, 'Lidl - Braniborska');
  assert.ok(shop.route.sections.length);
  for (const section of config.departments)
    for (const id of section.products) {
      if (id.startsWith('extra:')) continue;
      assert.ok(Object.hasOwn(groceries, id));
      assert.equal(groceryId(groceries[id].name), id);
    }
  assert.deepEqual(storeFile(shop.name, listRoute(shop.route, [], true)), config);
});

test('Lista filtruje trasę, zachowuje kolejność w dziale i dodaje pozostałe działy na końcu', () => {
  const route = parseShop('test', {
    name: 'Test',
    departments: [
      { id: 'dairy', products: ['milk', 'cream', 'kefir'] },
      { id: 'eggs', products: ['eggs'] },
    ],
  }).route;
  const items = ['eggs', 'flour', 'kefir', 'milk'].map(item);
  assert.deepEqual(listRoute(route, items), {
    sections: ['dairy', 'eggs', 'pantry'],
    names: { dairy: 'Nabiał', eggs: 'Jajka', pantry: 'Spiżarnia' },
    products: { dairy: ['milk', 'kefir'], eggs: ['eggs'], pantry: ['flour'] },
  });
});

test('Eksport z częściowych zakupów odtwarza obie kolejności, w tym produkty spoza listy', () => {
  const fixture = {
    name: 'Lidl',
    departments: [
      { id: 'dairy', name: 'Nabiał', products: ['milk', 'cream', 'kefir'] },
      { id: 'vegetables', name: 'Warzywa', products: ['onion'] },
      { id: 'eggs', name: 'Jajka', products: ['eggs'] },
    ],
  };
  const shop = parseShop('lidl', fixture);
  const items = ['eggs', 'milk', 'kefir'].map(item);
  const draft = listRoute(shop.route, items, true);
  draft.sections.reverse();
  draft.products.dairy.reverse();
  const file = JSON.parse(JSON.stringify(storeFile(shop.name, draft)));
  const next = parseShop('lidl', file);
  assert.deepEqual(next.route, draft);
  assert.deepEqual(next.route.products.vegetables, shop.route.products.vegetables);
  assert.deepEqual(next.route.products.dairy, [...shop.route.products.dairy].reverse());
  assert.deepEqual(storeFile(shop.name, shop.route), fixture);
  assert.deepEqual(
    listRoute(next.route, items).sections,
    [...listRoute(shop.route, items).sections].reverse(),
  );
  assert.deepEqual(
    listRoute(next.route, items).products.dairy,
    [...listRoute(shop.route, items).products.dairy].reverse(),
  );
});
test('Nie można zdefiniować dwa razy tego samego działu ani miejsca produktu', () => {
  const section = { id: 'fruit', products: ['strawberries'] };
  assert.throws(() => parseShop('test', { name: 'Test', departments: [section, section] }));
  assert.throws(() =>
    parseShop('test', { name: 'Test', departments: [{ id: 'fruit', products: ['a', 'a'] }] }),
  );
  assert.throws(() =>
    parseShop('test', { name: 'Test', departments: [{ id: 'missing', products: [] }] }),
  );
});

test('Nowy dział i zmiana nazwy przechodzą przez JSON bez zmiany identyfikatora', () => {
  const original = parseShop('test', {
    name: 'Test',
    departments: [{ id: 'dairy', products: ['milk', 'kefir', 'cream'] }],
  }).route;
  const draft = listRoute(original, [], true);
  const key = setDepartment(draft, '  Napoje   roślinne ');
  assert.equal(draft.names[key], 'Napoje roślinne');
  assert.throws(() => setDepartment(draft, 'napoje roślinne'));
  assert.throws(() => setDepartment(draft, ' '));
  assert.throws(() => setDepartment(draft, 'NABIAŁ', key));
  moveProduct(draft, 'milk', 'dairy', key);
  setDepartment(draft, 'Mleko i napoje', key);
  setDepartment(draft, 'Pozostały nabiał', 'dairy');
  const loaded = parseShop('test', JSON.parse(JSON.stringify(storeFile('Test', draft)))).route;
  assert.deepEqual(loaded, draft);
  assert.deepEqual(loaded.products.dairy, ['kefir', 'cream']);
  assert.equal(sectionFor(loaded, 'milk', 'dairy'), key);
  assert.deepEqual(listRoute(loaded, [item('milk')]).sections, [key]);
  assert.deepEqual(original.products.dairy, ['milk', 'kefir', 'cream']);
  assert.equal(original.names.dairy, 'Nabiał');
  assert.equal(sectionFor(original, 'milk', 'dairy'), 'dairy');
});

test('Usunięcie działu przenosi zawartość w kolejności i nie gubi pozycji', () => {
  const draft = parseShop('test', {
    name: 'Test',
    departments: [
      { id: 'dairy', products: ['milk', 'kefir'] },
      { id: 'cheeses', products: ['cheese'] },
      { id: 'frozen', products: [] },
    ],
  }).route;
  assert.throws(() => removeDepartment(draft, 'dairy'));
  assert.throws(() => removeDepartment(draft, 'dairy', 'dairy'));
  removeDepartment(draft, 'frozen');
  removeDepartment(draft, 'dairy', 'cheeses');
  assert.deepEqual(draft.products.cheeses, ['cheese', 'milk', 'kefir']);
  assert.deepEqual(draft.sections, ['cheeses']);
  assert.throws(() => removeDepartment(draft, 'cheeses'));
  assert.deepEqual(listRoute(draft, [item('kefir'), item('milk')]).sections, ['cheeses']);
  assert.deepEqual(parseShop('test', storeFile('Test', draft)).route, draft);
});

test('Jeden produkt nie może być przypisany do dwóch działów w tym samym sklepie', () => {
  assert.throws(() =>
    parseShop('test', {
      name: 'Test',
      departments: [
        { id: 'dairy', products: ['milk'] },
        { id: 'drinks', products: ['milk'] },
      ],
    }),
  );
});

test('Nazwa wspólna z działem spoza trasy daje jedną opcję i prawidłowy eksport', () => {
  const route = parseShop('test', {
    name: 'Test',
    departments: [{ id: 'dairy', products: ['milk'] }],
  }).route;
  setDepartment(route, 'Napoje', 'dairy');
  assert.ok(!availableSections(route).includes('drinks'));
  const all = listRoute(
    route,
    [{ id: 'extra:woda', name: 'Woda', department: 'drinks', amount: '1 l' }],
    true,
  );
  assert.deepEqual(all.products.dairy, ['milk', 'extra:woda']);
  assert.deepEqual(parseShop('test', storeFile('Test', all)).route, all);
});

test('Dodanie do trasy zachowuje nazwę, kolejność i niezależność od koszyka', () => {
  const base = parseShop('test', {
    name: 'Test',
    departments: [
      { id: 'fruit', products: ['strawberries'] },
      { id: 'pantry', products: [] },
    ],
  }).route;
  const draft = listRoute(base, [], true);
  addRouteProduct(draft, 'fruit', 'extra:zolte sliwki', 'Żółte śliwki');
  addRouteProduct(draft, 'pantry', 'flour', 'Mąka');
  assert.throws(() => addRouteProduct(draft, 'pantry', 'extra:zolte sliwki', 'zolte sliwki'));
  assert.throws(() => addRouteProduct(draft, 'fruit', 'flour', 'Mąka'));
  assert.deepEqual(draft.products.fruit, ['strawberries', 'extra:zolte sliwki']);
  assert.deepEqual(listRoute(draft, []).sections, []);
  assert.deepEqual(base.products.fruit, ['strawberries']);
  const loaded = parseShop('test', JSON.parse(JSON.stringify(storeFile('Test', draft)))).route;
  assert.equal(loaded.productNames['extra:zolte sliwki'], 'Żółte śliwki');
  assert.deepEqual(listRoute(loaded, [], true), draft);
});

test('Edycja zmienia nazwę tylko w sklepie i zachowuje pozycję lub przenosi na koniec nowego działu', () => {
  const base = parseShop('test', {
    name: 'Test',
    departments: [
      { id: 'dairy', products: ['cream', 'milk', 'kefir'] },
      { id: 'drinks', products: ['extra:woda'] },
    ],
  }).route;
  const draft = structuredClone(base);
  editRouteProduct(draft, 'milk', 'dairy', 'dairy', 'Mleko 3,2%', 'Mleko');
  assert.deepEqual(draft.products.dairy, base.products.dairy);
  assert.equal(base.productNames, undefined);
  assert.equal(groceries.milk.name, 'Mleko');
  const next = parseShop('test', storeFile('Test', draft)).route;
  assert.equal(routeProductId(next, 'Mleko 3,2%'), 'milk');
  assert.equal(routeProductId(next, 'mleko'), 'milk');
  editRouteProduct(next, 'milk', 'dairy', 'drinks', 'Mleko', 'Mleko');
  assert.equal(next.productNames, undefined);
  assert.deepEqual(next.products.drinks, ['extra:woda', 'milk']);
  assert.deepEqual(next.products.dairy, ['cream', 'kefir']);
});

test('Usunięcie produktu z trasy usuwa jego nazwę z JSON i pozostawia produkt na zakupach', () => {
  const route = parseShop('test', {
    name: 'Test',
    departments: [
      { id: 'fruit', products: [] },
      { id: 'dairy', products: ['milk'] },
    ],
  }).route;
  addRouteProduct(route, 'fruit', 'extra:gruszki', 'Gruszki');
  editRouteProduct(route, 'extra:gruszki', 'fruit', 'fruit', 'Gruszki konferencje');
  assert.equal(routeProductId(route, 'gruszki konferencje'), 'extra:gruszki');
  assert.throws(() => editRouteProduct(route, 'milk', 'dairy', 'fruit', '  '));
  assert.throws(() => editRouteProduct(route, 'milk', 'dairy', 'fruit', 'Gruszki konferencje'));
  removeRouteProduct(route, 'fruit', 'extra:gruszki');
  removeRouteProduct(route, 'dairy', 'milk');
  const file = storeFile('Test', route);
  assert.equal(file.productNames, undefined);
  assert.ok(!JSON.stringify(file).includes('gruszki'));
  const restored = parseShop('test', file).route;
  assert.deepEqual(restored.products, { fruit: [], dairy: [] });
  assert.deepEqual(listRoute(restored, [item('milk')]).products.dairy, ['milk']);
});
