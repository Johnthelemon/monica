import { SAMPLE_RECIPES } from '../data/sampleRecipes';
import type { Recipe } from '../data/types';

/** Recipe source. For now the built-in examples; Phase 2 switches this to Supabase. */
export function useRecipes(): Recipe[] {
  return SAMPLE_RECIPES;
}

export function useRecipe(id: string): Recipe | undefined {
  return useRecipes().find((r) => r.id === id);
}
