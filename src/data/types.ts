/** The 14 main allergens that must be declared in the EU. */
export type Allergen =
  | 'gluten'
  | 'crustaceans'
  | 'eggs'
  | 'fish'
  | 'peanuts'
  | 'soy'
  | 'milk'
  | 'nuts'
  | 'celery'
  | 'mustard'
  | 'sesame'
  | 'sulphites'
  | 'lupin'
  | 'molluscs';

/** Ingredient categories, used for the node editor's bottom bar and node colours. */
export type FoodCategory =
  | 'vegetable'
  | 'fruit'
  | 'meat'
  | 'fish'
  | 'dairy'
  | 'grain'
  | 'legume'
  | 'nuts'
  | 'pantry'
  | 'herbs'
  | 'drinks';

/** Supermarket sections, used to sort the shopping list. */
export type Aisle =
  | 'produce'
  | 'bakery'
  | 'dairy'
  | 'meat'
  | 'frozen'
  | 'dry'
  | 'spices'
  | 'drinks'
  | 'other';

export interface Nutrients {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface Food {
  id: string;
  name: string;
  category: FoodCategory;
  aisle: Aisle;
  /** Nutrients per 100 g. */
  per100g: Nutrients;
  /** Weight of one typical piece ("Stück", clove, bunch …) in grams. */
  pieceGrams?: number;
  /** Grams per tablespoon / teaspoon, if different from the defaults. */
  tbspGrams?: number;
  tspGrams?: number;
  /** Grams per millilitre (default 1). */
  density?: number;
  allergens: Allergen[];
  /** Suggested replacements, by food id, for people avoiding this food. */
  alternatives?: string[];
  /** Free-text hint when no direct alternative exists in the database. */
  alternativeNote?: string;
  /** Illustrated icon in /food-icons/, if one exists yet. */
  icon?: string;
}

export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'Stück' | 'EL' | 'TL' | 'Prise';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface IngredientNode {
  id: string;
  kind: 'ingredient';
  foodId: string;
  amount: number;
  unit: Unit;
  /** Optional display name override, e.g. "Äpfel (säuerlich)". */
  label?: string;
}

export type Heat = 'low' | 'medium' | 'high';
export type OvenMode = 'conventional' | 'fan';

export interface StepNode {
  id: string;
  kind: 'step';
  action: string;
  /** Free-text label; replaces the action's default label. */
  label?: string;
  /** How to cut, e.g. "fein" or "in Scheiben" – only for cutting actions. */
  style?: string;
  /** Hob heat – only for frying actions. */
  heat?: Heat;
  minutes?: number;
  /** Oven temperature in °C – only for baking actions. */
  temperature?: number;
  ovenMode?: OvenMode;
}

export interface ResultNode {
  id: string;
  kind: 'result';
}

export type GraphNode = IngredientNode | StepNode | ResultNode;

/** A directed edge: the output of `from` goes into `to`. */
export interface GraphEdge {
  from: string;
  to: string;
}

export interface RecipeGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** Node positions on the editor canvas; computed from the TRN layout when missing. */
  layout?: Record<string, { x: number; y: number }>;
}

export type RecipeCategory =
  | 'breakfast'
  | 'main'
  | 'side'
  | 'soup'
  | 'stew'
  | 'cake'
  | 'dessert'
  | 'salad'
  | 'snack';

export interface Recipe {
  id: string;
  title: string;
  categories: RecipeCategory[];
  vegetarian: boolean;
  vegan: boolean;
  servings: number;
  timeMinutes: number;
  difficulty: Difficulty;
  photos: string[];
  source?: string;
  /** Marks Oma's own recipes. */
  original?: boolean;
  graph: RecipeGraph;
  rating?: { average: number; count: number };
}
