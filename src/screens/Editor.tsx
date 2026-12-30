import '@xyflow/react/dist/base.css';
import { useCallback, useEffect, useMemo, useRef, useState, type ClipboardEvent, type ReactNode } from 'react';
import { ReactFlow, ReactFlowProvider, useReactFlow, type Connection, type Edge, type NodeChangeset } from '@xyflow/react';
import type { GraphNode, IngredientNode, RecipeGraph, StepNode } from '../data/types';
import { Icon } from '../components/Icon';
import { DetailsSheet } from '../editor/DetailsSheet';
import { DotGrid, type DotGridHandle } from '../editor/DotGrid';
import { nodeTypes, type FlowNode, type NodeData } from '../editor/nodes';
import { ActionChips, IngredientPanel, rememberFood, SearchResults, StepPanel } from '../editor/panels';
import { useAuth } from '../lib/auth';
import {
  autoLayout,
  canConnect,
  combine,
  connect,
  dietOf,
  draftFromRecipe,
  draftStore,
  emptyDraft,
  finish,
  ingredientFromEntry,
  newStep,
  problemsOf,
  removeNode,
  RESULT_ID,
  totalMinutes,
  updateNode,
  type Draft,
} from '../lib/editor';
import { recipeNutrition } from '../lib/nutrition';
import { deleteRecipe, saveRecipe, useRecipes } from '../lib/recipes';
import { navigate } from '../lib/router';
import { Placeholder } from './Placeholder';

/* ---------- Choosing what to edit ---------- */

function hasContent(d: Draft): boolean {
  return d.title.trim() !== '' || d.graph.nodes.length > 1;
}

/** The node editor for a new recipe (no id) or an existing one. */
export function Editor({ id }: { id?: string }) {
  const auth = useAuth();
  const { recipes, examples, status } = useRecipes();
  const [initial, setInitial] = useState<Draft | null>(null);

  const recipe = id && !examples ? recipes.find((r) => r.id === id) : undefined;
  const waiting = Boolean(id) && !recipe && status === 'loading';

  useEffect(() => {
    if (initial || waiting) return;
    const stored = draftStore.get();
    if (stored && stored.id === id) {
      setInitial(stored);
      return;
    }
    if (stored && hasContent(stored)) {
      const name = stored.title.trim() || 'ein neues Rezept';
      if (!window.confirm(`Du hast noch einen ungespeicherten Entwurf (${name}). Verwerfen und weitermachen?`)) {
        navigate({ name: 'editor', id: stored.id }, { replace: true });
        return;
      }
    }
    if (id && !recipe) return;
    const fresh = recipe ? draftFromRecipe(recipe) : emptyDraft();
    draftStore.set(fresh);
    setInitial(fresh);
  }, [id, recipe, waiting, initial]);

  if (auth.loading || waiting) return <div className="editor" />;
  if (!auth.isAdmin) {
    return (
      <div className="app">
        <Placeholder title="Nur für den Rezept-Autor" text="Melde dich im Profil als Rezept-Autor an, um Rezepte anzulegen." />
      </div>
    );
  }
  if (id && !recipe) {
    return (
      <div className="app">
        <Placeholder title="Rezept nicht gefunden" text="Vielleicht wurde es gelöscht." />
      </div>
    );
  }
  if (!initial) return <div className="editor" />;

  return (
    <ReactFlowProvider>
      <EditorCanvas key={initial.id ?? 'new'} initial={initial} />
    </ReactFlowProvider>
  );
}

/* ---------- Helpers ---------- */

type Point = { x: number; y: number };

/** Moves blocks smoothly to their new place instead of jumping. */
function useTween(target: Record<string, Point>): Record<string, Point> {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(shown);
  shownRef.current = shown;

  useEffect(() => {
    const from = shownRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / 240);
      const ease = 1 - (1 - t) ** 3;
      const next: Record<string, Point> = {};
      for (const [id, p] of Object.entries(target)) {
        const a = from[id] ?? p;
        next[id] = { x: a.x + (p.x - a.x) * ease, y: a.y + (p.y - a.y) * ease };
      }
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

/** Height of the on-screen keyboard, so the bottom bar stays above it. */
function useKeyboardInset(): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => setInset(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);
  return inset;
}

const READABLE_ZOOM = 0.7;
const NODE_SIZE = { width: 170, height: 56 };

/**
 * Zoom that keeps text readable. If the recipe is wider than the screen, the
 * ingredients on the left stay in view – or the block just added, if given.
 */
function fitViewport(
  layout: Record<string, Point>,
  measured: Record<string, FlowNode['measured']>,
  width: number,
  height: number,
  focus: string | null,
): { x: number; y: number; zoom: number } {
  const ids = Object.keys(layout);
  if (!ids.length || !width || !height) return { x: 0, y: 0, zoom: 1 };
  const size = (id: string) => ({ w: measured[id]?.width ?? NODE_SIZE.width, h: measured[id]?.height ?? NODE_SIZE.height });
  const minX = Math.min(...ids.map((id) => layout[id].x));
  const minY = Math.min(...ids.map((id) => layout[id].y));
  const maxX = Math.max(...ids.map((id) => layout[id].x + size(id).w));
  const maxY = Math.max(...ids.map((id) => layout[id].y + size(id).h));
  const pad = 24;
  const top = 64; // stays clear of the blurred status bar strip
  const availW = width - 2 * pad;
  const availH = height - top - pad;
  const zoom = Math.max(READABLE_ZOOM, Math.min(1, availW / (maxX - minX), availH / (maxY - minY)));

  let x = (maxX - minX) * zoom <= availW ? (width - (maxX - minX) * zoom) / 2 - minX * zoom : pad - minX * zoom;
  if (focus && layout[focus]) {
    const right = (layout[focus].x + size(focus).w) * zoom + x;
    if (right > width - pad) x -= right - (width - pad);
  }
  const y = (maxY - minY) * zoom <= availH ? top + (availH - (maxY - minY) * zoom) / 2 - minY * zoom : top - minY * zoom;
  return { x, y, zoom };
}

function pointOf(e: MouseEvent | TouchEvent): Point | undefined {
  const touch = 'changedTouches' in e ? e.changedTouches[0] : undefined;
  if (touch) return { x: touch.clientX, y: touch.clientY };
  return 'clientX' in e ? { x: e.clientX, y: e.clientY } : undefined;
}

function toEdges(graph: RecipeGraph): Edge[] {
  return graph.edges.map((e) => ({ id: `${e.from}->${e.to}`, source: e.from, target: e.to }));
}

/* ---------- The canvas ---------- */

interface Toast {
  text: string;
  undo?: RecipeGraph;
}

type Drag = { id: string; over: 'trash' | string | null };

function EditorCanvas({ initial }: { initial: Draft }) {
  const flow = useReactFlow<FlowNode>();
  const grid = useRef<DotGridHandle>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const keyboard = useKeyboardInset();

  const [meta, setMeta] = useState<Draft>(initial);
  const [graph, setGraph] = useState<RecipeGraph>(initial.graph);
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [dragPos, setDragPos] = useState<Point | null>(null);
  const [measured, setMeasured] = useState<Record<string, FlowNode['measured']>>({});
  const [view, setView] = useState<'canvas' | 'details'>('canvas');
  const [toast, setToast] = useState<Toast | null>(null);
  const [rippleAt, setRippleAt] = useState<string | null>(null);

  /* Derived */

  const layout = useMemo(() => autoLayout(graph), [graph]);
  const positions = useTween(layout);
  const problems = useMemo(() => problemsOf({ ...meta, graph }), [meta, graph]);
  const minutes = useMemo(() => totalMinutes(graph), [graph]);
  const kcal = useMemo(() => recipeNutrition(graph).total.kcal / Math.max(1, meta.servings), [graph, meta.servings]);

  const draft = useMemo<Draft>(() => {
    let d: Draft = { ...meta, graph };
    if (!meta.dietManual) d = { ...d, ...dietOf(graph) };
    if (!meta.timeManual) d = { ...d, timeMinutes: minutes };
    return d;
  }, [meta, graph, minutes]);

  useEffect(() => draftStore.set(draft), [draft]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Keep the recipe readable and in view when blocks come or go.
  const count = graph.nodes.length;
  const focusRef = useRef<string | null>(null);
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const measuredRef = useRef(measured);
  measuredRef.current = measured;
  const firstFit = useRef(true);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const el = canvasRef.current;
      if (!el) return;
      const viewport = fitViewport(layoutRef.current, measuredRef.current, el.clientWidth, el.clientHeight, focusRef.current);
      void flow.setViewport(viewport, { duration: firstFit.current ? 0 : 260 });
      firstFit.current = false;
      focusRef.current = null;
    }, firstFit.current ? 60 : 280);
    return () => window.clearTimeout(timer);
  }, [count, flow]);

  // A ripple where a new block appears.
  useEffect(() => {
    if (!rippleAt) return;
    const timer = window.setTimeout(() => {
      const el = document.querySelector(`.react-flow__node[data-id="${CSS.escape(rippleAt)}"]`);
      const r = el?.getBoundingClientRect();
      if (r) grid.current?.ripple(r.left + r.width / 2, r.top + r.height / 2);
      setRippleAt(null);
    }, 560);
    return () => window.clearTimeout(timer);
  }, [rippleAt]);

  const nodes = useMemo<FlowNode[]>(() => {
    const loose = new Set(problems.unconnected);
    return graph.nodes.map((node) => {
      const data: NodeData = {
        node,
        loose: loose.has(node.id),
        picked: selected.includes(node.id),
        target: drag?.over === node.id,
      };
      if (node.kind === 'result') Object.assign(data, { title: meta.title, minutes, kcal });
      return {
        id: node.id,
        type: node.kind,
        position: drag?.id === node.id && dragPos ? dragPos : (positions[node.id] ?? layout[node.id] ?? { x: 0, y: 0 }),
        data,
        measured: measured[node.id],
        draggable: node.kind !== 'result',
        selectable: false,
        deletable: false,
      };
    });
  }, [graph, problems.unconnected, selected, drag, dragPos, positions, layout, measured, meta.title, minutes, kcal]);

  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  /* Changing the graph, with undo */

  const change = (next: RecipeGraph, text?: string) => {
    if (text) setToast({ text, undo: graph });
    setGraph(next);
  };

  const addIngredient = (node: IngredientNode) => {
    rememberFood(node.foodId);
    setGraph((g) => ({ ...g, nodes: [...g.nodes, node] }));
    // Collected ingredients stay selected, ready for "Was passiert damit?".
    setSelected((s) => [...s, node.id]);
    setQuery('');
    if (searching) searchRef.current?.focus();
    focusRef.current = node.id;
    setRippleAt(node.id);
  };

  const addStep = (actionId: string, label?: string) => {
    const step = newStep(actionId, label);
    setGraph((g) => combine(g, selected, step));
    setSelected([step.id]);
    setQuery('');
    focusRef.current = step.id;
    setSearching(false);
    searchRef.current?.blur();
    setRippleAt(step.id);
  };

  const finishSelection = () => {
    change(finish(graph, selected));
    setSelected([]);
    setRippleAt(RESULT_ID);
  };

  const remove = (id: string) => {
    change(removeNode(graph, id), 'Baustein entfernt');
    setSelected((s) => s.filter((x) => x !== id));
  };

  const edit = (node: GraphNode) => setGraph((g) => updateNode(g, node));

  /* Search */

  const submitSearch = () => {
    const node = ingredientFromEntry(query);
    if (node) addIngredient(node);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*[-•*]\s*/, '').trim())
      .filter(Boolean);
    if (lines.length < 2) return;
    e.preventDefault();
    const found = lines.map(ingredientFromEntry).filter((n): n is IngredientNode => Boolean(n));
    found.forEach((n) => rememberFood(n.foodId));
    setGraph((g) => ({ ...g, nodes: [...g.nodes, ...found] }));
    setSelected((s) => [...s, ...found.map((n) => n.id)]);
    const missed = lines.length - found.length;
    setToast({ text: missed ? `${found.length} Zutaten eingefügt, ${missed} nicht erkannt` : `${found.length} Zutaten eingefügt` });
  };

  const closeSearch = () => {
    setSearching(false);
    setQuery('');
    searchRef.current?.blur();
  };

  /* Canvas events */

  const onNodesChange = useCallback((changes: NodeChangeset<FlowNode>) => {
    const next = changes.applyTo(nodesRef.current);
    setMeasured((m) => {
      let changed = false;
      const out = { ...m };
      for (const n of next) {
        if (n.measured && (n.measured.width !== m[n.id]?.width || n.measured.height !== m[n.id]?.height)) {
          out[n.id] = n.measured;
          changed = true;
        }
      }
      return changed ? out : m;
    });
    const dragged = next.find((n) => n.dragging);
    if (dragged) setDragPos(dragged.position);
  }, []);

  const dragOver = (e: MouseEvent | TouchEvent, id: string): Drag['over'] => {
    const p = pointOf(e);
    if (!p) return null;
    const trash = trashRef.current?.getBoundingClientRect();
    if (trash && p.y >= trash.top - 12) return 'trash';
    const hit = document
      .elementsFromPoint(p.x, p.y)
      .map((el) => el.closest('.react-flow__node')?.getAttribute('data-id'))
      .find((other) => other && other !== id);
    return hit && canConnect(graph, id, hit) ? hit : null;
  };

  const onConnect = (c: Connection) => change(connect(graph, c.source, c.target));

  const onNodeClick = (id: string) => {
    if (id === RESULT_ID) {
      if (selected.length) finishSelection();
      else setView('details');
      return;
    }
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  /* Leaving */

  const close = () => {
    if (!hasContent(draft)) draftStore.set(null);
    navigate(meta.id ? { name: 'recipe', id: meta.id } : { name: 'home' });
  };

  const discard = () => {
    if (!window.confirm(meta.id ? 'Alle Änderungen verwerfen?' : 'Diesen Entwurf verwerfen?')) return;
    draftStore.set(null);
    navigate(meta.id ? { name: 'recipe', id: meta.id } : { name: 'home' }, { replace: true });
  };

  const save = async () => {
    const { dietManual: _d, timeManual: _t, ...recipe } = draft;
    const savedId = await saveRecipe(recipe);
    draftStore.set(null);
    navigate({ name: 'recipe', id: savedId }, { replace: true });
  };

  const removeRecipe = async () => {
    await deleteRecipe(meta.id!);
    draftStore.set(null);
    navigate({ name: 'home' }, { replace: true });
  };

  /* Bottom panel content */

  const one = selected.length === 1 ? graph.nodes.find((n) => n.id === selected[0]) : undefined;
  let panel: ReactNode = null;
  if (searching || query) {
    panel = <SearchResults query={query} stepsFirst={selected.length > 0} onIngredient={addIngredient} onStep={addStep} />;
  } else if (one?.kind === 'ingredient') {
    panel = (
      <>
        <IngredientPanel node={one} onChange={edit} onDelete={() => remove(one.id)} />
        <SelectionHint count={1} onStep={addStep} onFinish={finishSelection} />
      </>
    );
  } else if (one?.kind === 'step') {
    panel = (
      <>
        <StepPanel key={one.id} node={one} onChange={(n: StepNode) => edit(n)} onDelete={() => remove(one.id)} />
        <SelectionHint count={1} onStep={addStep} onFinish={finishSelection} />
      </>
    );
  } else if (selected.length > 1) {
    panel = <SelectionHint count={selected.length} onStep={addStep} onFinish={finishSelection} />;
  } else if (graph.nodes.length === 1) {
    panel = (
      <p className="editor-hint">
        Such unten deine erste Zutat – gern gleich mit Menge, z. B. <strong>„200 g Karotten“</strong>.
      </p>
    );
  }

  const loose = problems.unconnected.length;

  return (
    <div className="editor" style={{ bottom: keyboard }}>
      <div className="editor-canvas" ref={canvasRef}>
        <ReactFlow<FlowNode>
          nodes={nodes}
          edges={toEdges(graph)}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onConnect={onConnect}
          isValidConnection={(c) => canConnect(graph, c.source, c.target)}
          onNodeClick={(_, n) => onNodeClick(n.id)}
          onNodeDragStart={(_, n) => setDrag({ id: n.id, over: null })}
          onNodeDrag={(e, n) => {
            const over = dragOver(e, n.id);
            if (over !== drag?.over) setDrag({ id: n.id, over });
          }}
          onNodeDragStop={(e, n) => {
            const over = dragOver(e, n.id);
            setDrag(null);
            setDragPos(null);
            if (over === 'trash') remove(n.id);
            else if (over) {
              change(connect(graph, n.id, over));
              setRippleAt(over);
            }
          }}
          onEdgeClick={(_, e) =>
            change({ ...graph, edges: graph.edges.filter((x) => !(x.from === e.source && x.to === e.target)) }, 'Verbindung gelöst')
          }
          onPaneClick={(e) => {
            grid.current?.ripple(e.clientX, e.clientY);
            setSelected([]);
            if (searching) closeSearch();
          }}
          defaultEdgeOptions={{ className: 'fedge' }}
          minZoom={0.3}
          maxZoom={2}
          connectionRadius={40}
          nodeDragThreshold={6}
          elementsSelectable={false}
          deleteKeyCode={null}
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
        >
          <DotGrid ref={grid} />
        </ReactFlow>

        {toast && (
          <div className="editor-toast" role="status">
            {toast.text}
            {toast.undo && (
              <button
                onClick={() => {
                  setGraph(toast.undo!);
                  setToast(null);
                }}
              >
                <Icon name="undo" size={16} strokeWidth={2.2} /> Rückgängig
              </button>
            )}
          </div>
        )}
      </div>

      <div className={`editor-bottom${keyboard ? ' has-keyboard' : ''}`}>
        {panel && !drag && <div className="editor-panel">{panel}</div>}

        {drag ? (
          <div ref={trashRef} className={`editor-trash${drag.over === 'trash' ? ' is-over' : ''}`}>
            <Icon name="trash" size={26} strokeWidth={2} />
            {drag.over === 'trash' ? 'Loslassen zum Entfernen' : drag.over ? 'Loslassen zum Verbinden' : 'Hierher ziehen zum Entfernen'}
          </div>
        ) : (
          <div className="editor-bar">
            <button
              className="editor-bar-button"
              aria-label={searching ? 'Suche schließen' : 'Editor schließen'}
              onClick={searching ? closeSearch : close}
            >
              <Icon name={searching ? 'back' : 'close'} size={22} strokeWidth={2} />
            </button>
            <label className="editor-search">
              <Icon name="search" size={19} />
              <input
                ref={searchRef}
                type="text"
                enterKeyHint="done"
                autoComplete="off"
                autoCorrect="off"
                placeholder={selected.length ? 'Was passiert damit?' : 'Zutat oder Schritt …'}
                aria-label="Zutat oder Schritt suchen"
                value={query}
                onFocus={() => setSearching(true)}
                onChange={(e) => setQuery(e.target.value)}
                onPaste={onPaste}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    submitSearch();
                  }
                }}
              />
              {query && (
                <button className="editor-search-clear" aria-label="Suche leeren" onClick={() => setQuery('')}>
                  <Icon name="close" size={16} strokeWidth={2.4} />
                </button>
              )}
            </label>
            {!searching && (
              <button className="editor-next" onClick={() => setView('details')}>
                Weiter
                {loose > 0 && graph.nodes.length > 1 && (
                  <span className="editor-badge" aria-label={`${loose} lose`}>
                    {loose}
                  </span>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {view === 'details' && (
        <DetailsSheet
          draft={draft}
          computedMinutes={minutes}
          onChange={(d) => setMeta({ ...d })}
          onClose={() => setView('canvas')}
          onSave={save}
          onDelete={meta.id ? removeRecipe : undefined}
          onDiscard={discard}
        />
      )}
    </div>
  );
}

function SelectionHint({ count, onStep, onFinish }: { count: number; onStep: (id: string) => void; onFinish: () => void }) {
  return (
    <div className="selection">
      <p className="results-label">{count === 1 ? 'Was passiert damit?' : `${count} ausgewählt – was passiert damit?`}</p>
      <ActionChips onStep={onStep} onFinish={onFinish} />
    </div>
  );
}
