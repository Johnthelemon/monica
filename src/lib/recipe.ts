import { getAction } from '../data/actions';
import { getFood } from '../data/foods';
import type { Allergen, Difficulty, Heat, IngredientNode, OvenMode, Recipe, RecipeCategory, StepNode, Unit } from '../data/types';
import type { Profile } from './profile';

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Einfach',
  medium: 'Mittel',
  hard: 'Schwer',
};

export const CATEGORY_LABELS: Record<RecipeCategory, string> = {
  breakfast: 'Frühstück',
  main: 'Hauptgericht',
  side: 'Beilage',
  soup: 'Suppe',
  stew: 'Eintopf',
  cake: 'Kuchen',
  dessert: 'Dessert',
  salad: 'Salat',
  snack: 'Snack',
};

export function ingredients(recipe: Recipe): IngredientNode[] {
  return recipe.graph.nodes.filter((n): n is IngredientNode => n.kind === 'ingredient');
}

export function ingredientName(node: IngredientNode): string {
  return node.label ?? getFood(node.foodId)?.name ?? node.foodId;
}

/** "fein kleinschneiden", "in Scheiben schneiden" or the free-text label. */
export function stepLabel(node: StepNode): string {
  if (node.label) return node.label;
  const action = getAction(node.action);
  const base = action?.label ?? node.action;
  return node.style && action?.options === 'cut' ? `${node.style} ${base}` : base;
}

export const HEAT_LABELS: Record<Heat, string> = {
  low: 'schwache Hitze',
  medium: 'mittlere Hitze',
  high: 'starke Hitze',
};

export const OVEN_LABELS: Record<OvenMode, string> = {
  conventional: 'Ober-/Unterhitze',
  fan: 'Umluft',
};

/** Which settings a step can have; free-text steps may have all of them. */
export function stepOptions(node: StepNode) {
  const options = getAction(node.action)?.options;
  return {
    heat: options === 'fry',
    oven: options === 'bake' || options === undefined,
    minutes: options !== 'cut' && options !== 'none',
  };
}

/** "mittlere Hitze · 8 min" or "180 °C Umluft · 25 min" – only what fits the action. */
export function stepDetails(node: StepNode): string {
  const allowed = stepOptions(node);
  const parts: string[] = [];
  if (allowed.heat && node.heat) parts.push(HEAT_LABELS[node.heat]);
  if (allowed.oven && node.temperature) {
    parts.push(`${node.temperature} °C${node.ovenMode ? ` ${OVEN_LABELS[node.ovenMode]}` : ''}`);
  }
  if (allowed.minutes && node.minutes) parts.push(formatMinutes(node.minutes));
  return parts.join(' · ');
}

/** "25 min", "1 Std", "1 Std 30 min". */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h} Std ${m} min` : `${h} Std`;
}

/** Allergens in the recipe that the profile is allergic to, with the ingredients that carry them. */
export function allergenHits(recipe: Recipe, profile: Profile): { allergen: Allergen; node: IngredientNode }[] {
  if (profile.allergies.length === 0) return [];
  const hits: { allergen: Allergen; node: IngredientNode }[] = [];
  for (const node of ingredients(recipe)) {
    for (const a of getFood(node.foodId)?.allergens ?? []) {
      if (profile.allergies.includes(a)) hits.push({ allergen: a, node });
    }
  }
  return hits;
}

export function containsDisliked(recipe: Recipe, profile: Profile): boolean {
  return ingredients(recipe).some((n) => profile.dislikes.includes(n.foodId));
}

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [0.33, '⅓'],
  [0.5, '½'],
  [0.66, '⅔'],
  [0.75, '¾'],
];

function formatNumber(value: number, unit: Unit): string {
  if (unit === 'g' || unit === 'ml') {
    const rounded = value >= 100 ? Math.round(value / 5) * 5 : Math.round(value);
    return String(rounded);
  }
  const whole = Math.floor(value);
  const rest = value - whole;
  if (rest < 0.12) return String(whole || 1);
  if (rest > 0.88) return String(whole + 1);
  const [, symbol] = FRACTIONS.reduce((best, f) => (Math.abs(f[0] - rest) < Math.abs(best[0] - rest) ? f : best));
  return whole ? `${whole} ${symbol}` : symbol;
}

/** "200 g", "1 ½ Stück", "2 EL" – scaled by `factor` for a different number of servings. */
export function formatAmount(node: IngredientNode, factor = 1): string {
  let value = node.amount * factor;
  let unit: Unit = node.unit;
  if (unit === 'g' && value >= 1000) {
    value /= 1000;
    unit = 'kg';
  }
  if (unit === 'ml' && value >= 1000) {
    value /= 1000;
    unit = 'l';
  }
  const number = unit === 'kg' || unit === 'l' ? value.toLocaleString('de-DE', { maximumFractionDigits: 2 }) : formatNumber(value, unit);
  if (unit === 'Prise') return `${number} ${value > 1.12 ? 'Prisen' : 'Prise'}`;
  return `${number} ${unit}`;
}

/** Illustrated icon for an ingredient, if one has been drawn yet (see workflow.md 3.3). */
export function foodIcon(foodId: string): string | undefined {
  const name = getFood(foodId)?.icon;
  return name ? `${import.meta.env.BASE_URL}food-icons/${name}.svg` : undefined;
}

export function actionIcon(actionId: string): string | undefined {
  const name = getAction(actionId)?.icon;
  return name ? `${import.meta.env.BASE_URL}food-icons/${name}.svg` : undefined;
}
