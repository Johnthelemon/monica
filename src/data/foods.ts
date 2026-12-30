import type { Aisle, Allergen, Food, FoodCategory } from './types';

/*
 * Curated food database. Nutrients per 100 g (raw unless stated), rounded,
 * based on USDA FoodData Central reference values.
 * Columns: kcal, protein, carbs, fat, fiber.
 */

type Extra = Partial<Pick<Food, 'pieceGrams' | 'tbspGrams' | 'tspGrams' | 'density' | 'alternatives' | 'alternativeNote' | 'icon'>> & {
  allergens?: Allergen[];
};

function f(
  id: string,
  name: string,
  category: FoodCategory,
  aisle: Aisle,
  [kcal, protein, carbs, fat, fiber]: [number, number, number, number, number],
  extra: Extra = {},
): Food {
  const { allergens = [], ...rest } = extra;
  return { id, name, category, aisle, per100g: { kcal, protein, carbs, fat, fiber }, allergens, ...rest };
}

const OIL = { density: 0.92, tbspGrams: 13, tspGrams: 4.5 };

export const FOODS: Food[] = [
  // Gemüse
  f('karotte', 'Karotte', 'vegetable', 'produce', [41, 0.9, 9.6, 0.2, 2.8], { pieceGrams: 70, icon: 'karotte' }),
  f('zwiebel', 'Zwiebel', 'vegetable', 'produce', [40, 1.1, 9.3, 0.1, 1.7], { pieceGrams: 80, icon: 'zwiebel' }),
  f('rote-zwiebel', 'Rote Zwiebel', 'vegetable', 'produce', [40, 1.1, 9.3, 0.1, 1.7], { pieceGrams: 80 }),
  f('knoblauch', 'Knoblauch', 'vegetable', 'produce', [149, 6.4, 33, 0.5, 2.1], { pieceGrams: 4 }),
  f('champignons', 'Champignons', 'vegetable', 'produce', [22, 3.1, 3.3, 0.3, 1], { pieceGrams: 15, icon: 'pilz' }),
  f('paprika', 'Paprika', 'vegetable', 'produce', [31, 1, 6, 0.3, 2.1], { pieceGrams: 160, icon: 'paprika' }),
  f('tomate', 'Tomate', 'vegetable', 'produce', [18, 0.9, 3.9, 0.2, 1.2], { pieceGrams: 100, icon: 'tomate' }),
  f('kirschtomaten', 'Kirschtomaten', 'vegetable', 'produce', [18, 0.9, 3.9, 0.2, 1.2], { pieceGrams: 15, icon: 'tomate' }),
  f('zucchini', 'Zucchini', 'vegetable', 'produce', [17, 1.2, 3.1, 0.3, 1], { pieceGrams: 250, icon: 'zucchini' }),
  f('kartoffel', 'Kartoffel', 'vegetable', 'produce', [77, 2, 17, 0.1, 2.2], { pieceGrams: 150 }),
  f('suesskartoffel', 'Süßkartoffel', 'vegetable', 'produce', [86, 1.6, 20, 0.1, 3], { pieceGrams: 250 }),
  f('brokkoli', 'Brokkoli', 'vegetable', 'produce', [34, 2.8, 6.6, 0.4, 2.6], { pieceGrams: 400 }),
  f('blumenkohl', 'Blumenkohl', 'vegetable', 'produce', [25, 1.9, 5, 0.3, 2], { pieceGrams: 600 }),
  f('spinat', 'Spinat', 'vegetable', 'produce', [23, 2.9, 3.6, 0.4, 2.2]),
  f('lauch', 'Lauch', 'vegetable', 'produce', [61, 1.5, 14, 0.3, 1.8], { pieceGrams: 200 }),
  f('staudensellerie', 'Staudensellerie', 'vegetable', 'produce', [16, 0.7, 3, 0.2, 1.6], { pieceGrams: 40, allergens: ['celery'] }),
  f('knollensellerie', 'Knollensellerie', 'vegetable', 'produce', [42, 1.5, 9.2, 0.3, 1.8], { pieceGrams: 500, allergens: ['celery'] }),
  f('gurke', 'Gurke', 'vegetable', 'produce', [15, 0.7, 3.6, 0.1, 0.5], { pieceGrams: 400 }),
  f('kopfsalat', 'Kopfsalat', 'vegetable', 'produce', [15, 1.4, 2.9, 0.2, 1.3], { pieceGrams: 300 }),
  f('aubergine', 'Aubergine', 'vegetable', 'produce', [25, 1, 5.9, 0.2, 3], { pieceGrams: 300 }),
  f('kuerbis', 'Hokkaido-Kürbis', 'vegetable', 'produce', [26, 1, 6.5, 0.1, 0.5], { pieceGrams: 1000 }),
  f('erbsen', 'Erbsen (TK)', 'vegetable', 'frozen', [81, 5.4, 14, 0.4, 5.1]),
  f('mais', 'Mais', 'vegetable', 'dry', [86, 3.3, 19, 1.4, 2]),
  f('rotkohl', 'Rotkohl', 'vegetable', 'produce', [31, 1.4, 7.4, 0.2, 2.1], { pieceGrams: 1000 }),
  f('weisskohl', 'Weißkohl', 'vegetable', 'produce', [25, 1.3, 5.8, 0.1, 2.5], { pieceGrams: 1000 }),
  f('fruehlingszwiebel', 'Frühlingszwiebel', 'vegetable', 'produce', [32, 1.8, 7.3, 0.2, 2.6], { pieceGrams: 15 }),
  f('radieschen', 'Radieschen', 'vegetable', 'produce', [16, 0.7, 3.4, 0.1, 1.6], { pieceGrams: 10 }),
  f('rote-bete', 'Rote Bete', 'vegetable', 'produce', [43, 1.6, 9.6, 0.2, 2.8], { pieceGrams: 150 }),

  // Obst
  f('apfel', 'Apfel', 'fruit', 'produce', [52, 0.3, 14, 0.2, 2.4], { pieceGrams: 180 }),
  f('banane', 'Banane', 'fruit', 'produce', [89, 1.1, 23, 0.3, 2.6], { pieceGrams: 120 }),
  f('zitrone', 'Zitrone', 'fruit', 'produce', [29, 1.1, 9.3, 0.3, 2.8], { pieceGrams: 100 }),
  f('zitronensaft', 'Zitronensaft', 'fruit', 'produce', [22, 0.4, 6.9, 0.2, 0.3]),
  f('orange', 'Orange', 'fruit', 'produce', [47, 0.9, 12, 0.1, 2.4], { pieceGrams: 180 }),
  f('birne', 'Birne', 'fruit', 'produce', [57, 0.4, 15, 0.1, 3.1], { pieceGrams: 180 }),
  f('erdbeeren', 'Erdbeeren', 'fruit', 'produce', [32, 0.7, 7.7, 0.3, 2], { pieceGrams: 15 }),
  f('heidelbeeren', 'Heidelbeeren', 'fruit', 'produce', [57, 0.7, 14.5, 0.3, 2.4]),
  f('rosinen', 'Rosinen', 'fruit', 'dry', [299, 3.1, 79, 0.5, 3.7], { allergens: ['sulphites'] }),

  // Fleisch
  f('haehnchenbrust', 'Hähnchenbrust', 'meat', 'meat', [120, 22.5, 0, 2.6, 0], { pieceGrams: 150 }),
  f('rinderhack', 'Rinderhack', 'meat', 'meat', [254, 17, 0, 20, 0]),
  f('hackfleisch-gemischt', 'Hackfleisch gemischt', 'meat', 'meat', [260, 17, 0, 21, 0]),
  f('rindergulasch', 'Rindergulasch', 'meat', 'meat', [180, 19, 0, 11, 0]),
  f('schweineschnitzel', 'Schweineschnitzel', 'meat', 'meat', [143, 21, 0, 6, 0], { pieceGrams: 150 }),
  f('schweinefilet', 'Schweinefilet', 'meat', 'meat', [120, 21, 0, 3.5, 0], { pieceGrams: 400 }),
  f('speck', 'Speckwürfel', 'meat', 'meat', [417, 13, 1.4, 40, 0]),
  f('wiener', 'Wiener Würstchen', 'meat', 'meat', [280, 12, 1, 25, 0], { pieceGrams: 50 }),

  // Fisch
  f('lachs', 'Lachsfilet', 'fish', 'meat', [208, 20, 0, 13, 0], { pieceGrams: 125, allergens: ['fish'] }),
  f('kabeljau', 'Kabeljau', 'fish', 'meat', [82, 18, 0, 0.7, 0], { pieceGrams: 125, allergens: ['fish'] }),
  f('thunfisch', 'Thunfisch (Dose, in Wasser)', 'fish', 'dry', [116, 26, 0, 0.8, 0], { allergens: ['fish'] }),
  f('garnelen', 'Garnelen', 'fish', 'frozen', [85, 20, 0, 0.5, 0], { allergens: ['crustaceans'] }),

  // Milchprodukte & Eier
  f('milch', 'Milch 3,5 %', 'dairy', 'dairy', [64, 3.3, 4.8, 3.5, 0], { density: 1.03, allergens: ['milk'], alternatives: ['hafermilch'] }),
  f('hafermilch', 'Hafermilch', 'dairy', 'dairy', [46, 1, 6.6, 1.5, 0.8], { density: 1.03, allergens: ['gluten'] }),
  f('butter', 'Butter', 'dairy', 'dairy', [717, 0.9, 0.1, 81, 0], { tbspGrams: 15, tspGrams: 5, allergens: ['milk'], alternatives: ['margarine', 'olivenoel'], icon: 'butter' }),
  f('margarine', 'Pflanzenmargarine', 'dairy', 'dairy', [720, 0.2, 0.4, 80, 0], { tbspGrams: 15, tspGrams: 5 }),
  f('sahne', 'Schlagsahne 30 %', 'dairy', 'dairy', [292, 2.4, 3.2, 30, 0], { allergens: ['milk'], alternatives: ['hafer-cuisine'] }),
  f('hafer-cuisine', 'Hafer-Kochcreme', 'dairy', 'dairy', [150, 1, 6, 13, 0.8], { allergens: ['gluten'] }),
  f('saure-sahne', 'Saure Sahne 10 %', 'dairy', 'dairy', [117, 3, 4, 10, 0], { tbspGrams: 15, allergens: ['milk'] }),
  f('schmand', 'Schmand 24 %', 'dairy', 'dairy', [240, 2.5, 3.5, 24, 0], { tbspGrams: 15, allergens: ['milk'] }),
  f('creme-fraiche', 'Crème fraîche', 'dairy', 'dairy', [292, 2.4, 2.8, 30, 0], { tbspGrams: 15, allergens: ['milk'], alternatives: ['hafer-cuisine'] }),
  f('joghurt', 'Naturjoghurt 3,5 %', 'dairy', 'dairy', [61, 3.5, 4.7, 3.3, 0], { tbspGrams: 15, allergens: ['milk'] }),
  f('magerquark', 'Magerquark', 'dairy', 'dairy', [67, 12, 4, 0.2, 0], { tbspGrams: 20, allergens: ['milk'] }),
  f('frischkaese', 'Frischkäse', 'dairy', 'dairy', [342, 6, 4, 34, 0], { tbspGrams: 15, allergens: ['milk'] }),
  f('mozzarella', 'Mozzarella', 'dairy', 'dairy', [254, 18, 1, 20, 0], { pieceGrams: 125, allergens: ['milk'] }),
  f('parmesan', 'Parmesan', 'dairy', 'dairy', [392, 36, 3.2, 26, 0], { tbspGrams: 6, allergens: ['milk'] }),
  f('bergkaese', 'Bergkäse (gerieben)', 'dairy', 'dairy', [380, 29, 0, 30, 0], { allergens: ['milk'] }),
  f('gouda', 'Gouda', 'dairy', 'dairy', [356, 25, 2.2, 27, 0], { allergens: ['milk'] }),
  f('feta', 'Feta', 'dairy', 'dairy', [264, 14, 4, 21, 0], { pieceGrams: 200, allergens: ['milk'] }),
  f('ei', 'Ei (Größe M)', 'dairy', 'dairy', [143, 12.6, 0.7, 9.5, 0], {
    pieceGrams: 55,
    allergens: ['eggs'],
    alternativeNote: 'Pro Ei: 1 EL geschrotete Leinsamen + 3 EL Wasser, 5 Minuten quellen lassen.',
  }),

  // Getreide, Backen, Teigwaren
  f('weizenmehl', 'Weizenmehl Type 405', 'grain', 'dry', [364, 10.3, 76, 1, 2.7], { tbspGrams: 10, tspGrams: 3, allergens: ['gluten'], alternatives: ['glutenfreies-mehl'] }),
  f('vollkornmehl', 'Weizenvollkornmehl', 'grain', 'dry', [340, 13, 72, 2.5, 10.7], { tbspGrams: 10, allergens: ['gluten'], alternatives: ['glutenfreies-mehl'] }),
  f('glutenfreies-mehl', 'Glutenfreie Mehlmischung', 'grain', 'dry', [350, 6, 78, 1.5, 3], { tbspGrams: 10 }),
  f('nudeln', 'Nudeln (trocken)', 'grain', 'dry', [371, 13, 75, 1.5, 3.2], { allergens: ['gluten'], alternatives: ['reisnudeln'] }),
  f('reisnudeln', 'Reisnudeln', 'grain', 'dry', [364, 6, 80, 0.6, 1.6]),
  f('reis', 'Reis (roh)', 'grain', 'dry', [365, 7.1, 80, 0.7, 1.3]),
  f('haferflocken', 'Haferflocken', 'grain', 'dry', [379, 13, 68, 6.5, 10], { tbspGrams: 8, allergens: ['gluten'] }),
  f('semmelbroesel', 'Semmelbrösel', 'grain', 'dry', [395, 13, 72, 5.3, 4.5], { tbspGrams: 8, allergens: ['gluten'] }),
  f('mischbrot', 'Mischbrot', 'grain', 'bakery', [216, 6.6, 43, 1.2, 5.5], { pieceGrams: 50, allergens: ['gluten'] }),
  f('toast', 'Toastbrot', 'grain', 'bakery', [265, 9, 49, 3.2, 2.7], { pieceGrams: 25, allergens: ['gluten'] }),
  f('couscous', 'Couscous', 'grain', 'dry', [376, 12.8, 77, 0.6, 5], { allergens: ['gluten'] }),
  f('zucker', 'Zucker', 'pantry', 'dry', [387, 0, 100, 0, 0], { tbspGrams: 15, tspGrams: 5 }),
  f('puderzucker', 'Puderzucker', 'pantry', 'dry', [389, 0, 100, 0, 0], { tbspGrams: 8, tspGrams: 3 }),
  f('brauner-zucker', 'Brauner Zucker', 'pantry', 'dry', [380, 0.1, 98, 0, 0], { tbspGrams: 15, tspGrams: 5 }),
  f('vanillezucker', 'Vanillezucker', 'pantry', 'dry', [400, 0, 100, 0, 0], { pieceGrams: 8, tspGrams: 4 }),
  f('backpulver', 'Backpulver', 'pantry', 'dry', [53, 0, 28, 0, 0], { pieceGrams: 15, tspGrams: 4 }),
  f('hefe', 'Frische Hefe', 'pantry', 'dairy', [105, 8.4, 18, 1.9, 8], { pieceGrams: 42 }),
  f('kakao', 'Backkakao', 'pantry', 'dry', [228, 19.6, 58, 13.7, 37], { tbspGrams: 7 }),
  f('zartbitterschokolade', 'Zartbitterschokolade', 'pantry', 'dry', [598, 7.8, 46, 43, 11], { pieceGrams: 100 }),

  // Hülsenfrüchte & Konserven
  f('linsen', 'Linsen (getrocknet)', 'legume', 'dry', [352, 24.6, 63, 1.1, 10.7]),
  f('kichererbsen', 'Kichererbsen (Dose, abgetropft)', 'legume', 'dry', [139, 7, 22, 2.6, 6]),
  f('kidneybohnen', 'Kidneybohnen (Dose, abgetropft)', 'legume', 'dry', [127, 8.7, 22.8, 0.5, 6.4]),
  f('tomaten-passiert', 'Passierte Tomaten', 'pantry', 'dry', [36, 1.6, 7, 0.2, 1.5]),
  f('tomatenmark', 'Tomatenmark', 'pantry', 'dry', [82, 4.3, 19, 0.5, 4.1], { tbspGrams: 16, tspGrams: 5 }),
  f('gemuesebruehe', 'Gemüsebrühe (zubereitet)', 'pantry', 'dry', [6, 0.2, 1, 0.1, 0], {
    allergens: ['celery'],
    alternativeNote: 'Selleriefreie Gemüsebrühe verwenden (steht auf der Packung).',
  }),
  f('kokosmilch', 'Kokosmilch', 'pantry', 'dry', [197, 2, 2.8, 21, 0]),

  // Öle, Gewürze, Würzmittel
  f('olivenoel', 'Olivenöl', 'pantry', 'dry', [884, 0, 0, 100, 0], OIL),
  f('sonnenblumenoel', 'Sonnenblumenöl', 'pantry', 'dry', [884, 0, 0, 100, 0], OIL),
  f('rapsoel', 'Rapsöl', 'pantry', 'dry', [884, 0, 0, 100, 0], OIL),
  f('salz', 'Salz', 'pantry', 'spices', [0, 0, 0, 0, 0], { tspGrams: 6 }),
  f('pfeffer', 'Pfeffer', 'pantry', 'spices', [251, 10, 64, 3.3, 25], { tspGrams: 2.3 }),
  f('paprikapulver', 'Paprikapulver', 'pantry', 'spices', [282, 14, 54, 13, 35], { tspGrams: 2.3 }),
  f('zimt', 'Zimt', 'pantry', 'spices', [247, 4, 81, 1.2, 53], { tspGrams: 2.6 }),
  f('muskat', 'Muskatnuss', 'pantry', 'spices', [525, 5.8, 49, 36, 21], { tspGrams: 2.2 }),
  f('oregano', 'Oregano (getrocknet)', 'pantry', 'spices', [265, 9, 69, 4.3, 43], { tspGrams: 1 }),
  f('senf', 'Senf mittelscharf', 'pantry', 'dry', [60, 3.7, 5.8, 3.3, 4], { tbspGrams: 15, tspGrams: 5, allergens: ['mustard'] }),
  f('honig', 'Honig', 'pantry', 'dry', [304, 0.3, 82, 0, 0.2], { tbspGrams: 21, tspGrams: 7 }),
  f('sojasosse', 'Sojasoße', 'pantry', 'dry', [53, 8, 4.9, 0.6, 0.8], { tbspGrams: 16, tspGrams: 5, allergens: ['soy', 'gluten'] }),
  f('essig', 'Weißweinessig', 'pantry', 'dry', [18, 0, 0, 0, 0], { tbspGrams: 15, tspGrams: 5, allergens: ['sulphites'] }),
  f('wasser', 'Wasser', 'drinks', 'drinks', [0, 0, 0, 0, 0]),
  f('weisswein', 'Weißwein', 'drinks', 'drinks', [82, 0.1, 2.6, 0, 0], { allergens: ['sulphites'] }),

  // Kräuter
  f('petersilie', 'Petersilie', 'herbs', 'produce', [36, 3, 6.3, 0.8, 3.3], { pieceGrams: 30 }),
  f('schnittlauch', 'Schnittlauch', 'herbs', 'produce', [30, 3.3, 4.4, 0.7, 2.5], { pieceGrams: 30 }),
  f('basilikum', 'Basilikum', 'herbs', 'produce', [23, 3.2, 2.7, 0.6, 1.6], { pieceGrams: 20 }),

  // Nüsse & Saaten
  f('mandeln', 'Mandeln', 'nuts', 'dry', [579, 21, 22, 50, 12.5], { tbspGrams: 8, allergens: ['nuts'], alternatives: ['sonnenblumenkerne'] }),
  f('walnuesse', 'Walnüsse', 'nuts', 'dry', [654, 15, 14, 65, 6.7], { tbspGrams: 8, allergens: ['nuts'], alternatives: ['sonnenblumenkerne'] }),
  f('haselnuesse', 'Haselnüsse (gemahlen)', 'nuts', 'dry', [628, 15, 17, 61, 9.7], { tbspGrams: 7, allergens: ['nuts'], alternatives: ['sonnenblumenkerne'] }),
  f('erdnuesse', 'Erdnüsse', 'nuts', 'dry', [567, 26, 16, 49, 8.5], { tbspGrams: 9, allergens: ['peanuts'], alternatives: ['sonnenblumenkerne'] }),
  f('sonnenblumenkerne', 'Sonnenblumenkerne', 'nuts', 'dry', [584, 21, 20, 51, 8.6], { tbspGrams: 9 }),
  f('sesam', 'Sesam', 'nuts', 'dry', [573, 18, 23, 50, 11.8], { tbspGrams: 9, allergens: ['sesame'] }),
  f('leinsamen', 'Leinsamen (geschrotet)', 'nuts', 'dry', [534, 18, 29, 42, 27], { tbspGrams: 7 }),
];

const byId = new Map(FOODS.map((food) => [food.id, food]));

export function getFood(id: string): Food | undefined {
  return byId.get(id);
}

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  gluten: 'Gluten',
  crustaceans: 'Krebstiere',
  eggs: 'Ei',
  fish: 'Fisch',
  peanuts: 'Erdnüsse',
  soy: 'Soja',
  milk: 'Milch',
  nuts: 'Schalenfrüchte',
  celery: 'Sellerie',
  mustard: 'Senf',
  sesame: 'Sesam',
  sulphites: 'Sulfite',
  lupin: 'Lupinen',
  molluscs: 'Weichtiere',
};
