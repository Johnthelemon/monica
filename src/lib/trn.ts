import type { GraphNode, IngredientNode, RecipeGraph, StepNode } from '../data/types';

/*
 * Converts a recipe graph into a Tabular Recipe Notation table.
 *
 * The graph is a tree rooted at the result node: every node feeds into at most
 * one other node. Ingredients become the rows (first column); each step becomes
 * a cell that spans the rows of all ingredients that flow into it, placed one
 * column to the right of its right-most input step.
 */

export interface TrnStepCell {
  node: StepNode;
  /** 1-based column (column 0 holds the ingredients). */
  column: number;
  /** 0-based first row and number of rows covered. */
  row: number;
  rowSpan: number;
  /** True for the synthetic final cell when several branches meet at the result. */
  synthetic?: boolean;
}

export interface TrnTable {
  rows: IngredientNode[];
  steps: TrnStepCell[];
  columns: number;
  /** Positions not covered by any step cell. */
  empty: { row: number; column: number }[];
  /** Ingredient or step ids that do not lead to the result. */
  unconnected: string[];
}

export const SYNTHETIC_FINAL_ID = '__final__';

export function graphToTrn(graph: RecipeGraph): TrnTable {
  const nodes = new Map<string, GraphNode>(graph.nodes.map((n) => [n.id, n]));
  const inputs = new Map<string, string[]>();
  for (const e of graph.edges) {
    if (!nodes.has(e.from) || !nodes.has(e.to)) continue;
    const list = inputs.get(e.to) ?? [];
    list.push(e.from);
    inputs.set(e.to, list);
  }

  const result = graph.nodes.find((n) => n.kind === 'result');
  const rows: IngredientNode[] = [];
  const steps: TrnStepCell[] = [];
  const visited = new Set<string>();

  // Returns the column of the subtree rooted at `id` (0 for an ingredient).
  function visit(id: string): { column: number; firstRow: number; rowCount: number } {
    const node = nodes.get(id);
    if (!node || visited.has(id)) return { column: 0, firstRow: rows.length, rowCount: 0 };
    visited.add(id);

    if (node.kind === 'ingredient') {
      rows.push(node);
      return { column: 0, firstRow: rows.length - 1, rowCount: 1 };
    }

    const firstRow = rows.length;
    let maxChildColumn = 0;
    for (const child of inputs.get(id) ?? []) {
      maxChildColumn = Math.max(maxChildColumn, visit(child).column);
    }
    const rowCount = rows.length - firstRow;

    if (node.kind === 'step') {
      const column = maxChildColumn + 1;
      steps.push({ node, column, row: firstRow, rowSpan: rowCount });
      return { column, firstRow, rowCount };
    }
    return { column: maxChildColumn, firstRow, rowCount };
  }

  if (result) {
    const finalInputs = inputs.get(result.id) ?? [];
    const top = visit(result.id);
    const lastIsSingleStep = finalInputs.length === 1 && nodes.get(finalInputs[0])?.kind === 'step';
    if (!lastIsSingleStep && top.rowCount > 0) {
      steps.push({
        node: { id: SYNTHETIC_FINAL_ID, kind: 'step', action: 'servieren' },
        column: top.column + 1,
        row: 0,
        rowSpan: rows.length,
        synthetic: true,
      });
    }
  }

  const columns = steps.reduce((max, s) => Math.max(max, s.column), 0);

  const covered = new Set<string>();
  for (const s of steps) {
    for (let r = s.row; r < s.row + s.rowSpan; r++) covered.add(`${r}:${s.column}`);
  }
  const empty: { row: number; column: number }[] = [];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 1; c <= columns; c++) {
      if (!covered.has(`${r}:${c}`)) empty.push({ row: r, column: c });
    }
  }

  const unconnected = graph.nodes
    .filter((n) => n.kind !== 'result' && !visited.has(n.id))
    .map((n) => n.id);

  return { rows, steps, columns, empty, unconnected };
}
