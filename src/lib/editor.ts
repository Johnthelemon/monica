import { ACTIONS, getAction, type Action } from '../data/actions';
import { FOODS, getFood } from '../data/foods';
import type { Food, GraphNode, IngredientNode, Recipe, RecipeGraph, StepNode, Unit } from '../data/types';
import type { NewRecipe } from './recipes';
import { stepOptions } from './recipe';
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
  /** Total time was set by hand; otherwise it follows the steps. */
  timeManual?: boolean;
}

export const RESULT_ID = 'result';

export function emptyDraft(): Draft {
  return {
    title: '',
    categories: [],
    vegetarian: true,
    vegan: true,
    servings: 2,
    timeMinutes: 0,
    difficulty: 'easy',
    photos: [],
    graph: { nodes: [{ id: RESULT_ID, kind: 'result' }], edges: [] },
  };
}

export function draftFromRecipe(recipe: Recipe): Draft {
  const { rating: _rating, ...rest } = recipe;
  const diet = dietOf(recipe.graph);
  return {
    ...rest,
    dietManual: diet.vegetarian !== recipe.vegetarian || diet.vegan !== recipe.vegan,
    timeManual: recipe.timeMinutes !== totalMinutes(recipe.graph),
  };
}

export const draftStore = createStore<Draft | null>(null, 'monica.draft.v1');

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/* ---------- Automatic layout (F-14) ---------- */

/** Distance between columns and rows on the canvas. */
export const COLUMN_WIDTH = 200;
export const ROW_HEIGHT = 82;

function inputsOf(graph: RecipeGraph): Map<string, string[]> {
  const ids = new Set(graph.nodes.map((n) => n.id));
  const inputs = new Map<string, string[]>();
  for (const e of graph.edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) continue;
    inputs.set(e.to, [...(inputs.get(e.to) ?? []), e.from]);
  }
  return inputs;
}

/**
 * Positions like the recipe table: ingredients in the first column, each step
 * one column right of its inputs and centred on them, the dish on the right.
 * Blocks that are not connected yet are stacked below.
 */
export function autoLayout(graph: RecipeGraph): Record<string, { x: number; y: number }> {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const inputs = inputsOf(graph);
  const hasOutput = new Set(graph.edges.filter((e) => byId.has(e.to)).map((e) => e.from));
  const positions: Record<string, { x: number; y: number }> = {};
  const visited = new Set<string>();
  let row = 0;

  function place(id: string): { column: number; top: number; bottom: number } {
    const node = byId.get(id)!;
    visited.add(id);
    const children = (inputs.get(id) ?? []).filter((c) => byId.has(c) && !visited.has(c));
    if (node.kind === 'ingredient' || children.length === 0) {
      const column = node.kind === 'ingredient' ? 0 : 1;
      positions[id] = { x: column * COLUMN_WIDTH, y: row * ROW_HEIGHT };
      row += 1;
      return { column, top: row - 1, bottom: row - 1 };
    }
    const placed = children.map(place);
    const column = Math.max(...placed.map((p) => p.column)) + 1;
    const top = Math.min(...placed.map((p) => p.top));
    const bottom = Math.max(...placed.map((p) => p.bottom));
    positions[id] = { x: column * COLUMN_WIDTH, y: ((top + bottom) / 2) * ROW_HEIGHT };
    return { column, top, bottom };
  }

  if (byId.has(RESULT_ID)) place(RESULT_ID);
  const loose = graph.nodes.filter((n) => n.kind !== 'result' && !hasOutput.has(n.id) && !visited.has(n.id));
  if (loose.length) row += 0.5;
  for (const n of loose) if (!visited.has(n.id)) place(n.id);
  // Anything left over (only possible with a loop) still gets a place.
  for (const n of graph.nodes) if (!visited.has(n.id)) place(n.id);
  return positions;
}

/* ---------- Connections ---------- */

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
  return {
    nodes: graph.nodes.filter((n) => n.id !== id),
    edges: graph.edges.filter((e) => e.from !== id && e.to !== id),
  };
}

export function updateNode(graph: RecipeGraph, node: GraphNode): RecipeGraph {
  return { ...graph, nodes: graph.nodes.map((n) => (n.id === node.id ? node : n)) };
}

/**
 * "Was passiert damit?": the selected blocks all flow into a new step. The
 * step takes over where they led before (e.g. the finished dish); the very
 * first step goes straight to the dish.
 */
export function combine(graph: RecipeGraph, selected: string[], step: StepNode): RecipeGraph {
  const sources = selected.filter((id) => graph.nodes.some((n) => n.id === id && n.kind !== 'result'));
  const outputs = new Map(graph.edges.map((e) => [e.from, e.to]));
  const resultHasInput = graph.edges.some((e) => e.to === RESULT_ID);
  const after =
    sources.map((id) => outputs.get(id)).find((to) => to && !sources.includes(to)) ?? (resultHasInput ? undefined : RESULT_ID);

  let g: RecipeGraph = { ...graph, nodes: [...graph.nodes, step] };
  for (const id of sources) g = connect(g, id, step.id);
  if (after && sources.length > 0) g = connect(g, step.id, after);
  return g;
}

/** Selected blocks go straight into the finished dish. */
export function finish(graph: RecipeGraph, selected: string[]): RecipeGraph {
  return selected.reduce((g, id) => connect(g, id, RESULT_ID), graph);
}

/* ---------- Live numbers (F-15) ---------- */

/**
 * Total time from the steps. Branches run side by side, so only the longest
 * path counts: potatoes boil while the sauce simmers.
 */
export function totalMinutes(graph: RecipeGraph): number {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const inputs = inputsOf(graph);
  const memo = new Map<string, number>();
  const visit = (id: string, depth: number): number => {
    const known = memo.get(id);
    if (known !== undefined) return known;
    if (depth > 500) return 0;
    const node = byId.get(id);
    const own = node?.kind === 'step' && stepOptions(node).minutes ? (node.minutes ?? 0) : 0;
    const longest = Math.max(0, ...(inputs.get(id) ?? []).map((c) => visit(c, depth + 1)));
    memo.set(id, own + longest);
    return own + longest;
  };
  return visit(RESULT_ID, 0);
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
    if (food.allergens.some((a) => a === 'milk' || a === 'eggs') || food.id === 'honig') {
      vegan = false;
    }
  }
  return { vegetarian, vegan: vegetarian && vegan };
}

/* ---------- Checks ---------- */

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
  if (ingredientCount === 0) messages.push('Füge mindestens eine Zutat hinzu.');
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

/* ---------- Amounts ---------- */

/** Units that make sense for this food, most likely first. */
export function unitsFor(food: Food | undefined): Unit[] {
  if (!food) return ['g', 'kg', 'Stück', 'EL', 'TL'];
  if (food.aisle === 'spices') return ['Prise', 'TL', 'EL', 'g'];
  if (food.category === 'drinks' || (food.density && !food.pieceGrams)) return ['ml', 'l', 'EL', 'TL'];
  if (food.pieceGrams) return ['Stück', 'g', 'kg'];
  if (food.tbspGrams) return food.category === 'pantry' ? ['EL', 'TL', 'g'] : ['g', 'EL', 'TL'];
  return ['g', 'kg', 'EL'];
}

export const AMOUNT_PRESETS: Record<Unit, number[]> = {
  g: [50, 100, 200, 250, 500],
  kg: [0.5, 1, 1.5, 2],
  ml: [100, 200, 250, 500],
  l: [0.5, 1, 1.5],
  Stück: [1, 2, 3, 4],
  EL: [1, 2, 3],
  TL: [0.5, 1, 2],
  Prise: [1, 2],
};

/** A sensible starting amount, so a new ingredient already counts. */
export function defaultAmount(food: Food | undefined): { amount: number; unit: Unit } {
  const unit = unitsFor(food)[0];
  const amount = unit === 'g' ? 100 : unit === 'ml' ? 200 : 1;
  return { amount, unit };
}

/* ---------- Search and quick entry (F-11, F-13) ---------- */

export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('de-DE')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

/** Strips German plural and inflection endings: "karotten" → "karott", "zwiebeln" → "zwiebel". */
function stem(word: string): string {
  return word.replace(/(en|er|n|e|s)$/, '') || word;
}

/** Other names people type, after normalize(). */
const FOOD_ALIASES: Record<string, string> = {
  mohre: 'karotte',
  mohren: 'karotte',
  pilz: 'champignons',
  pilze: 'champignons',
  champignon: 'champignons',
  eier: 'ei',
  spaghetti: 'nudeln',
  pasta: 'nudeln',
  nudel: 'nudeln',
  hahnchen: 'haehnchenbrust',
  huhn: 'haehnchenbrust',
  ol: 'olivenoel',
  knoblauchzehe: 'knoblauch',
  knoblauchzehen: 'knoblauch',
  quark: 'magerquark',
  mehl: 'weizenmehl',
  bruhe: 'gemuesebruehe',
  hack: 'hackfleisch-gemischt',
  hackfleisch: 'hackfleisch-gemischt',
  sahne: 'sahne',
  kase: 'gouda',
  schokolade: 'zartbitterschokolade',
  porree: 'lauch',
  sellerie: 'knollensellerie',
  kohl: 'weisskohl',
  paniermehl: 'semmelbroesel',
  wurstchen: 'wiener',
};

function nameWords(food: Food): string[] {
  return normalize(food.name.replace(/\(.*?\)|\d+([.,]\d+)?\s*%/g, ''))
    .split(/[\s-]+/)
    .filter(Boolean);
}

/** Foods matching the search, best first. */
export function searchFoods(query: string, limit = 6): Food[] {
  const q = normalize(query);
  if (!q) return [];
  const qs = stem(q);
  const alias = FOOD_ALIASES[q];
  const scored: { food: Food; score: number }[] = [];
  for (const food of FOODS) {
    const words = nameWords(food);
    const full = words.join(' ');
    let score = 0;
    if (full === q || stem(full) === qs) score = 100;
    else if (food.id === alias) score = 95;
    else if (words.some((w) => stem(w) === qs)) score = 85;
    else if (full.startsWith(q)) score = 70;
    else if (words.some((w) => w.startsWith(q))) score = 60;
    else if (q.length >= 3 && full.includes(q)) score = 40;
    else if (q.length >= 4 && full.includes(qs)) score = 30;
    if (score) scored.push({ food, score: score - full.length / 100 });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.food);
}

/** Steps matching the search, best first. */
export function searchActions(query: string, limit = 4): Action[] {
  const q = normalize(query);
  if (!q) return [];
  const scored: { action: Action; score: number }[] = [];
  for (const action of ACTIONS) {
    const names = [action.label, ...(action.aliases ?? [])].map(normalize);
    let score = 0;
    if (names.some((n) => n === q)) score = 100;
    else if (names.some((n) => n.startsWith(q))) score = 70;
    else if (q.length >= 3 && names.some((n) => n.includes(q))) score = 40;
    if (score) scored.push({ action, score });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.action);
}

/** Unit words after normalize(). */
const UNIT_WORDS: Record<string, Unit> = {
  g: 'g',
  gr: 'g',
  gramm: 'g',
  kg: 'kg',
  kilo: 'kg',
  ml: 'ml',
  l: 'l',
  liter: 'l',
  el: 'EL',
  essloffel: 'EL',
  tl: 'TL',
  teeloffel: 'TL',
  stuck: 'Stück',
  stk: 'Stück',
  st: 'Stück',
  prise: 'Prise',
  prisen: 'Prise',
};

const NUMBER_WORDS: Record<string, number> = {
  ein: 1,
  eine: 1,
  einen: 1,
  zwei: 2,
  drei: 3,
  vier: 4,
  funf: 5,
  sechs: 6,
  halbe: 0.5,
  halber: 0.5,
  '½': 0.5,
  '¼': 0.25,
  '¾': 0.75,
};

export interface QuickEntry {
  amount?: number;
  unit?: Unit;
  /** What is left after the amount, e.g. "Karotten". */
  query: string;
}

function unitWord(token: string | undefined): Unit | undefined {
  return token ? UNIT_WORDS[normalize(token).replace(/\.$/, '')] : undefined;
}

/** Reads "200 g Karotten", "200g Karotten", "2 Zwiebeln", "1 EL Öl" or "eine Prise Salz". */
export function parseQuickEntry(text: string): QuickEntry {
  const tokens = text.trim().split(/\s+/).filter(Boolean);
  let amount: number | undefined;
  let unit: Unit | undefined;
  let i = 0;

  const glued = tokens[0]?.match(/^(\d+(?:[.,]\d+)?)([a-zA-ZäöüÄÖÜ]+\.?)$/);
  if (glued && unitWord(glued[2])) {
    amount = Number(glued[1].replace(',', '.'));
    unit = unitWord(glued[2]);
    i = 1;
  } else if (tokens.length > 1) {
    const t = normalize(tokens[0]);
    const fraction = t.match(/^(\d+)\/(\d+)$/);
    if (/^\d+([.,]\d+)?$/.test(t)) amount = Number(t.replace(',', '.'));
    else if (fraction) amount = Number(fraction[1]) / Number(fraction[2]);
    else if (NUMBER_WORDS[t] !== undefined) amount = NUMBER_WORDS[t];
    if (amount !== undefined) {
      i = 1;
      unit = unitWord(tokens[1]);
      if (unit) i = 2;
    }
  }
  return { amount, unit, query: tokens.slice(i).join(' ') };
}

/** An ingredient from a quick entry like "200 g Karotten", or nothing when no food matches. */
export function ingredientFromEntry(text: string): IngredientNode | undefined {
  const entry = parseQuickEntry(text);
  const food = searchFoods(entry.query, 1)[0];
  if (!food) return undefined;
  const fallback = defaultAmount(food);
  let unit: Unit;
  if (entry.unit) unit = entry.unit;
  else if (entry.amount === undefined) unit = fallback.unit;
  // "500 Mehl" means grams (or millilitres); "2 Zwiebeln" means the usual unit.
  else if (entry.amount >= 20) unit = food.density && !food.pieceGrams ? 'ml' : 'g';
  else unit = fallback.unit;
  return { id: newId('z'), kind: 'ingredient', foodId: food.id, amount: entry.amount ?? fallback.amount, unit };
}

export function newStep(actionId: string, label?: string): StepNode {
  return { id: newId('s'), kind: 'step', action: getAction(actionId) ? actionId : 'eigener Schritt', label };
}
