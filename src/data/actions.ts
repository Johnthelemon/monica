/**
 * What a step can be told, depending on the action (see feedback.md F-12):
 * cutting asks how, frying asks heat and time, baking asks temperature, mode
 * and time, simmering and resting ask time, mixing asks nothing.
 */
export type ActionOptions = 'cut' | 'fry' | 'boil' | 'bake' | 'time' | 'none';

/** The fixed list of step functions in the node editor (custom labels are allowed on top). */
export interface Action {
  id: string;
  label: string;
  options: ActionOptions;
  /** Ways of cutting offered for this action. */
  styles?: string[];
  /** Illustrated icon in /food-icons/, if one exists yet. */
  icon?: string;
  /** Other words people search for. */
  aliases?: string[];
}

const CUT_STYLES = ['in Scheiben', 'in Streifen', 'in Würfel', 'in Ringe', 'fein', 'grob'];
const FINE_COARSE = ['fein', 'grob'];

export const ACTIONS: Action[] = [
  { id: 'schneiden', label: 'schneiden', options: 'cut', styles: CUT_STYLES, icon: 'messer' },
  { id: 'kleinschneiden', label: 'kleinschneiden', options: 'cut', styles: FINE_COARSE, icon: 'messer' },
  { id: 'wuerfeln', label: 'würfeln', options: 'cut', styles: FINE_COARSE, icon: 'messer' },
  { id: 'hacken', label: 'hacken', options: 'cut', styles: FINE_COARSE, icon: 'messer' },
  { id: 'reiben', label: 'reiben', options: 'cut', styles: FINE_COARSE, aliases: ['raspeln'] },
  { id: 'schaelen', label: 'schälen', options: 'none' },
  { id: 'mischen', label: 'mischen', options: 'none', aliases: ['vermengen', 'zusammengeben'] },
  { id: 'ruehren', label: 'verrühren', options: 'none', aliases: ['rühren'] },
  { id: 'schlagen', label: 'aufschlagen', options: 'time', aliases: ['steif schlagen'] },
  { id: 'kneten', label: 'kneten', options: 'time' },
  { id: 'anbraten', label: 'anbraten', options: 'fry', icon: 'pfanne' },
  { id: 'braten', label: 'braten', options: 'fry', icon: 'pfanne' },
  { id: 'anschwitzen', label: 'anschwitzen', options: 'fry', icon: 'pfanne', aliases: ['glasig dünsten'] },
  { id: 'kochen', label: 'kochen', options: 'boil' },
  { id: 'koecheln', label: 'köcheln lassen', options: 'boil', aliases: ['simmern'] },
  { id: 'duensten', label: 'dünsten', options: 'boil' },
  { id: 'backen', label: 'backen', options: 'bake' },
  { id: 'ueberbacken', label: 'überbacken', options: 'bake', aliases: ['gratinieren'] },
  { id: 'marinieren', label: 'marinieren', options: 'time' },
  { id: 'ruhen', label: 'ruhen lassen', options: 'time', aliases: ['gehen lassen', 'ziehen lassen'] },
  { id: 'abschmecken', label: 'abschmecken', options: 'none' },
  { id: 'wuerzen', label: 'würzen', options: 'none' },
  { id: 'puerieren', label: 'pürieren', options: 'none', aliases: ['mixen'] },
  { id: 'belegen', label: 'belegen', options: 'none' },
  { id: 'schichten', label: 'schichten', options: 'none' },
  { id: 'bestreuen', label: 'bestreuen', options: 'none' },
  { id: 'servieren', label: 'anrichten', options: 'none', aliases: ['servieren'] },
];

/** Shown as quick choices when something is selected in the editor. */
export const COMMON_ACTIONS = ['kleinschneiden', 'schneiden', 'anbraten', 'kochen', 'mischen', 'backen', 'abschmecken', 'servieren'];

const byId = new Map(ACTIONS.map((a) => [a.id, a]));

export function getAction(id: string): Action | undefined {
  return byId.get(id);
}
