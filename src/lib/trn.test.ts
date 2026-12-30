import { describe, expect, it } from 'vitest';
import { SAMPLE_RECIPES } from '../data/sampleRecipes';
import type { RecipeGraph } from '../data/types';
import { graphToTrn, SYNTHETIC_FINAL_ID } from './trn';

const recipe = (id: string) => SAMPLE_RECIPES.find((r) => r.id === id)!;

describe('graphToTrn', () => {
  it('lays out the Gemüsepfanne like the design', () => {
    const t = graphToTrn(recipe('gemuesepfanne').graph);
    expect(t.rows.map((r) => r.id)).toEqual(['karotte', 'pilze', 'zwiebel', 'butter', 'salz', 'pfeffer']);
    expect(t.columns).toBe(3);
    const cell = (id: string) => t.steps.find((s) => s.node.id === id)!;
    expect(cell('s1')).toMatchObject({ column: 1, row: 0, rowSpan: 3 });
    expect(cell('s2')).toMatchObject({ column: 2, row: 0, rowSpan: 4 });
    expect(cell('s3')).toMatchObject({ column: 3, row: 0, rowSpan: 6 });
    // Butter skips column 1; salt and pepper skip columns 1 and 2.
    expect(t.empty).toEqual([
      { row: 3, column: 1 },
      { row: 4, column: 1 },
      { row: 4, column: 2 },
      { row: 5, column: 1 },
      { row: 5, column: 2 },
    ]);
    expect(t.unconnected).toEqual([]);
  });

  it('handles parallel branches (Linseneintopf)', () => {
    const t = graphToTrn(recipe('linseneintopf').graph);
    const cell = (id: string) => t.steps.find((s) => s.node.id === id)!;
    expect(t.rows[0].id).toBe('zwiebel');
    expect(cell('s1')).toMatchObject({ column: 1, row: 0, rowSpan: 1 });
    expect(cell('s2')).toMatchObject({ column: 2, row: 0, rowSpan: 2 });
    expect(cell('s3')).toMatchObject({ column: 1, row: 2, rowSpan: 3 });
    expect(cell('s4')).toMatchObject({ column: 3, row: 0, rowSpan: 7 });
    expect(cell('s5')).toMatchObject({ column: 4, row: 0, rowSpan: 10 });
  });

  it('every sample recipe is fully connected and every cell is covered exactly once', () => {
    for (const r of SAMPLE_RECIPES) {
      const t = graphToTrn(r.graph);
      expect(t.unconnected, r.id).toEqual([]);
      const area = t.steps.reduce((sum, s) => sum + s.rowSpan, 0) + t.empty.length;
      expect(area, r.id).toBe(t.rows.length * t.columns);
    }
  });

  it('adds a final cell when several branches meet at the result', () => {
    const g: RecipeGraph = {
      nodes: [
        { id: 'a', kind: 'ingredient', foodId: 'apfel', amount: 1, unit: 'Stück' },
        { id: 'b', kind: 'ingredient', foodId: 'banane', amount: 1, unit: 'Stück' },
        { id: 's', kind: 'step', action: 'schneiden' },
        { id: 'result', kind: 'result' },
      ],
      edges: [
        { from: 'a', to: 's' },
        { from: 's', to: 'result' },
        { from: 'b', to: 'result' },
      ],
    };
    const t = graphToTrn(g);
    const final = t.steps.find((s) => s.node.id === SYNTHETIC_FINAL_ID)!;
    expect(final).toMatchObject({ column: 2, row: 0, rowSpan: 2, synthetic: true });
  });

  it('reports ingredients that are not connected', () => {
    const g: RecipeGraph = {
      nodes: [
        { id: 'a', kind: 'ingredient', foodId: 'apfel', amount: 1, unit: 'Stück' },
        { id: 'lonely', kind: 'ingredient', foodId: 'zucker', amount: 10, unit: 'g' },
        { id: 's', kind: 'step', action: 'schneiden' },
        { id: 'result', kind: 'result' },
      ],
      edges: [
        { from: 'a', to: 's' },
        { from: 's', to: 'result' },
      ],
    };
    expect(graphToTrn(g).unconnected).toEqual(['lonely']);
  });
});
