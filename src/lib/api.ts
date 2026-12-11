// Accès aux données « comme une API » : fichiers JSON/CSV statiques, en lecture seule, produits au build.
// Ce module ne fait que choisir ce qui est publié ; il n'ajoute aucune donnée.
// Ce qui n'est PAS publié : notes internes de vérification, nom de la personne qui a vérifié, origine du signalement,
// extraits Wikipédia (licence propre). Aucune coordonnée de contact n'existe dans les données.
import { groupSlug, hasOwnContent, type LocalGroup } from './groups';
import { pathFor, LANGS, type Lang, type PageKey } from '../i18n';

export const API_VERSION = 'v1';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Entry = Record<string, any>;

/** Retire les valeurs vides (null, listes vides, objets vides) pour des fichiers plus lisibles. */
const compact = <T extends Record<string, unknown>>(o: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => {
      if (v == null || v === '') return false;
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === 'object') return Object.keys(v as object).length > 0;
      return true;
    }),
  ) as Partial<T>;

const networks = (r?: Record<string, string | null>) => compact(r ?? {});

export type Urls = (page: PageKey, lang: Lang, id?: string, sub?: string) => string;

/** Adresses absolues (ou relatives au site si l'adresse du site n'est pas connue au build). */
export const urlsFor =
  (origin: string, base: string): Urls =>
  (page, lang, id, sub) =>
    `${origin}${base}${pathFor(page, lang, id, sub)}`;

export const publicGroup = (actorId: string, g: LocalGroup, url: Urls) => {
  const slug = groupSlug(g);
  return compact({
    id: slug,
    acteur: actorId,
    nom: g.nom,
    lat: g.lat,
    lon: g.lon,
    url: g.url,
    reseaux: networks(g.reseaux),
    participer: g.participer,
    pages: hasOwnContent(g) ? Object.fromEntries(LANGS.map((l) => [l, url('group', l, actorId, slug)])) : undefined,
  });
};

/** Une fiche telle que publiée. `groupes` : true pour inclure la liste des groupes locaux (fiche seule). */
export const publicActor = (e: Entry, url: Urls, groupes = false) => {
  const hidden = !!e.verification?.alerte_juridique; // aucun lien de financement pour une structure sous procédure
  const groups: LocalGroup[] = e.groupes_locaux ?? [];
  return compact({
    id: e.id,
    nom: e.nom,
    type: e.type,
    portee: e.portee,
    description: compact(e.description ?? {}),
    thematique: e.thematique,
    causes: e.causes,
    metiers: e.metiers,
    formats: e.formats,
    langues: e.langues,
    origine: compact(e.origine ?? {}),
    lieux: e.lieux,
    reseaux: networks(e.reseaux),
    financement: e.cagnotte?.url && !hidden ? { plateforme: e.cagnotte.plateforme, url: e.cagnotte.url, statut: e.cagnotte.statut } : undefined,
    participer: e.participer,
    presentation: e.presentation,
    emissions: e.emissions,
    transparence: e.transparence,
    parent: e.parent,
    siren: e.siren,
    rna: e.rna,
    verification: compact({ statut: e.verification?.statut, date: e.verification?.date, alerte_juridique: hidden || undefined }),
    categorisation_a_valider: e.categorisation_a_valider || undefined,
    groupes_locaux_nombre: groups.length || undefined,
    groupes_locaux: groupes ? groups.map((g) => publicGroup(e.id, g, url)) : undefined,
    pages: Object.fromEntries(LANGS.map((l) => [l, url('actor', l, e.id)])),
  });
};

/** Fiches publiables : les entrées rejetées ne sont pas exposées. */
export const publishable = (entries: Entry[]) => entries.filter((e) => e.verification?.statut !== 'rejetee');

const csvCell = (v: unknown) => {
  const s = Array.isArray(v) ? v.join(' ; ') : v == null ? '' : String(v);
  // Neutralise l'interprétation d'une cellule comme formule par un tableur.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const CSV_COLUMNS = ['id', 'nom', 'type', 'portee', 'thematique', 'causes', 'metiers', 'langues', 'site', 'financement_url', 'groupes_locaux', 'verification', 'page_fr', 'page_en'] as const;

export const actorsCsv = (entries: Entry[], url: Urls) => {
  const rows = publishable(entries).map((e) => {
    const a = publicActor(e, url) as Entry;
    return [e.id, e.nom, e.type, e.portee, e.thematique, e.causes, e.metiers, e.langues, e.reseaux?.site, a.financement?.url, (e.groupes_locaux ?? []).length, e.verification?.statut, a.pages.fr, a.pages.en];
  });
  return `${CSV_COLUMNS.join(',')}\n${rows.map((r) => r.map(csvCell).join(',')).join('\n')}\n`;
};
