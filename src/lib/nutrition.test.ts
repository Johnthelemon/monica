import { describe, expect, it } from 'vitest';
import { getFood } from '../data/foods';
import { SAMPLE_RECIPES } from '../data/sampleRecipes';
import { macroSplit, recipeNutrition, toGrams } from './nutrition';

describe('toGrams', () => {
  it('converts pieces, spoons and volumes', () => {
    expect(toGrams(2, 'Stück', getFood('ei')!)).toBe(110);
    expect(toGrams(2, 'EL', getFood('olivenoel')!)).toBe(26);
    expect(toGrams(1, 'l', getFood('milch')!)).toBeCloseTo(1030);
    expect(toGrams(1, 'kg', getFood('weizenmehl')!)).toBe(1000);
  });

  it('returns null for pieces without a known weight', () => {
    expect(toGrams(1, 'Stück', getFood('spinat')!)).toBeNull();
  });
});

describe('recipeNutrition', () => {
  it('sums the Gemüsepfanne', () => {
    const { total, unknown } = recipeNutrition(SAMPLE_RECIPES[0].graph);
    expect(unknown).toEqual([]);
    // 200 g Karotten 82 + 250 g Pilze 55 + 80 g Zwiebel 32 + 20 g Butter 143.4 + Pfeffer ≈ 1
    expect(total.kcal).toBeGreaterThan(310);
    expect(total.kcal).toBeLessThan(316);
  });

  it('knows every food used in the sample recipes', () => {
    for (const r of SAMPLE_RECIPES) {
      for (const n of r.graph.nodes) {
        if (n.kind === 'ingredient') expect(getFood(n.foodId), `${r.id}/${n.foodId}`).toBeDefined();
      }
      expect(recipeNutrition(r.graph).unknown, r.id).toEqual([]);
    }
  });
});

describe('macroSplit', () => {
  it('splits energy by macro', () => {
    const s = macroSplit({ kcal: 0, protein: 10, carbs: 10, fat: 0, fiber: 0 });
    expect(s.protein).toBeCloseTo(50);
    expect(s.fat).toBe(0);
  });
});
