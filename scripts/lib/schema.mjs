// Construit le schéma JSON d'un acteur à partir des vocabulaires (legende.json) et des règles partagées.
// Sert aux éditeurs (autocomplétion, erreurs en direct) et au validateur (Ajv).
import { HOSTS, FUNDING, NETWORK_KEYS } from './rules.mjs';

const nullable = (schema) => ({ ...schema, type: [schema.type, 'null'] });
const https = { type: 'string', pattern: '^https://' };
const url = nullable(https);
const list = (values, extra = {}) => ({ type: 'array', uniqueItems: true, items: { enum: values }, ...extra });

export function buildSchema(L) {
  const reseaux = {
    type: 'object',
    additionalProperties: false,
    properties: Object.fromEntries(NETWORK_KEYS.map((k) => [k, url])),
  };
  const participer = {
    type: 'array',
    items: {
      type: 'object',
      required: ['type', 'url'],
      additionalProperties: false,
      properties: { type: { enum: L.participation }, url: https },
    },
  };
  const point = (extra = {}) => ({
    type: 'object',
    required: ['nom', 'lat', 'lon'],
    additionalProperties: false,
    properties: {
      nom: { type: 'string', minLength: 1 },
      lat: { type: 'number', minimum: -90, maximum: 90, description: 'Au plus 2 décimales (ville, jamais une adresse précise).' },
      lon: { type: 'number', minimum: -180, maximum: 180, description: 'Au plus 2 décimales (ville, jamais une adresse précise).' },
      ...extra,
    },
  });

  return {
    $schema: 'http://json-schema.org/draft-07/schema#',
    $id: 'actor.schema.json',
    title: 'Acteur de l’annuaire de l’action citoyenne',
    type: 'object',
    required: ['id', 'nom', 'type', 'reseaux', 'cagnotte', 'verification'],
    additionalProperties: false,
    properties: {
      $schema: { type: 'string' },
      id: { type: 'string', pattern: '^[a-z0-9_]+$', description: 'Identifiant stable ; doit être égal au nom du fichier.' },
      nom: { type: 'string', minLength: 1 },
      type: { enum: L.type },
      origine: {
        type: 'object',
        additionalProperties: false,
        properties: { pays: nullable({ type: 'string' }), region: nullable({ type: 'string' }), metropole: nullable({ type: 'string' }) },
      },
      portee: { enum: [...L.portee, null] },
      thematique: list(L.thematiques_proposees),
      formats: list(L.formats),
      causes: list(L.causes, { description: 'Causes que l’acteur affiche lui-même ; ne jamais en déduire.' }),
      metiers: list(L.metiers, { description: 'Profession ou rôle tel que l’acteur se présente ; ne jamais déduire un statut.' }),
      categorisation_a_valider: { type: 'boolean' },
      lieux: { type: 'array', items: point({ pays: nullable({ type: 'string' }) }) },
      langues: { type: 'array', uniqueItems: true, items: { type: 'string', pattern: '^[a-z]{2}$' } },
      description: {
        type: 'object',
        patternProperties: { '^[a-z]{2}$': { type: ['string', 'null'], maxLength: 280 } },
        additionalProperties: false,
      },
      reseaux,
      cagnotte: {
        type: 'object',
        required: ['plateforme', 'url', 'statut'],
        additionalProperties: false,
        properties: {
          plateforme: { enum: [...Object.keys(FUNDING), null] },
          url,
          statut: { enum: L.statut_cagnotte },
        },
      },
      participer,
      presentation: { ...url, description: 'Page « Qui sommes-nous / À propos » du site officiel (même domaine que reseaux.site).' },
      siren: nullable({ type: 'string', pattern: '^[0-9]{9}$' }),
      rna: nullable({ type: 'string', pattern: '^W[0-9]{9}$' }),
      parent: nullable({ type: 'string' }),
      transparence: {
        type: 'object',
        description: L.transparence,
        required: ['source', 'date'],
        additionalProperties: false,
        properties: {
          proprietaire: nullable({ type: 'string' }),
          financement: { type: 'array', uniqueItems: true, items: { enum: L.financement_media } },
          source: https,
          date: { type: 'string', pattern: '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' },
        },
      },
      emissions: {
        type: 'array',
        description: 'Émissions et chroniques régulières (radio, web) : nom, lien officiel, type, auteur·rice.',
        items: {
          type: 'object',
          required: ['nom', 'url', 'type'],
          additionalProperties: false,
          properties: {
            nom: { type: 'string', minLength: 1 },
            url: https,
            type: { enum: ['emission', 'chronique'] },
            auteur: nullable({ type: 'string' }),
          },
        },
      },
      groupes_locaux: {
        type: 'array',
        items: point({
          id: { type: 'string', pattern: '^[a-z0-9-]+$' },
          url,
          reseaux,
          participer,
        }),
      },
      verification: {
        type: 'object',
        required: ['statut'],
        additionalProperties: false,
        properties: {
          statut: { enum: L.statut_verification },
          date: nullable({ type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }),
          verifie_par: nullable({ type: 'string' }),
          notes: nullable({ type: 'string' }),
          alerte_juridique: { type: 'boolean' },
        },
      },
      source_signalement: nullable({ type: 'string' }),
    },
  };
}

export { HOSTS };
