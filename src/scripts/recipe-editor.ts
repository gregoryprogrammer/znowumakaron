import { groceries, recipes } from './catalog';
import { downloadJson } from './download';
import { modal, view, panel } from './state';
import { ingredientName, quantity, validSlug, validateIngredients } from '../data/recipes';
import { parseAmount, recipeFile, slugFromTitle, type RecipeFile } from '../data/recipe-editor';

const form = document.querySelector<HTMLFormElement>('#recipe-form')!;
const field = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
const slug = field('slug');
const title = field('title');
const original = form.dataset.original;
let autoName = !original;
let dirty = false;

title.oninput = () => {
  if (autoName) slug.value = slugFromTitle(title.value);
  slug.setCustomValidity('');
  document.querySelector('.editor .subtitle')!.textContent =
    title.value.trim() || 'Co dziś gotujemy?';
};
slug.oninput = () => {
  autoName = !slug.value;
};
form.addEventListener('input', (event) => {
  dirty = true;
  (event.target as HTMLInputElement).setCustomValidity('');
});
window.addEventListener('beforeunload', (event) => {
  if (!dirty) return;
  event.preventDefault();
});
document.getElementById('cancel-edit')!.onclick = (event) => {
  if (dirty && !confirm('Odrzucić zmiany w przepisie?')) event.preventDefault();
  else dirty = false;
};

function clone(id: string) {
  const template = document.getElementById(id) as HTMLTemplateElement;
  return template.content.firstElementChild!.cloneNode(true) as HTMLElement;
}

function ingredientRow(row: HTMLElement, item: Partial<RecipeFile['ingredients'][number]>) {
  const product = row.querySelector('select')!;
  const amount = row.querySelector<HTMLInputElement>('[name=amount]')!;
  const alternative = row.querySelector<HTMLInputElement>('[name=alternative]')!;
  product.value = item.product ?? '';
  alternative.value = item.alternative ?? '';
  row.querySelector('details')!.open = !!item.alternative;
  amount.value = String(item.amount ?? '').replace('.', ',');
  function updateUnit(descriptive: boolean) {
    const unit = groceries[product.value]?.unit ?? '';
    amount.readOnly = descriptive;
    amount.style.setProperty('--unit-space', unit.length + 2.4 + 'ch');
    amount.required = !descriptive;
    amount.placeholder = descriptive ? unit : '0';
    amount.nextElementSibling!.textContent = descriptive ? '' : unit;
    if (descriptive) amount.value = '';
    amount.setCustomValidity('');
  }
  updateUnit(item.amount === null);
  product.onchange = () => {
    const unit = groceries[product.value]?.unit;
    updateUnit(unit === 'odrobina' || unit === 'do smaku');
  };
}

function stepRow(row: HTMLElement, step: Partial<RecipeFile['steps'][number]>) {
  row.querySelector('input')!.value = step.title ?? '';
  row.querySelector('textarea')!.value = step.text ?? '';
}

function setupRows<T>(
  id: string,
  label: string,
  init: (row: HTMLElement, value: Partial<T>) => void,
) {
  const list = document.getElementById(id)!;
  const add = form.querySelector<HTMLButtonElement>(`[data-add-row="${id}"]`)!;
  function refresh() {
    const rows = Array.from(list.children);
    rows.forEach((row, i) => {
      const name = label + ' ' + (i + 1);
      row.setAttribute('aria-label', name);
      const number = row.querySelector('.step-number');
      if (number) number.textContent = name;
      for (const button of row.querySelectorAll('button')) {
        button.setAttribute('aria-label', button.title + ' – ' + name);
        button.disabled =
          button.dataset.action === 'up'
            ? i === 0
            : button.dataset.action === 'down'
              ? i === rows.length - 1
              : rows.length === 1;
      }
    });
  }
  function append(value: Partial<T>) {
    const row = clone(id + '-row');
    init(row, value);
    row.append(clone('row-tools'));
    list.append(row);
    return row;
  }
  for (const value of JSON.parse(list.dataset.rows!)) append(value);
  refresh();
  add.onclick = () => {
    dirty = true;
    const row = append({});
    refresh();
    row.querySelector<HTMLElement>('select,input')!.focus();
  };
  list.onclick = (event) => {
    const button = (event.target as Element).closest('button');
    if (!button || button.disabled) return;
    const row = button.closest<HTMLElement>('.edit-row')!;
    const next = row.nextElementSibling;
    const prev = row.previousElementSibling;
    dirty = true;
    if (button.dataset.action === 'remove') row.remove();
    else if (button.dataset.action === 'up') list.insertBefore(row, prev);
    else list.insertBefore(next!, row);
    refresh();
    const target = row.isConnected ? row : (next ?? prev)!;
    if (row.isConnected && !button.disabled) button.focus();
    else target.querySelector<HTMLElement>('select,input')!.focus();
  };
}
setupRows('ingredients', 'Składnik', ingredientRow);
setupRows('steps', 'Krok', stepRow);

function validate() {
  const selected = new Set<string>();
  for (const input of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input[required], textarea[required]',
  )) {
    input.setCustomValidity(input.value.trim() ? '' : 'Uzupełnij to pole.');
  }
  if (!original) {
    if (!validSlug(slug.value))
      slug.setCustomValidity('Użyj małych liter a–z, cyfr i pojedynczych łączników.');
    else if (recipes.some((recipe) => recipe.slug === slug.value))
      slug.setCustomValidity('Ten plik już istnieje. Wybierz inną nazwę.');
  }
  for (const row of form.querySelectorAll('#ingredients .edit-row')) {
    const product = row.querySelector('select')!;
    product.setCustomValidity(
      selected.has(product.value) ? 'Ten produkt jest już w składnikach.' : '',
    );
    if (product.value) selected.add(product.value);
    const amount = row.querySelector<HTMLInputElement>('[name=amount]')!;
    if (!amount.readOnly && !parseAmount(amount.value))
      amount.setCustomValidity('Wpisz dodatnią ilość, np. 0,5.');
  }
  return form.reportValidity();
}

function showRecipe(dish: RecipeFile, filename: string, exported: boolean) {
  modal(exported ? 'Wyeksportowano JSON' : dish.title);
  function line(tag: string, text: string) {
    const el = document.createElement(tag);
    el.textContent = text;
    view.append(el);
  }
  if (exported) {
    line('p', 'Umieść plik w repozytorium i opublikuj zmiany.');
    line('code', 'src/content/recipes/' + filename);
    line('h3', dish.title);
  }
  const preview = recipes.find((recipe) => recipe.slug === original);
  if (preview && dish.image) {
    const plate = new Image(120, 120);
    plate.src = preview.image;
    plate.alt = dish.alt ?? dish.title;
    view.append(plate);
  }
  line(
    'p',
    [
      dish.meal,
      dish.difficulty,
      dish.author === 'wspólny' ? 'Sandra i Grzegorz' : dish.author,
    ].join(' · '),
  );
  line('p', dish.description);
  line('h3', 'Składniki');
  line('p', '1× to ' + dish.baseYield);
  for (const item of dish.ingredients) {
    line(
      'p',
      ingredientName(item.product, groceries, [dish]) +
        ' – ' +
        quantity(groceries[item.product], item.amount),
    );
  }
  if (dish.note) line('p', dish.note);
  dish.steps.forEach((step, i) => {
    line('h3', i + 1 + '. ' + step.title);
    line('p', step.text);
  });
  if (dish.related) line('p', 'Spróbuj też ' + recipes.find((r) => r.slug === dish.related)?.title);
  const close = document.createElement('button');
  close.className = 'solid';
  close.textContent = 'Wróć do edycji';
  close.onclick = () => panel.close();
  view.append(close);
  panel.scrollTop = 0;
}

// Walidujemy ponownie po każdej zmianie kolejności, również po usunięciu duplikatu.
form.noValidate = true;
form.onsubmit = (event) => {
  event.preventDefault();
  if (!validate()) return;
  const { image, alt } = form.dataset;
  const dish = recipeFile(new FormData(form), { image, alt });
  validateIngredients(slug.value, dish.ingredients, groceries);
  const filename = (original ?? slug.value) + '.json';
  const exporting = (event.submitter as HTMLButtonElement)?.value === 'export';
  if (exporting) {
    downloadJson(filename, dish);
    dirty = false;
  }
  showRecipe(dish, filename, exporting);
};
