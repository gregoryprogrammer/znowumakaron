import cottage from '../assets/pankejki-z-serkiem.webp';
import milk from '../assets/pankejki-na-mleku.webp';

export const products = {
  eggs: { name: 'Jajka', unit: 'szt.' },
  flour: { name: 'Mąka', unit: 'g' },
  powder: { name: 'Proszek do pieczenia', unit: 'łyżeczki' },
  cheese: { name: 'Serek wiejski', unit: 'g' },
  kefir: { name: 'Kefir', unit: 'g' },
  milk: { name: 'Mleko', unit: 'g' },
  butter: { name: 'Masło', unit: 'odrobina' },
};

export type Product = keyof typeof products;
export type Amounts = Partial<Record<Product, number | null>>;
export type Step = { title: string; text: string };

export function quantity(id: Product, amount: number | null, factor = 1) {
  if (amount === null) return products[id].unit;
  const n = amount * factor;
  if (id === 'powder') {
    const fraction = n % 1 ? '½' : '';
    const value = (Math.floor(n) || '') + fraction;
    const unit = n === 1 ? 'łyżeczka' : n % 1 || n < 5 ? 'łyżeczki' : 'łyżeczek';
    return value + ' ' + unit;
  }
  return n.toLocaleString('pl-PL') + ' ' + products[id].unit;
}

function pancakeSteps(liquid: 'kefiru' | 'mleka'): Step[] {
  return [
    {
      title: 'Wymieszaj składniki',
      text:
        'Najłatwiej zacząć od jajek. Wbij je do miski, wsyp mąkę i proszek do pieczenia. Wymieszaj, a potem ' +
        (liquid === 'kefiru'
          ? 'dodaj serek wiejski i kefir. Jeśli nie masz kefiru, zastąp go wodą gazowaną. Jeszcze raz dokładnie wymieszaj.'
          : 'wlej mleko i jeszcze raz dokładnie wymieszaj.'),
    },
    {
      title: 'Zrób próbę łyżki',
      text:
        'Nabierz trochę ciasta i przechyl łyżkę. Ciasto powinno spływać z łyżki. Na łyżce ma zostać tyle ciasta, żeby całkowicie zakrywało jej powierzchnię. Jeśli masa jest za rzadka, dosyp trochę mąki. Jeśli za gęsta, dolej odrobinę ' +
        (liquid === 'kefiru' ? 'kefiru lub wody gazowanej.' : 'mleka.'),
    },
    {
      title: 'Nałóż cztery „plamki”',
      text: 'Rozgrzej patelnię i tylko lekko muśnij ją masłem. Nałóż cztery „plamki” ciasta, zostawiając między nimi trochę miejsca. Jedna łyżka masy to jeden pankejk.',
    },
    {
      title: 'Poczekaj, aż zmatowieją',
      text: 'Kiedy powierzchnia pankejków zmatowieje, obróć je na drugą stronę. Smaż jeszcze tyle samo czasu i zsuń na talerz. Tak samo usmaż resztę ciasta.',
    },
    {
      title: 'Podaj po swojemu',
      text: 'Grzegorz najbardziej lubi pankejki z syropem klonowym, a Sandra ze smażonymi owocami.',
    },
  ];
}

const pancakeYield = 'około 7 pankejków na śniadanie dla dwóch osób.';

interface Recipe {
  baseYield: string;
  author: 'wspólny';
  slug: string;
  title: string;
  image: ImageMetadata;
  alt: string;
  ingredients: Amounts;
  alternatives?: Partial<Record<Product, string>>;
  steps: Step[];
}

// Na wspólnej liście zamiennik musi pasować do wszystkich dań z tym składnikiem.
export function ingredientName(id: Product, dishes: Recipe[]) {
  const sources = dishes.filter((recipe) => id in recipe.ingredients);
  const alternative = sources[0]?.alternatives?.[id];
  const name = products[id].name;
  return alternative && sources.every((recipe) => recipe.alternatives?.[id] === alternative)
    ? `${name} lub ${alternative}`
    : name;
}

export const recipes: Recipe[] = [
  {
    author: 'wspólny',
    baseYield: pancakeYield,
    slug: 'pankejki-z-serkiem-wiejskim',
    title: 'Pankejki z\u00a0serkiem wiejskim',
    image: cottage,
    alt: 'Siedem pankejków z serkiem wiejskim i smażonymi owocami na talerzu z czerwoną obwódką.',
    ingredients: { eggs: 2, flour: 80, powder: 0.5, cheese: 200, kefir: 30, butter: null },
    alternatives: { kefir: 'woda gazowana' },
    steps: pancakeSteps('kefiru'),
  },
  {
    author: 'wspólny',
    baseYield: pancakeYield,
    slug: 'pankejki-na-mleku',
    title: 'Pankejki na\u00a0mleku',
    image: milk,
    alt: 'Siedem pankejków na mleku polanych syropem klonowym na talerzu z zieloną obwódką.',
    ingredients: { eggs: 2, flour: 50, powder: 0.5, milk: 100, butter: null },
    steps: pancakeSteps('mleka'),
  },
];

export function recipeUrl(slug: string) {
  return import.meta.env.BASE_URL.replace(/\/$/, '') + '/przepisy/' + slug + '/';
}
