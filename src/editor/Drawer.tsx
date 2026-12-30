import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { ACTIONS } from '../data/actions';
import { FOODS } from '../data/foods';
import type { FoodCategory } from '../data/types';
import { FoodIcon } from '../components/FoodIcon';
import { Icon } from '../components/Icon';
import { actionIcon } from '../lib/recipe';

export type DrawerItem = { kind: 'food'; foodId: string } | { kind: 'action'; actionId: string } | { kind: 'custom' };

interface DrawerProps {
  /** Dragged out of the tray and released at a screen position. */
  onDrop: (item: DrawerItem, clientX: number, clientY: number) => void;
  /** Tapped without dragging. */
  onTap: (item: DrawerItem) => void;
}

type GroupId = 'pantry' | 'vegetable' | 'meat' | 'more' | 'actions';

const GROUPS: { id: GroupId; label: string; icon?: string; categories?: FoodCategory[] }[] = [
  { id: 'pantry', label: 'Kochzutaten', icon: 'kochzutaten', categories: ['pantry', 'herbs'] },
  { id: 'vegetable', label: 'Gemüse', icon: 'karotte', categories: ['vegetable'] },
  { id: 'meat', label: 'Fleisch', icon: 'fleisch', categories: ['meat', 'fish'] },
  { id: 'more', label: 'Mehr', categories: ['dairy', 'grain', 'fruit', 'legume', 'nuts', 'drinks'] },
  { id: 'actions', label: 'Funktion', icon: 'pfanne' },
];

const MORE: { id: FoodCategory; label: string }[] = [
  { id: 'dairy', label: 'Milch & Eier' },
  { id: 'grain', label: 'Getreide & Nudeln' },
  { id: 'fruit', label: 'Obst' },
  { id: 'legume', label: 'Hülsenfrüchte' },
  { id: 'nuts', label: 'Nüsse & Samen' },
  { id: 'drinks', label: 'Getränke' },
];

const DRAG_START = 8; // px before a press turns into a drag

function normalize(s: string) {
  return s.toLocaleLowerCase('de-DE').normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function Drawer({ onDrop, onTap }: DrawerProps) {
  const [open, setOpen] = useState<GroupId | null>(null);
  const [more, setMore] = useState<FoodCategory>('dairy');
  const [query, setQuery] = useState('');
  const [ghost, setGhost] = useState<{ item: DrawerItem; x: number; y: number } | null>(null);
  const press = useRef<{ item: DrawerItem; x: number; y: number; dragging: boolean } | null>(null);

  const group = GROUPS.find((g) => g.id === open);
  const q = normalize(query.trim());
  const foods = q
    ? FOODS.filter((f) => normalize(f.name).includes(q))
    : group?.id === 'more'
      ? FOODS.filter((f) => f.category === more)
      : group?.categories
        ? FOODS.filter((f) => group.categories!.includes(f.category))
        : [];
  const showActions = !q && open === 'actions';

  // Pointer tracking lives on the window so a drag keeps working outside the tray.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const p = press.current;
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      if (!p.dragging) {
        if (Math.hypot(dx, dy) < DRAG_START) return;
        // Sideways means scrolling through the tray; anything else picks the item up.
        if (Math.abs(dx) > Math.abs(dy) * 1.2 && e.pointerType !== 'mouse') {
          press.current = null;
          return;
        }
        p.dragging = true;
      }
      setGhost({ item: p.item, x: e.clientX, y: e.clientY });
    };
    const up = (e: PointerEvent) => {
      const p = press.current;
      press.current = null;
      setGhost(null);
      if (!p) return;
      if (p.dragging) onDrop(p.item, e.clientX, e.clientY);
      else onTap(p.item);
    };
    const cancel = () => {
      press.current = null;
      setGhost(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [onDrop, onTap]);

  const start = (item: DrawerItem) => (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    press.current = { item, x: e.clientX, y: e.clientY, dragging: false };
    // Without this, iOS hands the touch to the page and stops sending moves.
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  };

  const toggle = (id: GroupId) => {
    setQuery('');
    setOpen((o) => (o === id ? null : id));
  };

  return (
    <div className="drawer">
      {(open || q) && (
        <div className="tray">
          <div className="tray-tools">
            <label className="tray-search">
              <Icon name="search" size={18} />
              <input
                type="search"
                placeholder="Zutat suchen"
                aria-label="Zutat suchen"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <button className="tray-close" aria-label="Menü schließen" onClick={() => (setOpen(null), setQuery(''))}>
              <Icon name="close" size={18} strokeWidth={2.2} />
            </button>
          </div>
          {open === 'more' && !q && (
            <div className="tray-chips">
              {MORE.map((m) => (
                <button key={m.id} className="tray-chip" aria-pressed={more === m.id} onClick={() => setMore(m.id)}>
                  {m.label}
                </button>
              ))}
            </div>
          )}
          <div className="tray-items">
            {showActions ? (
              <>
                <button className="tray-item tray-item-custom" onPointerDown={start({ kind: 'custom' })}>
                  <span className="tray-item-icon">
                    <Icon name="edit" size={22} />
                  </span>
                  <span>Eigene …</span>
                </button>
                {ACTIONS.map((a) => {
                  const icon = actionIcon(a.id);
                  return (
                    <button key={a.id} className="tray-item tray-item-action" onPointerDown={start({ kind: 'action', actionId: a.id })}>
                      <span className="tray-item-icon">
                        {icon ? <img src={icon} alt="" width={28} height={28} /> : <span className="tray-action-dot" />}
                      </span>
                      <span>{a.label}</span>
                    </button>
                  );
                })}
              </>
            ) : (
              foods.map((f) => (
                <button key={f.id} className="tray-item" onPointerDown={start({ kind: 'food', foodId: f.id })}>
                  <span className="tray-item-icon">
                    <FoodIcon foodId={f.id} size={30} />
                  </span>
                  <span>{f.name}</span>
                </button>
              ))
            )}
            {!showActions && foods.length === 0 && <p className="tray-empty">Nichts gefunden.</p>}
          </div>
          <p className="tray-hint">Nach oben auf die Fläche ziehen oder antippen</p>
        </div>
      )}

      <nav className="category-bar" aria-label="Bausteine">
        {GROUPS.map((g) => (
          <button key={g.id} className={`category-button${g.id === 'actions' ? ' is-action' : ''}`} aria-pressed={open === g.id} onClick={() => toggle(g.id)}>
            <span className="category-icon">
              {g.icon ? (
                <img src={`${import.meta.env.BASE_URL}food-icons/${g.icon}.svg`} alt="" width={30} height={30} />
              ) : (
                <Icon name="more" size={24} strokeWidth={2.4} />
              )}
            </span>
            <span>{g.label}</span>
          </button>
        ))}
      </nav>

      {ghost &&
        createPortal(
          <div className="drag-ghost" style={{ left: ghost.x, top: ghost.y }}>
            {ghost.item.kind === 'food' ? (
              <FoodIcon foodId={ghost.item.foodId} size={40} />
            ) : (
              <span className="drag-ghost-step">
                {ghost.item.kind === 'action' && actionIcon(ghost.item.actionId) ? (
                  <img src={actionIcon(ghost.item.actionId)} alt="" width={28} height={28} />
                ) : (
                  <Icon name="edit" size={22} />
                )}
              </span>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
}
