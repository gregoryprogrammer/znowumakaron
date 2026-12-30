import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, recipeFile, slugFromTitle } from '../src/data/recipe-editor.ts';
import { mealTypes, quantity, validSlug } from '../src/data/recipes.ts';
import products from '../src/content/products.json' with { type: 'json' };
import cottage from '../src/content/recipes/pankejki-z-serkiem-wiejskim.json' with { type: 'json' };
import milk from '../src/content/recipes/pankejki-na-mleku.json' with { type: 'json' };

test('Nazwa pliku z polskiego tytułu nadaje się do adresu strony', () => {
  const slug = slugFromTitle('  Żółty ser   & świeża bazylia! ');
  assert.equal(slug, 'zolty-ser-swieza-bazylia');
  assert.equal(validSlug(slug), true);
  for (const invalid of ['constructor', '../danie', 'a--b', 'zupa.json', slugFromTitle('?!')])
    assert.equal(validSlug(invalid), false);
});

test('Ilości przyjmują polski przecinek i kropkę, odrzucają zera i błędne wartości', () => {
  for (const text of ['0.5', '0,5', ' ,5 ']) assert.equal(parseAmount(text), 0.5);
  for (const text of ['0', '-1', '', '1/2', '1,2.3', 'Infinity', '1g'])
    assert.ok(Number.isNaN(parseAmount(text)));
  assert.equal(quantity(products.garlic, 1), '1 ząbek');
  assert.equal(quantity(products.garlic, 1, 2), '2 ząbki');
  assert.equal(quantity(products.garlic, 1, 5), '5 ząbków');
});

for (const recipe of [cottage, milk]) {
  test('Eksport zachowuje wszystkie dane przepisu ' + recipe.title, () => {
    const data = new FormData();
    for (const [key, val] of Object.entries(recipe)) {
      if (!Array.isArray(val)) data.set(key, String(val));
    }
    data.delete('image');
    data.delete('alt');
    data.set('slug', 'nazwa-pliku');
    for (const item of recipe.ingredients) {
      data.append('product', item.product);
      data.append('amount', String(item.amount ?? '').replace('.', ','));
      data.append('alternative', item.alternative ?? '');
    }
    for (const step of recipe.steps) {
      data.append('stepTitle', step.title);
      data.append('stepText', step.text);
    }
    assert.deepEqual(recipeFile(data, { image: recipe.image, alt: recipe.alt }), recipe);
    data.set('note', '   ');
    data.set('related', '');
    const next = recipeFile(data);
    for (const field of ['note', 'related', 'slug', 'image', 'alt'])
      assert.equal(Object.hasOwn(next, field), false);
  });
}

test('Edytor przyjmuje wyłącznie cztery rodzaje posiłku', () => {
  const data = new FormData();
  assert.deepEqual(mealTypes, ['Śniadanie', 'Obiad', 'Kolacja', 'Uniwersalny']);
  for (const meal of mealTypes) {
    data.set('meal', meal);
    assert.equal(recipeFile(data).meal, meal);
  }
  data.set('meal', 'Deser');
  assert.throws(() => recipeFile(data), /rodzaj posiłku/);
});
