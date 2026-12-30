import { getFood } from '../data/foods';
import type { GraphNode, Recipe, RecipeGraph } from '../data/types';
import type { NewRecipe } from './recipes';
import { createStore } from './store';
import { graphToTrn } from './trn';

/*
 * The recipe being edited. It is kept on the device after every change, so an
 * accidental swipe or a closed app never loses work.
 */

export interface Draft extends NewRecipe {
  /** Cloud id when an existing recipe is being edited. */
  id?: string;
  /** Vegetarian/vegan were set by hand; otherwise they follow the ingredients. */
  dietManual?: boolean;
}

export const RESULT_ID = 'result';

/** Horizontal and vertical distance between nodes in the automatic layout. */
const COLUMN_WIDTH = 210;
const ROW_HEIGHT = 92;

export function emptyDraft(): Draft {
  return {
    title: '',
    categories: [],
    vegetarian: true,
    vegan: true,
    servings: 2,
    timeMinutes: 30,
    difficulty: 'easy',
    photos: [],
    graph: {
      nodes: [{ id: RESULT_ID, kind: 'result' }],
      edges: [],
      layout: { [RESULT_ID]: { x: 420, y: 0 } },
    },
  };
}

export function draftFromRecipe(recipe: Recipe): Draft {
  const { rating: _rating, ...rest } = recipe;
  const diet = dietOf(recipe.graph);
  return {
    ...rest,
    graph: withLayout(recipe.graph),
    dietManual: diet.vegetarian !== recipe.vegetarian || diet.vegan !== recipe.vegan,
  };
}

const draft = createStore<Draft | null>(null, 'monica.draft.v1');

export const draftStore = draft;

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Positions for nodes without one, taken from the TRN table: ingredients in
 * the first column, each step in its table column, the result on the right.
 */
export function withLayout(graph: RecipeGraph): RecipeGraph {
  const layout = { ...(graph.layout ?? {}) };
  const missing = graph.nodes.filter((n) => !layout[n.id]);
  if (missing.length === 0) return { ...graph, layout };

  const t = graphToTrn(graph);
  const auto: Record<string, { x: number; y: number }> = {};
  t.rows.forEach((n, row) => (auto[n.id] = { x: 0, y: row * ROW_HEIGHT }));
  for (const cell of t.steps) {
    if (cell.synthetic) continue;
    auto[cell.node.id] = { x: cell.column * COLUMN_WIDTH, y: (cell.row + (cell.rowSpan - 1) / 2) * ROW_HEIGHT };
  }
  auto[RESULT_ID] = { x: (t.columns + 1) * COLUMN_WIDTH, y: ((Math.max(t.rows.length, 1) - 1) / 2) * ROW_HEIGHT };

  // Loose nodes go below everything else.
  let looseY = Math.max(t.rows.length, 1) * ROW_HEIGHT + 40;
  for (const n of missing) {
    if (auto[n.id]) {
      layout[n.id] = auto[n.id];
    } else {
      layout[n.id] = { x: 0, y: looseY };
      looseY += ROW_HEIGHT;
    }
  }
  return { ...graph, layout };
}

/**
 * Whether `from` may feed into `to`. Recipes are trees that end in the
 * result: nothing flows out of the result, nothing flows into an ingredient,
 * and a connection must not lead back to where it started.
 */
export function canConnect(graph: RecipeGraph, from: string, to: string): boolean {
  if (from === to) return false;
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const source = byId.get(from);
  const target = byId.get(to);
  if (!source || !target) return false;
  if (source.kind === 'result' || target.kind === 'ingredient') return false;

  const next = new Map(graph.edges.filter((e) => e.from !== from).map((e) => [e.from, e.to]));
  for (let id: string | undefined = to, guard = 0; id && guard < 1000; id = next.get(id), guard++) {
    if (id === from) return false;
  }
  return true;
}

/** Adds the connection; a node has only one output, so an older one is replaced. */
export function connect(graph: RecipeGraph, from: string, to: string): RecipeGraph {
  if (!canConnect(graph, from, to)) return graph;
  return { ...graph, edges: [...graph.edges.filter((e) => e.from !== from), { from, to }] };
}

export function removeNode(graph: RecipeGraph, id: string): RecipeGraph {
  if (id === RESULT_ID) return graph;
  const layout = { ...(graph.layout ?? {}) };
  delete layout[id];
  return {
    nodes: graph.nodes.filter((n) => n.id !== id),
    edges: graph.edges.filter((e) => e.from !== id && e.to !== id),
    layout,
  };
}

export function updateNode(graph: RecipeGraph, node: GraphNode): RecipeGraph {
  return { ...graph, nodes: graph.nodes.map((n) => (n.id === node.id ? node : n)) };
}

/** Vegetarian / vegan, judged from the ingredients. */
export function dietOf(graph: RecipeGraph): { vegetarian: boolean; vegan: boolean } {
  let vegetarian = true;
  let vegan = true;
  for (const n of graph.nodes) {
    if (n.kind !== 'ingredient') continue;
    const food = getFood(n.foodId);
    if (!food) continue;
    if (food.category === 'meat' || food.category === 'fish' || food.allergens.some((a) => a === 'crustaceans' || a === 'molluscs')) {
      vegetarian = false;
    }
    if (food.allergens.some((a) => a === 'milk' || a === 'eggs') || food.id === 'honig' || food.id === 'gelatine') {
      vegan = false;
    }
  }
  return { vegetarian, vegan: vegetarian && vegan };
}

export interface DraftProblems {
  /** Short German sentences, empty when the recipe can be saved. */
  messages: string[];
  unconnected: string[];
}

export function problemsOf(d: Draft): DraftProblems {
  const messages: string[] = [];
  const ingredientCount = d.graph.nodes.filter((n) => n.kind === 'ingredient').length;
  const t = graphToTrn(d.graph);
  if (!d.title.trim()) messages.push('Das Rezept braucht noch einen Namen.');
  if (ingredientCount === 0) messages.push('Zieh mindestens eine Zutat auf die Fläche.');
  else if (t.rows.length === 0) messages.push('Verbinde die Zutaten bis zum fertigen Gericht.');
  if (t.unconnected.length > 0) {
    messages.push(
      t.unconnected.length === 1
        ? 'Ein Baustein ist noch nicht mit dem fertigen Gericht verbunden.'
        : `${t.unconnected.length} Bausteine sind noch nicht mit dem fertigen Gericht verbunden.`,
    );
  }
  return { messages, unconnected: t.unconnected };
}
