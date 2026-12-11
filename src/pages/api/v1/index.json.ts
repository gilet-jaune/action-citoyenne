import type { APIRoute } from 'astro';
import data from '../../../lib/data';
import { API_VERSION, publishable } from '../../../lib/api';
import { DATA_LICENCE, DATA_SCOPE, REPO } from '../../../lib/site';
import { apiBase, json } from './_shared';

// Point d'entrée : décrit les fichiers disponibles. Lecture seule, sans clé, sans limite autre que celle de l'hébergeur.
export const GET: APIRoute = (ctx) => {
  const root = apiBase(ctx);
  const list = publishable(data.entrees);
  return json({
    nom: "Annuaire de l'action citoyenne : données ouvertes",
    version_api: API_VERSION,
    mise_a_jour: data.derniere_mise_a_jour,
    nombre_acteurs: list.length,
    nombre_groupes_locaux: list.reduce((n, e) => n + (e.groupes_locaux?.length ?? 0), 0),
    fichiers: {
      acteurs: `${root}/actors.json`,
      acteur: `${root}/actors/{id}.json`,
      groupes_locaux: `${root}/groups.json`,
      vocabulaires: `${root}/facets.json`,
      tableur: `${root}/actors.csv`,
      schema_des_fiches_source: `${REPO}/blob/main/schema/actor.schema.json`,
    },
    licence: DATA_LICENCE,
    attribution: DATA_SCOPE.attribution,
    perimetre_de_la_licence: DATA_SCOPE.perimetre,
    contenus_de_tiers: DATA_SCOPE.tiers,
    avertissement:
      "Les fiches sont déclaratives et marquées « a_verifier » tant que le mainteneur ne les a pas vérifiées : vérifiez le champ verification.statut. Le contenu est fourni tel quel.",
    non_publie: ['notes internes de vérification', 'nom de la personne qui a vérifié', 'origine du signalement', 'extraits Wikipédia (licence propre)'],
    depot: REPO,
  });
};
