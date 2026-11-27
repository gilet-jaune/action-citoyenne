// Groupes locaux : identifiant stable et règle « a un contenu propre ».
export type LocalGroup = {
  id?: string;
  nom: string;
  lat: number;
  lon: number;
  url?: string | null;
  reseaux?: Record<string, string | null>;
  participer?: { type: string; url: string }[];
};

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** Identifiant stable d'un groupe (champ `id` s'il existe, sinon dérivé du nom). */
export const groupSlug = (g: Pick<LocalGroup, 'id' | 'nom'>) => g.id ?? slugify(g.nom);

/** Un groupe n'a sa propre page que s'il porte des liens ou des façons de participer à lui. */
export const hasOwnContent = (g: Pick<LocalGroup, 'reseaux' | 'participer'>) =>
  Object.values(g.reseaux ?? {}).some(Boolean) || (g.participer ?? []).length > 0;
