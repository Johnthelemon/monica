import { describe, expect, it } from 'vitest';
import type { RecipeGraph, StepNode } from '../data/types';
import {
  autoLayout,
  canConnect,
  combine,
  connect,
  dietOf,
  emptyDraft,
  ingredientFromEntry,
  parseQuickEntry,
  problemsOf,
  searchActions,
  searchFoods,
  totalMinutes,
  unitsFor,
} from './editor';
import { getFood } from '../data/foods';

const graph: RecipeGraph = {
  nodes: [
    { id: 'a', kind: 'ingredient', foodId: 'karotte', amount: 200, unit: 'g' },
    { id: 'b', kind: 'ingredient', foodId: 'butter', amount: 20, unit: 'g' },
    { id: 's1', kind: 'step', action: 'schneiden' },
    { id: 's2', kind: 'step', action: 'anbraten', minutes: 8 },
    { id: 'result', kind: 'result' },
  ],
  edges: [
    { from: 'a', to: 's1' },
    { from: 's1', to: 's2' },
    { from: 'b', to: 's2' },
    { from: 's2', to: 'result' },
  ],
};

const step = (id: string, action: string, minutes?: number): StepNode => ({ id, kind: 'step', action, minutes });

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

describe('select and combine', () => {
  it('sends the first step straight to the dish', () => {
    const start: RecipeGraph = {
      nodes: [graph.nodes[0], graph.nodes[1], { id: 'result', kind: 'result' }],
      edges: [],
    };
    const g = combine(start, ['a', 'b'], step('s', 'mischen'));
    expect(g.edges).toEqual([
      { from: 'a', to: 's' },
      { from: 'b', to: 's' },
      { from: 's', to: 'result' },
    ]);
  });

  it('puts a new step where the selected blocks led before', () => {
    const g = combine(graph, ['s2'], step('s3', 'abschmecken'));
    expect(g.edges).toContainEqual({ from: 's2', to: 's3' });
    expect(g.edges).toContainEqual({ from: 's3', to: 'result' });
    expect(g.edges).not.toContainEqual({ from: 's2', to: 'result' });
  });
});

describe('automatic layout', () => {
  it('places ingredients left of their steps and the result on the right', () => {
    const p = autoLayout(graph);
    expect(p.a.x).toBe(0);
    expect(p.b.x).toBe(0);
    expect(p.s1.x).toBeGreaterThan(p.a.x);
    expect(p.s2.x).toBeGreaterThan(p.s1.x);
    expect(p.result.x).toBeGreaterThan(p.s2.x);
  });

  it('stacks loose blocks below the connected ones', () => {
    const loose: RecipeGraph = { ...graph, nodes: [...graph.nodes, { id: 'c', kind: 'ingredient', foodId: 'salz', amount: 1, unit: 'Prise' }] };
    const p = autoLayout(loose);
    expect(p.c.y).toBeGreaterThan(Math.max(p.a.y, p.b.y));
  });
});

describe('live numbers', () => {
  it('counts only the longest branch, because branches run side by side', () => {
    const g: RecipeGraph = {
      nodes: [step('k', 'kochen', 20), step('s', 'koecheln', 15), step('m', 'mischen'), { id: 'result', kind: 'result' }],
      edges: [
        { from: 'k', to: 'm' },
        { from: 's', to: 'm' },
        { from: 'm', to: 'result' },
      ],
    };
    expect(totalMinutes(g)).toBe(20);
  });

  it('ignores times on steps that have none', () => {
    const g: RecipeGraph = { nodes: [step('c', 'kleinschneiden', 30), { id: 'result', kind: 'result' }], edges: [{ from: 'c', to: 'result' }] };
    expect(totalMinutes(g)).toBe(0);
  });

  it('judges diet from the ingredients', () => {
    expect(dietOf(graph)).toEqual({ vegetarian: true, vegan: false });
  });
});

describe('quick entry', () => {
  it('reads amount, unit and food', () => {
    expect(parseQuickEntry('200 g Karotten')).toEqual({ amount: 200, unit: 'g', query: 'Karotten' });
    expect(parseQuickEntry('200g Karotten')).toEqual({ amount: 200, unit: 'g', query: 'Karotten' });
    expect(parseQuickEntry('1,5 kg Mehl')).toEqual({ amount: 1.5, unit: 'kg', query: 'Mehl' });
    expect(parseQuickEntry('eine Prise Salz')).toEqual({ amount: 1, unit: 'Prise', query: 'Salz' });
    expect(parseQuickEntry('Zwiebel')).toEqual({ amount: undefined, unit: undefined, query: 'Zwiebel' });
  });

  it('finds foods by plural and other names', () => {
    expect(searchFoods('Karotten')[0].id).toBe('karotte');
    expect(searchFoods('Möhren')[0].id).toBe('karotte');
    expect(searchFoods('Zwiebeln')[0].id).toBe('zwiebel');
    expect(searchFoods('Eier')[0].id).toBe('ei');
    expect(searchFoods('Pilze')[0].id).toBe('champignons');
  });

  it('builds ingredients with sensible units', () => {
    expect(ingredientFromEntry('2 Zwiebeln')).toMatchObject({ foodId: 'zwiebel', amount: 2, unit: 'Stück' });
    expect(ingredientFromEntry('500 Mehl')).toMatchObject({ foodId: 'weizenmehl', amount: 500, unit: 'g' });
    expect(ingredientFromEntry('1 EL Öl')).toMatchObject({ foodId: 'olivenoel', amount: 1, unit: 'EL' });
    expect(ingredientFromEntry('Salz')).toMatchObject({ foodId: 'salz', amount: 1, unit: 'Prise' });
    expect(ingredientFromEntry('Quatsch xyz')).toBeUndefined();
  });

  it('finds steps by name and other words', () => {
    expect(searchActions('anbr')[0].id).toBe('anbraten');
    expect(searchActions('servieren')[0].id).toBe('servieren');
  });

  it('offers only units that fit the food', () => {
    expect(unitsFor(getFood('salz'))[0]).toBe('Prise');
    expect(unitsFor(getFood('milch'))).not.toContain('Stück');
    expect(unitsFor(getFood('zwiebel'))[0]).toBe('Stück');
  });
});

describe('checks', () => {
  it('asks for a name and ingredients on an empty draft', () => {
    expect(problemsOf(emptyDraft()).messages).toHaveLength(2);
  });
});
