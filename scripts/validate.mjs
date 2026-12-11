// Valide les données : un fichier par acteur (src/data/actors/<id>.json) + vocabulaires + schéma.
// Utilisé en local (`npm run validate`), pendant le build et en CI. Dans GitHub Actions, chaque erreur est aussi
// émise comme annotation : elle s'affiche en ligne sur le fichier modifié dans la pull request.
import { readFileSync } from 'node:fs';
import Ajv from 'ajv';
import { loadData, schemaFile } from './lib/data.mjs';
import { buildSchema } from './lib/schema.mjs';
import { HOSTS, FUNDING } from './lib/rules.mjs';

const data = loadData();
const L = data.legende;
const errors = [];
const inCI = !!process.env.GITHUB_ACTIONS;
const err = (id, msg, file = `${id}.json`) => {
  errors.push(`[${id}] ${msg}`);
  if (inCI) console.log(`::error file=src/data/actors/${file},title=${encodeURIComponent(id)}::${msg.replace(/\r?\n/g, ' ')}`);
};

function checkUrl(id, label, url, hosts) {
  if (url == null) return;
  let u;
  try { u = new URL(url); } catch { return err(id, `${label}: URL invalide "${url}"`); }
  if (u.protocol !== 'https:') err(id, `${label}: https obligatoire ("${url}")`);
  if (u.username || u.password) err(id, `${label}: identifiants dans l'URL interdits`);
  if (hosts) {
    const h = u.hostname.replace(/^www\./, '');
    if (!hosts.some((x) => h === x || h.endsWith('.' + x))) err(id, `${label}: domaine inattendu "${u.hostname}"`);
  }
}
const inList = (id, label, v, list) => { if (v != null && !list.includes(v)) err(id, `${label}: "${v}" non autorisé (${list.join(', ')})`); };
const domain = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').split('.').slice(-2).join('.'); } catch { return null; } };

// --- 1. Le schéma versionné doit être à jour avec les vocabularies
const expected = buildSchema(L);
let committed = null;
try { committed = JSON.parse(readFileSync(schemaFile, 'utf8')); } catch { /* absent */ }
if (JSON.stringify(committed) !== JSON.stringify(expected)) {
  err('schema', "schema/actor.schema.json n'est pas à jour : lancer `npm run schema` et l'ajouter au commit", '../../../schema/actor.schema.json');
}

// Messages d'erreur du schéma, en français et sans jargon.
const PATTERNS = {
  '^https://': 'doit commencer par https://',
  '^[0-9]{9}$': '9 chiffres attendus',
  '^W[0-9]{9}$': 'la lettre W suivie de 9 chiffres attendue',
  '^[a-z0-9_]+$': 'minuscules, chiffres et _ uniquement',
  '^[a-z0-9-]+$': 'minuscules, chiffres et tirets uniquement',
  '^[a-z]{2}$': 'code de langue à 2 lettres (ex. fr)',
  '^\\d{4}-\\d{2}-\\d{2}$': 'date au format AAAA-MM-JJ',
};
function frMessage(x) {
  switch (x.keyword) {
    case 'additionalProperties': return `champ inconnu « ${x.params.additionalProperty} » (faute de frappe ?)`;
    case 'enum': return `valeur non autorisée (valeurs possibles : ${x.params.allowedValues.filter((v) => v !== null).join(', ')})`;
    case 'pattern': return PATTERNS[x.params.pattern] ?? `format invalide (${x.params.pattern})`;
    case 'required': return `champ obligatoire manquant « ${x.params.missingProperty} »`;
    case 'type': return `type attendu : ${[].concat(x.params.type).join(' ou ')}`;
    case 'minLength': return 'ne doit pas être vide';
    case 'maxLength': return `${x.params.limit} caractères au maximum`;
    case 'minimum': case 'maximum': return `valeur hors limites (${x.message})`;
    case 'uniqueItems': return 'valeur en double dans la liste';
    default: return x.message;
  }
}

// --- 2. Chaque fichier respecte le schéma, et son nom égale son id
const ajv = new Ajv({ allErrors: true, strict: false });
const validateSchema = ajv.compile(expected);

for (const e of data.entrees) {
  const file = e.__file;
  const id = e.id ?? file.replace(/\.json$/, '');
  if (file !== `${e.id}.json`) err(id, `le fichier ${file} doit s'appeler ${e.id}.json (nom = id)`, file);
  if (!validateSchema(e)) {
    for (const x of validateSchema.errors) {
      const where = x.instancePath ? x.instancePath.replace(/\//g, '.').replace(/^\./, '') : '(racine)';
      err(id, `${where} : ${frMessage(x)}`, file);
    }
  }
}

// --- 3. Règles que le schéma ne sait pas exprimer
for (const e of data.entrees) {
  const id = e.id;
  if (!e.nom?.trim()) err(id, 'nom requis');
  const seenSlugs = new Set();
  for (const [i, g] of (e.groupes_locaux ?? []).entries()) {
    const w = `groupes_locaux[${i}]`;
    const slug = g.id ?? String(g.nom ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!slug) err(id, `${w}: identifiant vide (nom sans lettres ni chiffres ?)`);
    else if (seenSlugs.has(slug)) err(id, `${w}: identifiant de groupe en double ("${slug}") — ajouter un champ id`);
    seenSlugs.add(slug);
    for (const k of ['lat', 'lon']) {
      if (typeof g[k] === 'number' && Math.round(g[k] * 100) / 100 !== g[k]) err(id, `${w}: ${k} limité à 2 décimales (pas d'adresse précise)`);
    }
    checkUrl(id, `${w}.url`, g.url);
    for (const [k, v] of Object.entries(g.reseaux ?? {})) checkUrl(id, `${w}.reseaux.${k}`, v, k === 'site' ? null : HOSTS[k]);
    for (const [j, a] of (g.participer ?? []).entries()) checkUrl(id, `${w}.participer[${j}].url`, a.url);
  }
  for (const [i, l] of (e.lieux ?? []).entries()) {
    for (const k of ['lat', 'lon']) {
      if (typeof l[k] === 'number' && Math.round(l[k] * 100) / 100 !== l[k]) err(id, `lieux[${i}]: ${k} limité à 2 décimales (pas d'adresse précise)`);
    }
  }
  checkUrl(id, 'site', e.reseaux?.site);
  for (const [k, v] of Object.entries(e.reseaux ?? {})) if (k !== 'site') checkUrl(id, k, v, HOSTS[k]);
  if (e.presentation != null) {
    checkUrl(id, 'presentation', e.presentation);
    if (!e.reseaux?.site) err(id, 'presentation : renseigner aussi reseaux.site');
    else if (domain(e.presentation) !== domain(e.reseaux.site)) err(id, `presentation : doit rester sur le domaine du site officiel (${domain(e.reseaux.site)})`);
  }
  for (const [i, a] of (e.participer ?? []).entries()) checkUrl(id, `participer[${i}].url`, a.url);
  if (e.transparence) {
    checkUrl(id, 'transparence.source', e.transparence.source);
    if (!e.transparence.proprietaire && !(e.transparence.financement ?? []).length) err(id, 'transparence : renseigner au moins le propriétaire ou le financement');
  }
  for (const [i, m] of (e.emissions ?? []).entries()) checkUrl(id, `emissions[${i}].url`, m.url);

  const c = e.cagnotte ?? {};
  if (e.verification?.alerte_juridique && c.url) err(id, 'alerte_juridique: aucun lien de financement ne peut être renseigné');
  if (c.url) {
    if (!c.plateforme) err(id, 'cagnotte.plateforme requise quand une url est fournie');
    checkUrl(id, 'cagnotte.url', c.url, FUNDING[c.plateforme] ?? null);
    if (e.verification?.statut === 'verifiee' && !e.verification.verifie_par) err(id, 'verifie_par requis pour une entrée vérifiée');
  }
}

const allIds = new Set(data.entrees.map((x) => x.id));
for (const x of data.entrees) {
  if (x.parent != null && (!allIds.has(x.parent) || x.parent === x.id)) err(x.id, `parent : "${x.parent}" doit être l'id d'une autre entrée`, x.__file);
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} erreur(s).`);
  process.exit(1);
}
console.log(`OK: ${data.entrees.length} entrées valides.`);
