import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createProductIndex } from '../src/data/products.ts';
import { ingredientName, quantity, validateIngredients } from '../src/data/recipes.ts';
import products from '../src/content/products.json' with { type: 'json' };
import cottage from '../src/content/recipes/pankejki-z-serkiem-wiejskim.json' with { type: 'json' };
import milk from '../src/content/recipes/pankejki-na-mleku.json' with { type: 'json' };

test('Składniki obu przepisów korzystają ze wspólnego katalogu produktów', () => {
  for (const recipe of [cottage, milk]) {
    validateIngredients(recipe.title, recipe.ingredients, products);
  }
  assert.equal(ingredientName('kefir', products, [cottage, milk]), 'Kefir lub woda gazowana');
  const required = { ingredients: [{ product: 'kefir', amount: 10 }] };
  assert.equal(ingredientName('kefir', products, [cottage, required]), 'Kefir');
});

test('Mnożnik przelicza ilości liczbowe i pozostawia opisowe bez zmian', () => {
  assert.equal(quantity(products.powder, 0.5), '½ łyżeczki');
  assert.equal(quantity(products.powder, 0.5, 2), '1 łyżeczka');
  assert.equal(quantity(products.powder, 0.5, 3), '1½ łyżeczki');
  assert.equal(quantity(products.butter, null, 3), 'odrobina');
  assert.equal(quantity(products.flour, 80, 2), '160 g');
});

test('Przepis odrzuca brakujący produkt, brak jednostki i powtórzony składnik', () => {
  const check = (...ids) =>
    validateIngredients(
      'test',
      ids.map((product) => ({ product, amount: 1 })),
      {
        milk: products.milk,
        water: { name: 'Woda', department: 'drinks' },
      },
    );
  assert.throws(() => check('missing'), /nieznany produkt missing/);
  assert.throws(() => check('water'), /brak jednostki dla water/);
  assert.throws(() => check('milk', 'milk'), /powtórzony produkt milk/);
});

test('Podpowiedzi rozróżniają produkty po znormalizowanej nazwie', () => {
  assert.equal(createProductIndex(products).groceryId('  MAKA '), 'flour');
  assert.throws(
    () => createProductIndex({ ...products, duplicate: { name: 'Maka', department: 'pantry' } }),
    /Powtórzona nazwa/,
  );
});

test('Zakupy zachowują jednostki i odróżniają warianty produktów', () => {
  const { groceryId } = createProductIndex(products);
  const product = (name) => products[groceryId(name)];
  assert.equal(product('jablka').unit, 'kg');
  assert.equal(product('Croissant maślany').unit, 'szt.');
  assert.equal(product('Jaja ekologiczne').unit, 'op.');
  assert.equal(product('Maliny świeże').department, 'fruit');
  assert.equal(product('Maliny mrożone').department, 'frozen');
  assert.notDeepEqual(product('Tofu naturalne').tile, product('tofu wedzone').tile);
  assert.notDeepEqual(product('Skyr naturalny').tile, product('Skyr waniliowy').tile);
});

test('Pola ilustracji wskazują istniejące arkusze zakupów', () => {
  for (const { name, tile } of Object.values(products)) {
    if (!Array.isArray(tile)) continue;
    const [sheet, position] = tile;
    assert.ok(existsSync(new URL(`../src/assets/zakupy/${sheet}.webp`, import.meta.url)), name);
    assert.ok(Number.isInteger(position) && position >= 0 && position < 36, name);
  }
});
