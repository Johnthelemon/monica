import { describe, expect, it } from 'vitest';
import type { RecipeGraph } from '../data/types';
import { canConnect, connect, dietOf, emptyDraft, problemsOf, withLayout } from './editor';

const graph: RecipeGraph = {
  nodes: [
    { id: 'a', kind: 'ingredient', foodId: 'karotte', amount: 200, unit: 'g' },
    { id: 'b', kind: 'ingredient', foodId: 'butter', amount: 20, unit: 'g' },
    { id: 's1', kind: 'step', action: 'schneiden' },
    { id: 's2', kind: 'step', action: 'anbraten' },
    { id: 'result', kind: 'result' },
  ],
  edges: [
    { from: 'a', to: 's1' },
    { from: 's1', to: 's2' },
    { from: 'b', to: 's2' },
    { from: 's2', to: 'result' },
  ],
};

describe('connection rules', () => {
  it('refuses connections into ingredients and out of the result', () => {
    expect(canConnect(graph, 's1', 'a')).toBe(false);
    expect(canConnect(graph, 'result', 's1')).toBe(false);
  });

  it('refuses loops', () => {
    expect(canConnect(graph, 's2', 's1')).toBe(false);
    expect(canConnect(graph, 's1', 's1')).toBe(false);
  });

  it('replaces the old output, since every block has only one', () => {
    const next = connect(graph, 'b', 's1');
    expect(next.edges.filter((e) => e.from === 'b')).toEqual([{ from: 'b', to: 's1' }]);
  });
});

describe('layout', () => {
  it('places ingredients left of their steps and the result on the right', () => {
    const { layout } = withLayout(graph);
    expect(layout!.a.x).toBe(0);
    expect(layout!.s1.x).toBeGreaterThan(layout!.a.x);
    expect(layout!.s2.x).toBeGreaterThan(layout!.s1.x);
    expect(layout!.result.x).toBeGreaterThan(layout!.s2.x);
  });

  it('keeps positions that already exist', () => {
    const { layout } = withLayout({ ...graph, layout: { a: { x: 5, y: 7 } } });
    expect(layout!.a).toEqual({ x: 5, y: 7 });
  });
});

describe('checks', () => {
  it('judges diet from the ingredients', () => {
    expect(dietOf(graph)).toEqual({ vegetarian: true, vegan: false });
  });

  it('asks for a name and ingredients on an empty draft', () => {
    expect(problemsOf(emptyDraft()).messages).toHaveLength(2);
  });

  it('reports loose blocks', () => {
    const loose = { ...graph, nodes: [...graph.nodes, { id: 'c', kind: 'ingredient' as const, foodId: 'salz', amount: 1, unit: 'Prise' as const }] };
    const p = problemsOf({ ...emptyDraft(), title: 'Test', graph: loose });
    expect(p.unconnected).toEqual(['c']);
    expect(p.messages).toHaveLength(1);
  });
});
