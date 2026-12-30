import '@xyflow/react/dist/base.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeChangeset,
  type NodeChangeset,
} from '@xyflow/react';
import { getFood } from '../data/foods';
import type { Food, GraphEdge, GraphNode, RecipeGraph } from '../data/types';
import { Icon } from '../components/Icon';
import { TrnTable } from '../components/TrnTable';
import { DetailsSheet } from '../editor/DetailsSheet';
import { DotGrid, type DotGridHandle } from '../editor/DotGrid';
import { Drawer, type DrawerItem } from '../editor/Drawer';
import { NodeSheet } from '../editor/NodeSheet';
import { nodeTypes, type FlowNode } from '../editor/nodes';
import { useAuth } from '../lib/auth';
import {
  canConnect,
  connect,
  dietOf,
  draftFromRecipe,
  draftStore,
  emptyDraft,
  newId,
  problemsOf,
  withLayout,
  type Draft,
} from '../lib/editor';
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

/* ---------- Converting between the recipe graph and React Flow ---------- */

function toFlowNodes(recipeGraph: RecipeGraph): FlowNode[] {
  const graph = withLayout(recipeGraph);
  return graph.nodes.map((node) => ({
    id: node.id,
    type: node.kind,
    position: graph.layout?.[node.id] ?? { x: 0, y: 0 },
    data: { node },
    deletable: false,
  }));
}

function toFlowEdges(edges: GraphEdge[]): Edge[] {
  return edges.map((e) => ({ id: `${e.from}->${e.to}`, source: e.from, target: e.to }));
}

function toGraph(nodes: FlowNode[], edges: Edge[]): RecipeGraph {
  return {
    nodes: nodes.map((n) => n.data.node),
    edges: edges.map((e) => ({ from: e.source, to: e.target })),
    layout: Object.fromEntries(nodes.map((n) => [n.id, { x: Math.round(n.position.x), y: Math.round(n.position.y) }])),
  };
}

/** A sensible starting amount, so a dropped ingredient already counts. */
function defaultAmount(food: Food | undefined): Pick<Extract<GraphNode, { kind: 'ingredient' }>, 'amount' | 'unit'> {
  if (!food) return { amount: 100, unit: 'g' };
  if (food.aisle === 'spices') return { amount: 1, unit: 'Prise' };
  if (food.pieceGrams) return { amount: 1, unit: 'Stück' };
  if (food.category === 'pantry' && food.tbspGrams) return { amount: 1, unit: 'EL' };
  if (food.density) return { amount: 200, unit: 'ml' };
  return { amount: 100, unit: 'g' };
}

function createNode(item: DrawerItem): GraphNode {
  if (item.kind === 'food') {
    return { id: newId('z'), kind: 'ingredient', foodId: item.foodId, ...defaultAmount(getFood(item.foodId)) };
  }
  return { id: newId('s'), kind: 'step', action: item.kind === 'action' ? item.actionId : 'eigener Schritt' };
}

/* ---------- The canvas ---------- */

interface Toast {
  text: string;
  undo?: () => void;
}

const NODE_HALF = { x: 75, y: 26 };
/** Offsets for a block dropped onto another one. */
const COLUMN_GAP = 200;
const ROW_GAP = 70;

function EditorCanvas({ initial }: { initial: Draft }) {
  const flow = useReactFlow<FlowNode>();
  const grid = useRef<DotGridHandle>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [meta, setMeta] = useState<Draft>(initial);
  const [nodes, setNodes] = useState<FlowNode[]>(() => toFlowNodes(initial.graph));
  const [edges, setEdges] = useState<Edge[]>(() => toFlowEdges(initial.graph.edges));
  const [sheet, setSheet] = useState<string | null>(null);
  const [view, setView] = useState<'canvas' | 'table' | 'details'>('canvas');
  const [toast, setToast] = useState<Toast | null>(null);
  const tapCount = useRef(0);

  const graph = useMemo(() => toGraph(nodes, edges), [nodes, edges]);
  const draft = useMemo<Draft>(() => {
    const d = { ...meta, graph };
    return meta.dietManual ? d : { ...d, ...dietOf(graph) };
  }, [meta, graph]);
  const problems = useMemo(() => problemsOf(draft), [draft]);

  useEffect(() => draftStore.set(draft), [draft]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const shownNodes = useMemo(() => {
    const loose = new Set(problems.unconnected);
    return nodes.map((n) => ({ ...n, data: { ...n.data, loose: loose.has(n.id), title: meta.title } }));
  }, [nodes, problems.unconnected, meta.title]);

  const setGraphEdges = (next: GraphEdge[]) => setEdges(toFlowEdges(next));

  /* Adding from the drawer */

  const add = useCallback(
    (item: DrawerItem, clientX: number, clientY: number, targetId?: string) => {
      const node = createNode(item);
      const at = flow.screenToFlowPosition({ x: clientX, y: clientY });
      let position = { x: at.x - NODE_HALF.x, y: at.y - NODE_HALF.y };

      // Dropped onto another block: connect them right away and put the new one beside it.
      const target = targetId ? graph.nodes.find((n) => n.id === targetId) : undefined;
      const targetAt = targetId ? graph.layout?.[targetId] : undefined;
      if (target && targetAt) {
        let g: RecipeGraph = { ...graph, nodes: [...graph.nodes, node] };
        if (node.kind === 'ingredient' || target.kind === 'result') {
          const inputs = g.edges.filter((e) => e.to === target.id).length;
          g = connect(g, node.id, target.id);
          position = { x: targetAt.x - COLUMN_GAP, y: targetAt.y + inputs * ROW_GAP };
        } else {
          // A new step goes between the block and wherever it led before.
          const after = g.edges.find((e) => e.from === target.id)?.to;
          g = connect(g, target.id, node.id);
          if (after) g = connect(g, node.id, after);
          position = { x: targetAt.x + COLUMN_GAP, y: targetAt.y - ROW_GAP };
        }
        setGraphEdges(g.edges);
      }

      setNodes((ns) => [...ns, { id: node.id, type: node.kind, position, data: { node }, deletable: false }]);

      grid.current?.ripple(clientX, clientY);
      if (item.kind === 'custom') setSheet(node.id);
    },
    [flow, graph],
  );

  const onDrop = useCallback(
    (item: DrawerItem, clientX: number, clientY: number) => {
      const el = document.elementFromPoint(clientX, clientY);
      if (!el?.closest('.editor-canvas')) return;
      const targetId = el.closest('.react-flow__node')?.getAttribute('data-id') ?? undefined;
      add(item, clientX, clientY, targetId);
    },
    [add],
  );

  const onTap = useCallback(
    (item: DrawerItem) => {
      const rect = canvasRef.current!.getBoundingClientRect();
      const n = tapCount.current++ % 6;
      add(item, rect.left + rect.width / 2 + (n % 3) * 18 - 18, rect.top + rect.height * 0.45 + n * 22 - 44);
    },
    [add],
  );

  /* Canvas events */

  const onNodesChange = useCallback((changes: NodeChangeset<FlowNode>) => setNodes((ns) => changes.applyTo(ns)), []);
  const onEdgesChange = useCallback((changes: EdgeChangeset<Edge>) => setEdges((es) => changes.applyTo(es)), []);

  const isValidConnection = useCallback(
    (c: Connection | Edge) => canConnect(graph, c.source, c.target),
    [graph],
  );

  const onConnect = useCallback(
    (c: Connection) => {
      setGraphEdges(connect(graph, c.source, c.target).edges);
      const target = canvasRef.current?.querySelector(`.react-flow__node[data-id="${CSS.escape(c.target)}"]`);
      const r = target?.getBoundingClientRect();
      if (r) grid.current?.ripple(r.left, r.top + r.height / 2);
    },
    [graph],
  );

  const removeEdge = (edge: Edge) => {
    const before = edges;
    setEdges(edges.filter((e) => e.id !== edge.id));
    setToast({ text: 'Verbindung gelöst', undo: () => setEdges(before) });
  };

  const removeNode = (id: string) => {
    const beforeNodes = nodes;
    const beforeEdges = edges;
    setNodes(nodes.filter((n) => n.id !== id));
    setEdges(edges.filter((e) => e.source !== id && e.target !== id));
    setSheet(null);
    setToast({
      text: 'Baustein entfernt',
      undo: () => {
        setNodes(beforeNodes);
        setEdges(beforeEdges);
      },
    });
  };

  const updateNode = (node: GraphNode) =>
    setNodes((ns) => ns.map((n) => (n.id === node.id ? { ...n, data: { ...n.data, node } } : n)));

  /* Leaving */

  const close = () => {
    if (!hasContent(draft)) draftStore.set(null);
    navigate(meta.id ? { name: 'recipe', id: meta.id } : { name: 'home' });
  };

  const discard = () => {
    const question = meta.id ? 'Alle Änderungen verwerfen?' : 'Diesen Entwurf verwerfen?';
    if (!window.confirm(question)) return;
    draftStore.set(null);
    navigate(meta.id ? { name: 'recipe', id: meta.id } : { name: 'home' }, { replace: true });
  };

  const save = async () => {
    const { dietManual: _manual, ...recipe } = draft;
    const savedId = await saveRecipe(recipe);
    draftStore.set(null);
    navigate({ name: 'recipe', id: savedId }, { replace: true });
  };

  const remove = async () => {
    await deleteRecipe(meta.id!);
    draftStore.set(null);
    navigate({ name: 'home' }, { replace: true });
  };

  const sheetNode = sheet ? nodes.find((n) => n.id === sheet)?.data.node : undefined;
  const onlyResult = nodes.length === 1;

  return (
    <div className="editor">
      <header className="editor-bar">
        <button className="editor-bar-button" aria-label="Editor schließen" onClick={close}>
          <Icon name="close" size={22} strokeWidth={2} />
        </button>
        <button className="editor-title" onClick={() => setView('details')}>
          <span>{meta.id ? 'Rezept bearbeiten' : 'Neues Rezept'}</span>
          <strong>{meta.title.trim() || 'Ohne Namen'}</strong>
        </button>
        <button className="editor-bar-button" aria-label="Tabelle ansehen" onClick={() => setView('table')}>
          <Icon name="table" size={22} />
        </button>
        <button className="editor-next" onClick={() => setView('details')}>
          Weiter
        </button>
      </header>

      <div className="editor-canvas" ref={canvasRef}>
        <ReactFlow<FlowNode>
          nodes={shownNodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          isValidConnection={isValidConnection}
          onNodeClick={(_, n) => (n.type === 'result' ? setView('details') : setSheet(n.id))}
          onEdgeClick={(_, e) => removeEdge(e)}
          onPaneClick={(e) => {
            grid.current?.ripple(e.clientX, e.clientY);
            setSheet(null);
          }}
          defaultEdgeOptions={{ className: 'fedge' }}
          fitView
          fitViewOptions={{ padding: 0.12, minZoom: 0.6, maxZoom: 1 }}
          minZoom={0.3}
          maxZoom={2}
          connectionRadius={36}
          nodeDragThreshold={4}
          deleteKeyCode={null}
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
        >
          <DotGrid ref={grid} />
        </ReactFlow>

        {onlyResult && (
          <p className="editor-empty">
            Tippe unten auf eine Kategorie und <strong>zieh Zutaten nach oben</strong> auf die Fläche. Verbinde sie mit Funktionen bis
            zum fertigen Gericht.
          </p>
        )}
        {!onlyResult && problems.unconnected.length > 0 && (
          <p className="editor-status">
            {problems.unconnected.length === 1 ? '1 Baustein hängt noch lose' : `${problems.unconnected.length} Bausteine hängen noch lose`}
          </p>
        )}
        {toast && (
          <div className="editor-toast" role="status">
            {toast.text}
            {toast.undo && (
              <button
                onClick={() => {
                  toast.undo!();
                  setToast(null);
                }}
              >
                <Icon name="undo" size={16} strokeWidth={2.2} /> Rückgängig
              </button>
            )}
          </div>
        )}
      </div>

      <Drawer onDrop={onDrop} onTap={onTap} />

      {sheetNode && (
        <NodeSheet node={sheetNode} onChange={updateNode} onDelete={() => removeNode(sheetNode.id)} onClose={() => setSheet(null)} />
      )}

      {view === 'table' && (
        <div className="editor-table">
          <header className="details-head">
            <button className="icon-button" aria-label="Zurück zum Editor" onClick={() => setView('canvas')}>
              <Icon name="back" size={22} strokeWidth={2} />
            </button>
            <h2>So sieht die Tabelle aus</h2>
          </header>
          <div className="details-body">
            {graph.edges.length > 0 ? (
              <TrnTable graph={graph} factor={1} allergies={[]} />
            ) : (
              <p className="details-hint">Sobald Zutaten mit dem fertigen Gericht verbunden sind, erscheint hier die Tabelle.</p>
            )}
            {problems.unconnected.length > 0 && graph.edges.length > 0 && (
              <p className="details-hint">Lose Bausteine fehlen noch in der Tabelle.</p>
            )}
          </div>
        </div>
      )}

      {view === 'details' && (
        <DetailsSheet
          draft={draft}
          onChange={(d) => setMeta({ ...d })}
          onClose={() => setView('canvas')}
          onSave={save}
          onDelete={meta.id ? remove : undefined}
          onDiscard={discard}
        />
      )}
    </div>
  );
}

