/** The fixed list of step functions in the node editor (custom labels are allowed on top). */
export interface Action {
  id: string;
  label: string;
  /** Illustrated icon in /food-icons/, if one exists yet. */
  icon?: string;
}

export const ACTIONS: Action[] = [
  { id: 'schneiden', label: 'schneiden', icon: 'messer' },
  { id: 'kleinschneiden', label: 'kleinschneiden', icon: 'messer' },
  { id: 'wuerfeln', label: 'würfeln', icon: 'messer' },
  { id: 'hacken', label: 'hacken', icon: 'messer' },
  { id: 'reiben', label: 'reiben' },
  { id: 'schaelen', label: 'schälen' },
  { id: 'mischen', label: 'mischen' },
  { id: 'ruehren', label: 'verrühren' },
  { id: 'schlagen', label: 'aufschlagen' },
  { id: 'kneten', label: 'kneten' },
  { id: 'anbraten', label: 'anbraten', icon: 'pfanne' },
  { id: 'braten', label: 'braten', icon: 'pfanne' },
  { id: 'anschwitzen', label: 'anschwitzen', icon: 'pfanne' },
  { id: 'kochen', label: 'kochen' },
  { id: 'koecheln', label: 'köcheln lassen' },
  { id: 'duensten', label: 'dünsten' },
  { id: 'backen', label: 'backen' },
  { id: 'ueberbacken', label: 'überbacken' },
  { id: 'marinieren', label: 'marinieren' },
  { id: 'ruhen', label: 'ruhen lassen' },
  { id: 'abschmecken', label: 'abschmecken' },
  { id: 'wuerzen', label: 'würzen' },
  { id: 'puerieren', label: 'pürieren' },
  { id: 'belegen', label: 'belegen' },
  { id: 'schichten', label: 'schichten' },
  { id: 'bestreuen', label: 'bestreuen' },
  { id: 'servieren', label: 'anrichten' },
];

const byId = new Map(ACTIONS.map((a) => [a.id, a]));

export function getAction(id: string): Action | undefined {
  return byId.get(id);
}
