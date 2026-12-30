import type { GraphEdge, GraphNode, Recipe, RecipeGraph, Unit } from './types';

/*
 * Example recipes so the app has content before the cloud is connected.
 * They will be replaced by real recipes from Supabase.
 */

type Spec =
  | [id: string, kind: 'i', foodId: string, amount: number, unit: Unit, label?: string]
  | [id: string, kind: 's', action: string, label?: string, minutes?: number, temperature?: number];

function graph(spec: Spec[], links: [string, string][]): RecipeGraph {
  const nodes: GraphNode[] = spec.map((s) =>
    s[1] === 'i'
      ? { id: s[0], kind: 'ingredient', foodId: s[2], amount: s[3], unit: s[4], label: s[5] }
      : { id: s[0], kind: 'step', action: s[2], label: s[3], minutes: s[4], temperature: s[5] },
  );
  nodes.push({ id: 'result', kind: 'result' });
  const edges: GraphEdge[] = links.map(([from, to]) => ({ from, to }));
  return { nodes, edges };
}

export const SAMPLE_RECIPES: Recipe[] = [
  {
    id: 'gemuesepfanne',
    title: 'Gemüsepfanne mit Pilzen',
    categories: ['main'],
    vegetarian: true,
    vegan: false,
    servings: 2,
    timeMinutes: 25,
    difficulty: 'easy',
    photos: [],
    rating: { average: 4.6, count: 9 },
    graph: graph(
      [
        ['karotte', 'i', 'karotte', 200, 'g', 'Karotten'],
        ['pilze', 'i', 'champignons', 250, 'g', 'Pilze'],
        ['zwiebel', 'i', 'zwiebel', 1, 'Stück'],
        ['butter', 'i', 'butter', 20, 'g'],
        ['salz', 'i', 'salz', 1, 'Prise'],
        ['pfeffer', 'i', 'pfeffer', 1, 'Prise'],
        ['s1', 's', 'kleinschneiden'],
        ['s2', 's', 'anbraten', undefined, 8],
        ['s3', 's', 'abschmecken'],
      ],
      [
        ['karotte', 's1'], ['pilze', 's1'], ['zwiebel', 's1'],
        ['s1', 's2'], ['butter', 's2'],
        ['s2', 's3'], ['salz', 's3'], ['pfeffer', 's3'],
        ['s3', 'result'],
      ],
    ),
  },
  {
    id: 'linseneintopf',
    title: 'Linseneintopf',
    categories: ['stew'],
    vegetarian: true,
    vegan: true,
    servings: 4,
    timeMinutes: 60,
    difficulty: 'easy',
    photos: [],
    rating: { average: 4.7, count: 15 },
    graph: graph(
      [
        ['zwiebel', 'i', 'zwiebel', 1, 'Stück'],
        ['oel', 'i', 'olivenoel', 2, 'EL'],
        ['karotte', 'i', 'karotte', 2, 'Stück', 'Karotten'],
        ['kartoffel', 'i', 'kartoffel', 3, 'Stück', 'Kartoffeln'],
        ['lauch', 'i', 'lauch', 1, 'Stück'],
        ['linsen', 'i', 'linsen', 250, 'g', 'Tellerlinsen'],
        ['bruehe', 'i', 'gemuesebruehe', 1.2, 'l', 'Gemüsebrühe'],
        ['essig', 'i', 'essig', 2, 'EL', 'Essig'],
        ['salz', 'i', 'salz', 1, 'TL'],
        ['pfeffer', 'i', 'pfeffer', 1, 'Prise'],
        ['s1', 's', 'wuerfeln'],
        ['s2', 's', 'anschwitzen', undefined, 3],
        ['s3', 's', 'wuerfeln', 'würfeln, Lauch in Ringe'],
        ['s4', 's', 'koecheln', undefined, 35],
        ['s5', 's', 'abschmecken'],
      ],
      [
        ['zwiebel', 's1'],
        ['s1', 's2'], ['oel', 's2'],
        ['karotte', 's3'], ['kartoffel', 's3'], ['lauch', 's3'],
        ['s2', 's4'], ['s3', 's4'], ['linsen', 's4'], ['bruehe', 's4'],
        ['s4', 's5'], ['essig', 's5'], ['salz', 's5'], ['pfeffer', 's5'],
        ['s5', 'result'],
      ],
    ),
  },
  {
    id: 'kaesespaetzle',
    title: 'Käsespätzle',
    categories: ['main'],
    vegetarian: true,
    vegan: false,
    servings: 4,
    timeMinutes: 50,
    difficulty: 'hard',
    photos: [],
    rating: { average: 4.8, count: 31 },
    graph: graph(
      [
        ['mehl', 'i', 'weizenmehl', 400, 'g', 'Mehl'],
        ['eier', 'i', 'ei', 4, 'Stück', 'Eier'],
        ['wasser', 'i', 'wasser', 150, 'ml'],
        ['salz', 'i', 'salz', 1, 'TL'],
        ['zwiebeln', 'i', 'zwiebel', 3, 'Stück', 'Zwiebeln'],
        ['butter', 'i', 'butter', 40, 'g'],
        ['kaese', 'i', 'bergkaese', 250, 'g', 'Bergkäse'],
        ['s1', 's', 'schlagen', 'zu Teig schlagen'],
        ['s2', 's', 'ruhen', undefined, 15],
        ['s3', 's', 'kochen', 'ins Wasser schaben', 3],
        ['s4', 's', 'schneiden', 'in Ringe schneiden'],
        ['s5', 's', 'braten', 'goldbraun braten', 10],
        ['s6', 's', 'schichten'],
        ['s7', 's', 'ueberbacken', undefined, 10, 180],
        ['s8', 's', 'bestreuen', 'mit Röstzwiebeln bestreuen'],
      ],
      [
        ['mehl', 's1'], ['eier', 's1'], ['wasser', 's1'], ['salz', 's1'],
        ['s1', 's2'], ['s2', 's3'],
        ['s3', 's6'], ['kaese', 's6'],
        ['s6', 's7'],
        ['zwiebeln', 's4'], ['s4', 's5'], ['butter', 's5'],
        ['s7', 's8'], ['s5', 's8'],
        ['s8', 'result'],
      ],
    ),
  },
  {
    id: 'apfelkuchen',
    title: 'Versunkener Apfelkuchen',
    categories: ['cake'],
    vegetarian: true,
    vegan: false,
    servings: 12,
    timeMinutes: 75,
    difficulty: 'medium',
    photos: [],
    rating: { average: 4.9, count: 23 },
    graph: graph(
      [
        ['butter', 'i', 'butter', 125, 'g', 'weiche Butter'],
        ['zucker', 'i', 'zucker', 125, 'g'],
        ['vanille', 'i', 'vanillezucker', 1, 'Stück', 'Vanillezucker'],
        ['eier', 'i', 'ei', 3, 'Stück', 'Eier'],
        ['mehl', 'i', 'weizenmehl', 200, 'g', 'Mehl'],
        ['backpulver', 'i', 'backpulver', 2, 'TL'],
        ['milch', 'i', 'milch', 3, 'EL'],
        ['aepfel', 'i', 'apfel', 4, 'Stück', 'Äpfel'],
        ['zitrone', 'i', 'zitronensaft', 1, 'EL'],
        ['puderzucker', 'i', 'puderzucker', 1, 'EL'],
        ['s1', 's', 'ruehren', 'schaumig rühren'],
        ['s2', 's', 'ruehren', 'unterrühren'],
        ['s3', 's', 'schaelen', 'schälen, in Spalten schneiden'],
        ['s4', 's', 'mischen', 'beträufeln'],
        ['s5', 's', 'belegen', 'in die Form, Äpfel darauf'],
        ['s6', 's', 'backen', undefined, 45, 180],
        ['s7', 's', 'bestreuen', 'bestäuben'],
      ],
      [
        ['butter', 's1'], ['zucker', 's1'], ['vanille', 's1'], ['eier', 's1'],
        ['s1', 's2'], ['mehl', 's2'], ['backpulver', 's2'], ['milch', 's2'],
        ['aepfel', 's3'], ['s3', 's4'], ['zitrone', 's4'],
        ['s2', 's5'], ['s4', 's5'],
        ['s5', 's6'],
        ['s6', 's7'], ['puderzucker', 's7'],
        ['s7', 'result'],
      ],
    ),
  },
];
