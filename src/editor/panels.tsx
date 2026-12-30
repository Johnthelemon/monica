import { useEffect, useState, type ReactNode } from 'react';
import { COMMON_ACTIONS, getAction } from '../data/actions';
import { getFood } from '../data/foods';
import type { Heat, IngredientNode, OvenMode, StepNode } from '../data/types';
import { FoodIcon } from '../components/FoodIcon';
import { Icon } from '../components/Icon';
import {
  AMOUNT_PRESETS,
  defaultAmount,
  ingredientFromEntry,
  newId,
  parseQuickEntry,
  searchActions,
  searchFoods,
  unitsFor,
} from '../lib/editor';
import { toGrams } from '../lib/nutrition';
import { actionIcon, formatAmount, HEAT_LABELS, ingredientName, OVEN_LABELS, stepLabel } from '../lib/recipe';
import { createStore } from '../lib/store';

/* ---------- Recently used foods ---------- */

const recent = createStore<string[]>([], 'monica.recentFoods.v1');
const STARTERS = ['zwiebel', 'knoblauch', 'salz', 'pfeffer', 'olivenoel', 'butter'];

export function rememberFood(foodId: string) {
  recent.set([foodId, ...recent.get().filter((id) => id !== foodId)].slice(0, 10));
}

/* ---------- Search results (F-11, F-13) ---------- */

interface SearchResultsProps {
  query: string;
  /** Something is selected, so steps are the likely next choice. */
  stepsFirst: boolean;
  onIngredient: (node: IngredientNode) => void;
  onStep: (actionId: string, label?: string) => void;
}

export function SearchResults({ query, stepsFirst, onIngredient, onStep }: SearchResultsProps) {
  const recentIds = recent.use();
  const entry = parseQuickEntry(query);
  const hasAmount = entry.amount !== undefined;
  const foods = query.trim() ? searchFoods(entry.query || query, 5) : [];
  const actions = query.trim() && !hasAmount ? searchActions(query, 3) : [];

  const addFood = (foodId: string) => {
    const parsed = ingredientFromEntry(query);
    const node: IngredientNode =
      parsed && parsed.foodId === foodId ? parsed : { id: newId('z'), kind: 'ingredient', foodId, ...defaultAmount(getFood(foodId)) };
    onIngredient(node);
  };

  if (!query.trim()) {
    const ids = [...recentIds, ...STARTERS.filter((id) => !recentIds.includes(id))].slice(0, 8);
    return (
      <div className="results">
        {stepsFirst && <ActionChips onStep={onStep} />}
        <p className="results-label">{recentIds.length ? 'Zuletzt benutzt' : 'Häufig'}</p>
        <div className="chip-row">
          {ids.map((id) => (
            <button key={id} className="pchip" onClick={() => addFood(id)}>
              <FoodIcon foodId={id} size={20} /> {getFood(id)?.name}
            </button>
          ))}
        </div>
        <p className="results-tip">Tipp: Schreib gleich die Menge dazu, z. B. „200 g Karotten“ oder „2 Zwiebeln“.</p>
      </div>
    );
  }

  const foodRows = foods.map((f) => {
    const parsed = ingredientFromEntry(query);
    const preview = parsed && parsed.foodId === f.id ? parsed : undefined;
    return (
      <button key={f.id} className="result-row" onClick={() => addFood(f.id)}>
        <FoodIcon foodId={f.id} size={28} />
        <span className="result-name">{f.name}</span>
        {preview && <span className="result-amount">{formatAmount(preview)}</span>}
        <Icon name="plus" size={18} strokeWidth={2.2} />
      </button>
    );
  });
  const actionRows = actions.map((a) => (
    <button key={a.id} className="result-row result-row-step" onClick={() => onStep(a.id)}>
      <StepBadge actionId={a.id} />
      <span className="result-name">{a.label}</span>
      <span className="result-kind">Schritt</span>
      <Icon name="plus" size={18} strokeWidth={2.2} />
    </button>
  ));

  return (
    <div className="results">
      {stepsFirst ? [...actionRows, ...foodRows] : [...foodRows, ...actionRows]}
      {!hasAmount && (
        <button className="result-row result-row-step" onClick={() => onStep('eigener Schritt', query.trim())}>
          <StepBadge />
          <span className="result-name">„{query.trim()}“</span>
          <span className="result-kind">eigener Schritt</span>
          <Icon name="plus" size={18} strokeWidth={2.2} />
        </button>
      )}
      {foods.length === 0 && hasAmount && <p className="results-tip">Diese Zutat kenne ich noch nicht.</p>}
    </div>
  );
}

function StepBadge({ actionId }: { actionId?: string }) {
  const icon = actionId ? actionIcon(actionId) : undefined;
  return <span className="step-badge">{icon ? <img src={icon} alt="" width={20} height={20} /> : <Icon name="edit" size={16} />}</span>;
}

/** Quick choices for "Was passiert damit?". */
export function ActionChips({ onStep, onFinish }: { onStep: (actionId: string) => void; onFinish?: () => void }) {
  return (
    <div className="chip-row">
      {COMMON_ACTIONS.map((id) => (
        <button key={id} className="pchip pchip-step" onClick={() => onStep(id)}>
          {getAction(id)?.label}
        </button>
      ))}
      {onFinish && (
        <button className="pchip pchip-finish" onClick={onFinish}>
          <Icon name="hat" size={16} strokeWidth={2.2} /> ins Gericht
        </button>
      )}
    </div>
  );
}

/* ---------- Number field ---------- */

function parseNumber(text: string): number | undefined {
  const value = Number(text.replace(',', '.'));
  return text.trim() && Number.isFinite(value) && value >= 0 ? value : undefined;
}

function formatInput(value: number | undefined): string {
  return value === undefined ? '' : String(value).replace('.', ',');
}

/** Keeps what's typed (e.g. "1,") until it is a valid number. */
function NumberField({ value, onChange, suffix, label }: { value: number | undefined; onChange: (v: number | undefined) => void; suffix: string; label: string }) {
  const [text, setText] = useState(formatInput(value));
  useEffect(() => {
    if (parseNumber(text) !== value) setText(formatInput(value));
  }, [value]);
  return (
    <label className="pfield">
      <input
        inputMode="decimal"
        aria-label={label}
        value={text}
        placeholder="–"
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseNumber(e.target.value));
        }}
      />
      <span>{suffix}</span>
    </label>
  );
}

function Chips<T extends string | number>({
  options,
  value,
  onChange,
  label,
  render = String,
}: {
  options: readonly T[];
  value: T | undefined;
  onChange: (v: T | undefined) => void;
  label: string;
  render?: (v: T) => string;
}) {
  return (
    <div className={`chip-row${options.length <= 3 ? ' chip-row-wrap' : ''}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={String(o)} role="radio" aria-checked={value === o} className="pchip" onClick={() => onChange(value === o ? undefined : o)}>
          {render(o)}
        </button>
      ))}
    </div>
  );
}

/* ---------- Editing the selected block ---------- */

function PanelHead({ icon, title, onDelete }: { icon: ReactNode; title: string; onDelete: () => void }) {
  return (
    <header className="panel-head">
      {icon}
      <strong>{title}</strong>
      <button className="panel-delete" aria-label="Baustein entfernen" onClick={onDelete}>
        <Icon name="trash" size={18} />
      </button>
    </header>
  );
}

export function IngredientPanel({ node, onChange, onDelete }: { node: IngredientNode; onChange: (n: IngredientNode) => void; onDelete: () => void }) {
  const food = getFood(node.foodId);
  const units = unitsFor(food);
  const shownUnits = units.includes(node.unit) ? units : [node.unit, ...units];
  const grams = food ? toGrams(node.amount, node.unit, food) : null;
  return (
    <div className="panel">
      <PanelHead icon={<FoodIcon foodId={node.foodId} size={28} />} title={ingredientName(node)} onDelete={onDelete} />
      <div className="panel-line">
        <NumberField label="Menge" suffix={node.unit} value={node.amount} onChange={(amount) => onChange({ ...node, amount: amount ?? 0 })} />
        <Chips label="Schnellwahl" options={AMOUNT_PRESETS[node.unit]} value={node.amount} onChange={(a) => a !== undefined && onChange({ ...node, amount: a })} render={(a) => String(a).replace('.', ',')} />
      </div>
      <div className="panel-line">
        <Chips label="Einheit" options={shownUnits} value={node.unit} onChange={(u) => u && onChange({ ...node, unit: u })} />
        {node.unit !== 'g' && grams !== null && <span className="panel-note">≈ {grams < 10 ? grams.toLocaleString('de-DE', { maximumFractionDigits: 1 }) : Math.round(grams)} g</span>}
      </div>
    </div>
  );
}

const HEATS: Heat[] = ['low', 'medium', 'high'];
const OVEN_MODES: OvenMode[] = ['conventional', 'fan'];
const TEMPERATURES = [160, 180, 200, 220];
const MINUTES = [5, 10, 15, 20, 30, 45, 60];

/** Only the settings that make sense for this step (F-12). */
export function StepPanel({ node, onChange, onDelete }: { node: StepNode; onChange: (n: StepNode) => void; onDelete: () => void }) {
  const action = getAction(node.action);
  const options = action?.options;
  const [renaming, setRenaming] = useState(!action && !node.label);
  const minutes = (
    <div className="panel-line">
      <NumberField label="Dauer" suffix="min" value={node.minutes} onChange={(m) => onChange({ ...node, minutes: m })} />
      <Chips label="Dauer" options={MINUTES} value={node.minutes} onChange={(m) => onChange({ ...node, minutes: m })} />
    </div>
  );

  return (
    <div className="panel">
      <PanelHead icon={<StepBadge actionId={node.action} />} title={stepLabel(node)} onDelete={onDelete} />
      {options === 'cut' && action?.styles && (
        <Chips label="Wie?" options={action.styles} value={node.style} onChange={(style) => onChange({ ...node, style })} />
      )}
      {options === 'fry' && (
        <>
          <Chips label="Hitze" options={HEATS} value={node.heat} onChange={(heat) => onChange({ ...node, heat })} render={(h) => HEAT_LABELS[h]} />
          {minutes}
        </>
      )}
      {(options === 'boil' || options === 'time') && minutes}
      {(options === 'bake' || !action) && (
        <>
          <div className="panel-line">
            <NumberField label="Temperatur" suffix="°C" value={node.temperature} onChange={(t) => onChange({ ...node, temperature: t })} />
            <Chips label="Temperatur" options={TEMPERATURES} value={node.temperature} onChange={(t) => onChange({ ...node, temperature: t })} render={(t) => `${t}°`} />
          </div>
          {options === 'bake' && (
            <Chips label="Ofen" options={OVEN_MODES} value={node.ovenMode} onChange={(ovenMode) => onChange({ ...node, ovenMode })} render={(m) => OVEN_LABELS[m]} />
          )}
          {minutes}
        </>
      )}
      {options === 'none' && !renaming && <p className="panel-note">Hier braucht es keine weiteren Angaben.</p>}
      {renaming ? (
        <input
          className="panel-text"
          autoFocus
          placeholder="Eigener Text, z. B. „unterheben“"
          value={node.label ?? ''}
          onChange={(e) => onChange({ ...node, label: e.target.value || undefined })}
        />
      ) : (
        <button className="panel-link" onClick={() => setRenaming(true)}>
          Eigenen Text verwenden
        </button>
      )}
    </div>
  );
}
