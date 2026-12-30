import { SAMPLE_RECIPES } from '../data/sampleRecipes';
import type { Difficulty, Recipe, RecipeCategory, RecipeGraph } from '../data/types';
import { createStore } from './store';
import { supabase } from './supabase';

interface RecipeRow {
  id: string;
  title: string;
  categories: string[];
  vegetarian: boolean;
  vegan: boolean;
  servings: number;
  time_minutes: number;
  difficulty: Difficulty;
  photos: string[];
  source: string | null;
  original: boolean;
  graph: RecipeGraph;
}

interface RatingRow {
  recipe_id: string;
  average: number;
  count: number;
}

export type SyncState = 'loading' | 'ready' | 'offline';

interface RecipesState {
  /** Recipes from the cloud (cached on the device for offline use). */
  cloud: Recipe[];
  status: SyncState;
}

const state = createStore<RecipesState>({ cloud: [], status: 'loading' }, 'monica.recipes.v1');

function fromRow(row: RecipeRow, rating?: RatingRow): Recipe {
  return {
    id: row.id,
    title: row.title,
    categories: row.categories as RecipeCategory[],
    vegetarian: row.vegetarian,
    vegan: row.vegan,
    servings: row.servings,
    timeMinutes: row.time_minutes,
    difficulty: row.difficulty,
    photos: row.photos,
    source: row.source ?? undefined,
    original: row.original,
    graph: row.graph,
    rating: rating ? { average: Number(rating.average), count: rating.count } : undefined,
  };
}

export async function refreshRecipes(): Promise<void> {
  const [recipes, ratings] = await Promise.all([
    supabase.from('recipes').select('*').order('created_at', { ascending: false }),
    supabase.from('recipe_ratings').select('*'),
  ]);
  if (recipes.error) {
    state.set({ ...state.get(), status: 'offline' });
    return;
  }
  const byRecipe = new Map((ratings.data as RatingRow[] | null)?.map((r) => [r.recipe_id, r]) ?? []);
  state.set({
    cloud: (recipes.data as RecipeRow[]).map((row) => fromRow(row, byRecipe.get(row.id))),
    status: 'ready',
  });
}

let started = false;
function ensureLoaded() {
  if (started) return;
  started = true;
  void refreshRecipes();
  window.addEventListener('online', () => void refreshRecipes());
}

/**
 * All recipes. Until the first real recipe exists in the cloud, the built-in
 * examples are shown so the app never looks empty.
 */
export function useRecipes(): { recipes: Recipe[]; examples: boolean; status: SyncState } {
  ensureLoaded();
  const { cloud, status } = state.use();
  if (cloud.length > 0) return { recipes: cloud, examples: false, status };
  return { recipes: SAMPLE_RECIPES, examples: true, status };
}

export function useRecipe(id: string): Recipe | undefined {
  return useRecipes().recipes.find((r) => r.id === id);
}

export type NewRecipe = Omit<Recipe, 'id' | 'rating'>;

export async function saveRecipe(recipe: NewRecipe & { id?: string }): Promise<string> {
  const row = {
    title: recipe.title,
    categories: recipe.categories,
    vegetarian: recipe.vegetarian,
    vegan: recipe.vegan,
    servings: recipe.servings,
    time_minutes: recipe.timeMinutes,
    difficulty: recipe.difficulty,
    photos: recipe.photos,
    source: recipe.source ?? null,
    original: recipe.original ?? false,
    graph: recipe.graph,
  };
  const query = recipe.id
    ? supabase.from('recipes').update(row).eq('id', recipe.id).select('id').single()
    : supabase.from('recipes').insert(row).select('id').single();
  const { data, error } = await query;
  if (error) throw error;
  await refreshRecipes();
  return (data as { id: string }).id;
}

export async function deleteRecipe(id: string): Promise<void> {
  const { error } = await supabase.from('recipes').delete().eq('id', id);
  if (error) throw error;
  await refreshRecipes();
}
