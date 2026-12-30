import { getFood } from '../data/foods';
import type { Food, IngredientNode, Nutrients, RecipeGraph, Unit } from '../data/types';

const DEFAULT_TBSP_ML = 15;
const DEFAULT_TSP_ML = 5;
const PINCH_GRAMS = 0.4;

/** Converts an amount in any unit to grams, using the food's piece weight and density. */
export function toGrams(amount: number, unit: Unit, food: Food): number | null {
  const density = food.density ?? 1;
  switch (unit) {
    case 'g':
      return amount;
    case 'kg':
      return amount * 1000;
    case 'ml':
      return amount * density;
    case 'l':
      return amount * 1000 * density;
    case 'EL':
      return amount * (food.tbspGrams ?? DEFAULT_TBSP_ML * density);
    case 'TL':
      return amount * (food.tspGrams ?? DEFAULT_TSP_ML * density);
    case 'Prise':
      return amount * PINCH_GRAMS;
    case 'Stück':
      return food.pieceGrams ? amount * food.pieceGrams : null;
  }
}

export const ZERO: Nutrients = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

function add(a: Nutrients, b: Nutrients, factor: number): Nutrients {
  return {
    kcal: a.kcal + b.kcal * factor,
    protein: a.protein + b.protein * factor,
    carbs: a.carbs + b.carbs * factor,
    fat: a.fat + b.fat * factor,
    fiber: a.fiber + b.fiber * factor,
  };
}

export function scale(n: Nutrients, factor: number): Nutrients {
  return add(ZERO, n, factor);
}

export interface NutritionResult {
  total: Nutrients;
  /** Ingredients whose weight could not be determined (e.g. "Stück" without a piece weight). */
  unknown: IngredientNode[];
}

export function recipeNutrition(graph: RecipeGraph): NutritionResult {
  let total = ZERO;
  const unknown: IngredientNode[] = [];
  for (const node of graph.nodes) {
    if (node.kind !== 'ingredient') continue;
    const food = getFood(node.foodId);
    const grams = food ? toGrams(node.amount, node.unit, food) : null;
    if (!food || grams === null) {
      unknown.push(node);
      continue;
    }
    total = add(total, food.per100g, grams / 100);
  }
  return { total, unknown };
}

/** Share of energy from protein, carbs and fat (for the macro bar), in percent. */
export function macroSplit(n: Nutrients): { protein: number; carbs: number; fat: number } {
  const p = n.protein * 4;
  const c = n.carbs * 4;
  const f = n.fat * 9;
  const sum = p + c + f || 1;
  return { protein: (p / sum) * 100, carbs: (c / sum) * 100, fat: (f / sum) * 100 };
}
