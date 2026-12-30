import type { Allergen, RecipeGraph } from '../data/types';
import { getFood } from '../data/foods';
import { formatAmount, ingredientName, stepDetails, stepLabel } from '../lib/recipe';
import { graphToTrn } from '../lib/trn';

interface TrnTableProps {
  graph: RecipeGraph;
  /** Factor for the chosen number of servings. */
  factor: number;
  /** Allergens from the profile; matching ingredients are highlighted. */
  allergies: Allergen[];
}

const STEP_SHADES = ['trn-step-1', 'trn-step-2', 'trn-step-3'];
const INGREDIENT_COL = 112;
const STEP_COL = 80;
const GAP = 3;

export function TrnTable({ graph, factor, allergies }: TrnTableProps) {
  const t = graphToTrn(graph);

  return (
    <div className="trn-scroll">
      <div
        className="trn"
        role="table"
        aria-label="Rezept als Tabelle, von links nach rechts lesen"
        style={{
          gridTemplateColumns: `${INGREDIENT_COL}px repeat(${t.columns}, minmax(${STEP_COL}px, 1fr))`,
          gridTemplateRows: `repeat(${t.rows.length}, minmax(48px, auto))`,
          minWidth: INGREDIENT_COL + t.columns * (STEP_COL + GAP),
        }}
      >
        {t.rows.map((node, row) => {
          const flagged = (getFood(node.foodId)?.allergens ?? []).some((a) => allergies.includes(a));
          return (
            <div
              key={node.id}
              role="cell"
              className={`trn-ingredient${flagged ? ' trn-flagged' : ''}`}
              style={{ gridColumn: 1, gridRow: row + 1 }}
            >
              <span className="trn-name">{ingredientName(node)}</span>
              <span className="trn-amount">{formatAmount(node, factor)}</span>
            </div>
          );
        })}
        {t.steps.map((cell) => {
          const final = cell.column === t.columns;
          const details = stepDetails(cell.node);
          return (
            <div
              key={cell.node.id}
              role="cell"
              className={`trn-step ${final ? 'trn-step-final' : STEP_SHADES[(cell.column - 1) % STEP_SHADES.length]}`}
              style={{ gridColumn: cell.column + 1, gridRow: `${cell.row + 1} / span ${cell.rowSpan}` }}
            >
              <span className="trn-step-label">{stepLabel(cell.node)}</span>
              {details && <span className="trn-step-details">{details}</span>}
            </div>
          );
        })}
        {t.empty.map(({ row, column }) => (
          <div key={`e${row}-${column}`} className="trn-empty" style={{ gridColumn: column + 1, gridRow: row + 1 }} />
        ))}
      </div>
    </div>
  );
}
