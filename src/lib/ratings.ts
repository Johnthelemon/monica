import { refreshRecipes } from './recipes';
import { createStore } from './store';
import { supabase } from './supabase';

function newId(): string {
  return crypto.randomUUID?.() ?? `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

/** Random id for this device, so each device rates a recipe at most once (no login). */
function deviceId(): string {
  const key = 'monica.device.v1';
  try {
    const existing = localStorage.getItem(key);
    if (existing) return existing;
    const id = newId();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return newId();
  }
}

/** Stars this device has given, by recipe id. */
const myRatings = createStore<Record<string, number>>({}, 'monica.myRatings.v1');

export function useMyRating(recipeId: string): number | undefined {
  return myRatings.use()[recipeId];
}

export async function rate(recipeId: string, stars: number): Promise<void> {
  const previous = myRatings.get();
  myRatings.set({ ...previous, [recipeId]: stars });
  const { error } = await supabase
    .from('ratings')
    .upsert({ recipe_id: recipeId, device_id: deviceId(), stars }, { onConflict: 'recipe_id,device_id' });
  if (error) {
    myRatings.set(previous);
    throw error;
  }
  await refreshRecipes();
}
