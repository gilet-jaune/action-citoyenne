// Cœur pur (sans DOM) de la recherche et des filtres de l'accueil : testé à part (tests/unit), puis branché
// sur la page par Directory.astro. Voir « Recherche » et « Adresse partageable » dans CONTRIBUTING.md.

export const GROUPS = ['metier', 'format', 'theme', 'cause', 'participer'] as const;
export const SELECTS = ['type', 'portee', 'langue'] as const;
/** [clé interne, paramètre d'adresse] */
export const TOGGLES = [
  ['cagnotte', 'soutien'],
  ['verified', 'verifiees'],
  ['nolieu', 'sans-lieu'],
  ['suivre', 'suivre'],
  ['agir', 'agir'],
] as const;

export type GroupKey = (typeof GROUPS)[number];
export type SelectKey = (typeof SELECTS)[number];
export type ToggleKey = (typeof TOGGLES)[number][0];

export interface FilterState {
  q: string;
  selects: Record<SelectKey, string>;
  groups: Record<GroupKey, string[]>;
  toggles: Record<ToggleKey, boolean>;
  /** « lat,lon » du lieu choisi (vide = aucun) ; `km` : rayon en km (vide = trier sans limiter). */
  near: string;
  km: string;
}

export interface CardData {
  name: string;
  search: string;
  type: string;
  portee: string;
  langue: string[];
  theme: string[];
  format: string[];
  metier: string[];
  cause: string[];
  participer: string[];
  cagnotte: boolean;
  verified: boolean;
  hasPoint: boolean;
  suivre: boolean;
  agir: boolean;
  /** Repères de la fiche : lieux et groupes locaux, [lat, lon]. */
  points: [number, number][];
}

export const norm = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const tokensOf = (x: string) => norm(x).split(/[^a-z0-9]+/).filter(Boolean);

/** Vrai si les deux mots sont identiques ou ne diffèrent que d'une lettre (substitution, ajout ou oubli). */
export function within1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : b.slice(i + 1) === a.slice(i);
}

/** Tous les mots cherchés doivent être présents ; à partir de 4 lettres, une faute de frappe est tolérée. */
export function matchesText(hay: string, tokens: string[], words: string[] = hay.split(/[^a-z0-9]+/).filter(Boolean)): boolean {
  return tokens.every((t) => hay.includes(t) || (t.length >= 4 && words.some((w) => within1(w, t))));
}

/** 0 = le nom commence par (ou contient en début de mot) tous les mots ; 1 = les contient ; 2 = trouvé ailleurs. */
export function rank(name: string, tokens: string[]): 0 | 1 | 2 {
  if (!tokens.length) return 0;
  if (tokens.every((t) => name.startsWith(t) || name.includes(' ' + t))) return 0;
  return tokens.every((t) => name.includes(t)) ? 1 : 2;
}

/** Distance en km entre deux points (formule de haversine). */
export function km(a: [number, number], b: [number, number]): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** « 48.86,2.35 » → [48.86, 2.35], ou null si ce n'est pas un couple de coordonnées valide. */
export function parseNear(v: string): [number, number] | null {
  const m = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(v.trim());
  if (!m) return null;
  const p: [number, number] = [Number(m[1]), Number(m[2])];
  return Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180 ? p : null;
}

/** Distance (km) du repère le plus proche de la fiche, ou null si elle n'a aucun repère. */
export function distanceTo(points: [number, number][], from: [number, number]): number | null {
  let best: number | null = null;
  for (const p of points) {
    const d = km(from, p);
    if (best === null || d < best) best = d;
  }
  return best;
}

export function emptyState(): FilterState {
  return {
    q: '',
    selects: { type: '', portee: '', langue: '' },
    groups: { metier: [], format: [], theme: [], cause: [], participer: [] },
    toggles: { cagnotte: false, verified: false, nolieu: false, suivre: false, agir: false },
    near: '',
    km: '',
  };
}

function withinRadius(c: CardData, s: FilterState): boolean {
  const from = parseNear(s.near);
  const max = Number(s.km);
  if (!from || !(max > 0)) return true;
  const d = distanceTo(c.points, from);
  return d !== null && d <= max;
}

export function cardMatches(c: CardData, s: FilterState, tokens: string[] = tokensOf(s.q), words?: string[]): boolean {
  const any = (wanted: string[], have: string[]) => !wanted.length || wanted.some((x) => have.includes(x));
  return (
    matchesText(c.search, tokens, words) &&
    (!s.selects.type || c.type === s.selects.type) &&
    (!s.selects.portee || c.portee === s.selects.portee) &&
    (!s.selects.langue || c.langue.includes(s.selects.langue)) &&
    any(s.groups.theme, c.theme) &&
    any(s.groups.format, c.format) &&
    any(s.groups.metier, c.metier) &&
    any(s.groups.cause, c.cause) &&
    any(s.groups.participer, c.participer) &&
    (!s.toggles.nolieu || !c.hasPoint) &&
    (!s.toggles.cagnotte || c.cagnotte) &&
    (!s.toggles.verified || c.verified) &&
    (!s.toggles.suivre || c.suivre) &&
    (!s.toggles.agir || c.agir) &&
    withinRadius(c, s)
  );
}

/** État → chaîne de requête (sans « ? »), vide si aucun filtre. */
export function serializeState(s: FilterState): string {
  const p = new URLSearchParams();
  const q = s.q.trim();
  if (q) p.set('q', q);
  for (const k of SELECTS) if (s.selects[k]) p.set(k, s.selects[k]);
  for (const k of GROUPS) if (s.groups[k].length) p.set(k, s.groups[k].join(','));
  for (const [k, param] of TOGGLES) if (s.toggles[k]) p.set(param, '1');
  if (parseNear(s.near)) {
    p.set('pres', s.near.trim());
    if (Number(s.km) > 0) p.set('rayon', String(Number(s.km)));
  }
  return p.toString();
}

/** Chaîne de requête (avec ou sans « ? ») → état ; tolère l'absence de paramètres et les valeurs vides. */
export function parseState(search: string): FilterState {
  const p = new URLSearchParams(search);
  const s = emptyState();
  s.q = p.get('q') ?? '';
  for (const k of SELECTS) s.selects[k] = p.get(k) ?? '';
  for (const k of GROUPS) s.groups[k] = (p.get(k) ?? '').split(',').filter(Boolean);
  for (const [k, param] of TOGGLES) s.toggles[k] = p.get(param) === '1';
  const near = p.get('pres') ?? '';
  if (parseNear(near)) {
    s.near = near.trim();
    const r = Number(p.get('rayon'));
    s.km = r > 0 && r <= 20000 ? String(r) : '';
  }
  return s;
}

export interface Counts {
  selects: Record<SelectKey, Record<string, number>>;
  groups: Record<GroupKey, Record<string, number>>;
  /** Nombre de résultats si on activait ce bouton (ou nombre actuel s'il l'est déjà). */
  toggles: Record<ToggleKey, number>;
}

/**
 * Compteurs de facettes « disjonctifs » : pour chaque liste de choix, nombre de résultats obtenus avec tous les AUTRES
 * filtres actifs, mais sans les choix de cette liste elle-même (sinon cocher une case ferait tomber toutes les autres à zéro).
 */
export function facetCounts(items: { card: CardData; words?: string[] }[], s: FilterState): Counts {
  const tokens = tokensOf(s.q);
  const run = (st: FilterState) => items.filter((i) => cardMatches(i.card, st, tokens, i.words)).map((i) => i.card);
  const tally = (cards: CardData[], pick: (c: CardData) => string[]) => {
    const out: Record<string, number> = {};
    for (const c of cards) for (const v of pick(c)) out[v] = (out[v] ?? 0) + 1;
    return out;
  };
  const counts: Counts = {
    selects: { type: {}, portee: {}, langue: {} },
    groups: { metier: {}, format: {}, theme: {}, cause: {}, participer: {} },
    toggles: { cagnotte: 0, verified: 0, nolieu: 0, suivre: 0, agir: 0 },
  };
  const selectValue: Record<SelectKey, (c: CardData) => string[]> = { type: (c) => [c.type], portee: (c) => [c.portee], langue: (c) => c.langue };
  for (const k of SELECTS) counts.selects[k] = tally(run({ ...s, selects: { ...s.selects, [k]: '' } }), selectValue[k]);
  for (const k of GROUPS) counts.groups[k] = tally(run({ ...s, groups: { ...s.groups, [k]: [] } }), (c) => c[k]);
  for (const [k] of TOGGLES) counts.toggles[k] = run({ ...s, toggles: { ...s.toggles, [k]: true } }).length;
  return counts;
}
