// Adresses du dépôt GitHub (un seul endroit à modifier si le dépôt change de nom).
export const REPO = 'https://github.com/gilet-jaune/action-citoyenne';
export const BRANCH = 'main';
export const ACTORS_DIR = 'src/data/actors';

/**
 * Licence des données publiées par l'API (`/api/v1/`) : Licence Ouverte 2.0 (attribution, réutilisation libre, y compris commerciale).
 * Elle ne s'applique qu'à ce que le projet produit lui-même (choix, structure, textes rédigés pour l'annuaire).
 * Elle ne s'étend pas aux contenus de tiers : voir DATA_SCOPE.
 */
export const DATA_LICENCE = { nom: 'Licence Ouverte 2.0', url: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/' };

export const DATA_SCOPE = {
  perimetre:
    "La licence couvre la sélection, la structure et les textes rédigés pour cet annuaire (descriptions, notes). Les noms, liens, logos et contenus des acteurs listés, ainsi que les contenus repris de tiers, restent soumis aux droits de leurs titulaires.",
  tiers: [
    "Listes de groupes locaux reprises des sites officiels des organisations concernées (par exemple Emmaüs France, LPO, Amis de la Terre) : voir le champ verification de chaque fiche.",
    "Extraits Wikipédia (CC BY-SA 4.0) : non inclus dans ces fichiers.",
  ],
  attribution: "Source : Annuaire de l'action citoyenne (https://gilet-jaune.github.io/action-citoyenne/), Licence Ouverte 2.0",
};

/** Éditeur GitHub sur le fichier d'un acteur : GitHub crée la copie et la Pull Request. */
export const editUrl = (id: string) => `${REPO}/edit/${BRANCH}/${ACTORS_DIR}/${id}.json`;

/** Formulaire d'issue pré-rempli (les clés correspondent aux identifiants des champs du formulaire). */
export const issueUrl = (template: string, fields: Record<string, string>) =>
  `${REPO}/issues/new?${new URLSearchParams({ template, ...fields }).toString()}`;

/** Page « nouveau fichier » de GitHub, pré-remplie avec le nom et le contenu de la fiche. */
export const newActorUrl = (id: string, json: string) =>
  `${REPO}/new/${BRANCH}/${ACTORS_DIR}?filename=${encodeURIComponent(`${id}.json`)}&value=${encodeURIComponent(json)}`;
