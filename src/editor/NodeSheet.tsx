import { useEffect, useState } from 'react';
import { ACTIONS, getAction } from '../data/actions';
import { getFood } from '../data/foods';
import type { GraphNode, IngredientNode, StepNode, Unit } from '../data/types';
import { FoodIcon } from '../components/FoodIcon';
import { Icon } from '../components/Icon';
import { toGrams } from '../lib/nutrition';

interface NodeSheetProps {
  node: GraphNode;
  onChange: (node: GraphNode) => void;
  onDelete: () => void;
  onClose: () => void;
}

/** Bottom sheet for the tapped node: amount and unit, or function, time and temperature. */
export function NodeSheet({ node, onChange, onDelete, onClose }: NodeSheetProps) {
  return (
    <div className="sheet-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="sheet" role="dialog" aria-label="Baustein bearbeiten">
        <span className="sheet-grip" aria-hidden="true" />
        {node.kind === 'ingredient' && <IngredientForm node={node} onChange={onChange} />}
        {node.kind === 'step' && <StepForm node={node} onChange={onChange} />}
        <div className="sheet-actions">
          {node.kind !== 'result' && (
            <button className="sheet-delete" onClick={onDelete}>
              <Icon name="trash" size={18} /> Entfernen
            </button>
          )}
          <button className="sheet-done" onClick={onClose}>
            Fertig
          </button>
        </div>
      </section>
    </div>
  );
}

const UNITS: Unit[] = ['g', 'ml', 'Stück', 'EL', 'TL', 'Prise', 'kg', 'l'];

/** Accepts "1,5" as well as "1.5". */
function parseNumber(text: string): number | undefined {
  const value = Number(text.replace(',', '.'));
  return text.trim() && Number.isFinite(value) && value >= 0 ? value : undefined;
}

function formatInput(value: number | undefined): string {
  return value === undefined ? '' : String(value).replace('.', ',');
}

/** A number field that keeps what's typed (e.g. "1,") until it is a valid number. */
function NumberField({
  label,
  value,
  onChange,
  suffix,
  autoFocus,
}: {
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  suffix?: string;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState(formatInput(value));
  useEffect(() => {
    if (parseNumber(text) !== value) setText(formatInput(value));
  }, [value]);
  return (
    <label className="sheet-field">
      <span>{label}</span>
      <span className="sheet-input">
        <input
          inputMode="decimal"
          value={text}
          autoFocus={autoFocus}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setText(e.target.value);
            onChange(parseNumber(e.target.value));
          }}
        />
        {suffix && <span className="sheet-suffix">{suffix}</span>}
      </span>
    </label>
  );
}

function IngredientForm({ node, onChange }: { node: IngredientNode; onChange: (n: GraphNode) => void }) {
  const food = getFood(node.foodId);
  const grams = food ? toGrams(node.amount, node.unit, food) : null;
  return (
    <>
      <header className="sheet-head">
        <FoodIcon foodId={node.foodId} size={40} />
        <div>
          <h2>{node.label || food?.name || node.foodId}</h2>
          <span>Wie viel?</span>
        </div>
      </header>
      <NumberField label="Menge" value={node.amount} onChange={(amount) => onChange({ ...node, amount: amount ?? 0 })} />
      <div className="sheet-units" role="radiogroup" aria-label="Einheit">
        {UNITS.map((u) => (
          <button key={u} role="radio" aria-checked={node.unit === u} className="sheet-chip" onClick={() => onChange({ ...node, unit: u })}>
            {u}
          </button>
        ))}
      </div>
      {node.unit !== 'g' && (
        <p className="sheet-note">
          {grams === null
            ? 'Für diese Einheit kenne ich das Gewicht nicht – die Nährwerte zählen sie nicht mit.'
            : `Das sind etwa ${grams < 10 ? grams.toLocaleString('de-DE', { maximumFractionDigits: 1 }) : Math.round(grams)} g.`}
        </p>
      )}
      <label className="sheet-field">
        <span>Andere Bezeichnung (optional)</span>
        <input
          className="sheet-text"
          placeholder={food?.name}
          value={node.label ?? ''}
          onChange={(e) => onChange({ ...node, label: e.target.value || undefined })}
        />
      </label>
    </>
  );
}

function StepForm({ node, onChange }: { node: StepNode; onChange: (n: GraphNode) => void }) {
  const custom = !getAction(node.action);
  return (
    <>
      <header className="sheet-head">
        <span className="sheet-step-badge">
          <Icon name="edit" size={20} />
        </span>
        <div>
          <h2>{node.label || getAction(node.action)?.label || 'Eigener Schritt'}</h2>
          <span>Was passiert hier?</span>
        </div>
      </header>
      <div className="sheet-row">
        <NumberField label="Zeit" suffix="min" value={node.minutes} onChange={(minutes) => onChange({ ...node, minutes })} />
        <NumberField
          label="Temperatur"
          suffix="°C"
          value={node.temperature}
          onChange={(temperature) => onChange({ ...node, temperature })}
        />
      </div>
      <div className="sheet-actions-grid">
        {ACTIONS.map((a) => (
          <button
            key={a.id}
            className="sheet-chip"
            aria-pressed={node.action === a.id && !node.label}
            onClick={() => onChange({ ...node, action: a.id, label: undefined })}
          >
            {a.label}
          </button>
        ))}
      </div>
      <label className="sheet-field">
        <span>Eigene Beschreibung</span>
        <input
          className="sheet-text"
          placeholder="z. B. „in Ringe schneiden“"
          autoFocus={custom && !node.label}
          value={node.label ?? ''}
          onChange={(e) => onChange({ ...node, label: e.target.value || undefined })}
        />
      </label>
    </>
  );
}
