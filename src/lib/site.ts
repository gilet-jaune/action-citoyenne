// Adresses du dépôt GitHub (un seul endroit à modifier si le dépôt change de nom).
export const REPO = 'https://github.com/gilet-jaune/action-citoyenne';
export const BRANCH = 'main';
export const ACTORS_DIR = 'src/data/actors';

/**
 * Licence des données publiées par l'API (`/api/v1/`). À renseigner par le mainteneur, par exemple :
 *   { nom: 'Licence Ouverte 2.0', url: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/' }
 * Tant que c'est `null`, l'API l'indique telle quelle : aucune licence n'est inventée.
 */
export const DATA_LICENCE: { nom: string; url: string } | null = null;

/** Éditeur GitHub sur le fichier d'un acteur : GitHub crée la copie et la Pull Request. */
export const editUrl = (id: string) => `${REPO}/edit/${BRANCH}/${ACTORS_DIR}/${id}.json`;

/** Formulaire d'issue pré-rempli (les clés correspondent aux identifiants des champs du formulaire). */
export const issueUrl = (template: string, fields: Record<string, string>) =>
  `${REPO}/issues/new?${new URLSearchParams({ template, ...fields }).toString()}`;

/** Page « nouveau fichier » de GitHub, pré-remplie avec le nom et le contenu de la fiche. */
export const newActorUrl = (id: string, json: string) =>
  `${REPO}/new/${BRANCH}/${ACTORS_DIR}?filename=${encodeURIComponent(`${id}.json`)}&value=${encodeURIComponent(json)}`;
