// Valide src/data/annuaire.json. Utilisé en local (`npm run validate`) et en CI.
import { readFileSync } from 'node:fs';

const file = new URL('../src/data/annuaire.json', import.meta.url);
const data = JSON.parse(readFileSync(file, 'utf8'));
const L = data.legende;
const errors = [];
const err = (id, msg) => errors.push(`[${id}] ${msg}`);

const HOSTS = {
  instagram: ['instagram.com'],
  youtube: ['youtube.com', 'youtu.be'],
  facebook: ['facebook.com', 'fb.com'],
  bluesky: ['bsky.app'],
  x: ['x.com', 'twitter.com'],
  linkedin: ['linkedin.com'],
  tiktok: ['tiktok.com'],
  telegram: ['t.me', 'telegram.me'],
  threads: ['threads.net', 'threads.com'],
  mastodon: null, // instance libre : seule la validité de l'URL est vérifiée
};
// Plateformes de financement reconnues ; toute autre valeur est refusée pour revue manuelle.
const FUNDING = {
  helloasso: ['helloasso.com'],
  tipeee: ['tipeee.com', 'fr.tipeee.com'],
  utip: ['utip.io'],
  patreon: ['patreon.com'],
  ulule: ['ulule.com'],
  kisskissbankbank: ['kisskissbankbank.com'],
  liberapay: ['liberapay.com'],
  paypal: ['paypal.com', 'paypal.me'],
  gofundme: ['gofundme.com'],
  leetchi: ['leetchi.com'],
  lepotcommun: ['lepotcommun.fr'],
  donorbox: ['donorbox.org'],
  autre: null,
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

const ids = new Set();
for (const e of data.entrees) {
  const id = e.id ?? '(sans id)';
  if (!/^[a-z0-9_]+$/.test(e.id ?? '')) err(id, 'id requis: minuscules, chiffres, _');
  if (ids.has(e.id)) err(id, 'id en double');
  ids.add(e.id);
  if (!e.nom?.trim()) err(id, 'nom requis');
  inList(id, 'type', e.type, L.type);
  if (!e.type) err(id, 'type requis');
  inList(id, 'portee', e.portee, L.portee);
  for (const t of e.thematique ?? []) inList(id, 'thematique', t, L.thematiques_proposees);
  for (const t of e.formats ?? []) inList(id, 'formats', t, L.formats);
  for (const t of e.causes ?? []) inList(id, 'causes', t, L.causes);
  for (const t of e.metiers ?? []) inList(id, 'metiers', t, L.metiers);
  const seenSlugs = new Set();
  for (const [i, g] of (e.groupes_locaux ?? []).entries()) {
    const w = `groupes_locaux[${i}]`;
    if (!g.nom?.trim()) err(id, `${w}: nom requis`);
    const slug = g.id ?? String(g.nom ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!slug) err(id, `${w}: identifiant vide (nom sans lettres ni chiffres ?)`);
    else if (seenSlugs.has(slug)) err(id, `${w}: identifiant de groupe en double ("${slug}") — ajouter un champ id`);
    seenSlugs.add(slug);
    if (g.id != null && !/^[a-z0-9-]+$/.test(g.id)) err(id, `${w}: id : minuscules, chiffres et tirets`);
    for (const [k, max] of [['lat', 90], ['lon', 180]]) {
      if (typeof g[k] !== 'number' || Math.abs(g[k]) > max) err(id, `${w}: ${k} invalide`);
      else if (Math.round(g[k] * 100) / 100 !== g[k]) err(id, `${w}: ${k} limité à 2 décimales (pas d'adresse précise)`);
    }
    checkUrl(id, `${w}.url`, g.url);
    for (const [k, v] of Object.entries(g.reseaux ?? {})) {
      if (k !== 'site' && !(k in HOSTS)) err(id, `${w}.reseaux.${k}: réseau inconnu`);
      else checkUrl(id, `${w}.reseaux.${k}`, v, k === 'site' ? null : HOSTS[k]);
    }
    for (const [j, a] of (g.participer ?? []).entries()) {
      inList(id, `${w}.participer[${j}].type`, a.type, L.participation);
      checkUrl(id, `${w}.participer[${j}].url`, a.url);
    }
  }
  if (e.siren != null && !/^\d{9}$/.test(String(e.siren))) err(id, 'siren : 9 chiffres attendus');
  if (e.rna != null && !/^W\d{9}$/.test(String(e.rna))) err(id, 'rna : format W + 9 chiffres attendu');
  for (const [i, l] of (e.lieux ?? []).entries()) {
    const w = `lieux[${i}]`;
    if (!l.nom?.trim()) err(id, `${w}: nom requis`);
    if (typeof l.lat !== 'number' || l.lat < -90 || l.lat > 90) err(id, `${w}: lat invalide`);
    if (typeof l.lon !== 'number' || l.lon < -180 || l.lon > 180) err(id, `${w}: lon invalide`);
    for (const k of ['lat', 'lon']) {
      if (typeof l[k] === 'number' && Math.round(l[k] * 100) / 100 !== l[k]) err(id, `${w}: ${k} limité à 2 décimales (pas d'adresse précise)`);
    }
  }
  inList(id, 'verification.statut', e.verification?.statut, L.statut_verification);

  checkUrl(id, 'site', e.reseaux?.site);
  if (e.presentation != null) {
    checkUrl(id, 'presentation', e.presentation);
    const dom = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').split('.').slice(-2).join('.'); } catch { return null; } };
    if (!e.reseaux?.site) err(id, 'presentation : renseigner aussi reseaux.site');
    else if (dom(e.presentation) !== dom(e.reseaux.site)) err(id, `presentation : doit rester sur le domaine du site officiel (${dom(e.reseaux.site)})`);
  }
  for (const k of Object.keys(e.reseaux ?? {})) {
    if (k === 'site') continue;
    if (!(k in HOSTS)) err(id, `reseaux.${k}: réseau inconnu (${Object.keys(HOSTS).join(', ')})`);
    else checkUrl(id, k, e.reseaux[k], HOSTS[k]);
  }
  for (const l of e.langues ?? []) if (!/^[a-z]{2}$/.test(l)) err(id, `langues: code ISO 639-1 attendu, reçu "${l}"`);
  for (const [l, txt] of Object.entries(e.description ?? {})) {
    if (!/^[a-z]{2}$/.test(l)) err(id, `description.${l}: code langue invalide`);
    if (txt != null && (typeof txt !== 'string' || txt.length > 280)) err(id, `description.${l}: texte de 280 caractères max`);
  }

  for (const [i, a] of (e.participer ?? []).entries()) {
    inList(id, `participer[${i}].type`, a.type, L.participation);
    if (!a.url) err(id, `participer[${i}]: url requise`);
    checkUrl(id, `participer[${i}].url`, a.url);
  }

  const c = e.cagnotte ?? {};
  if (e.verification?.alerte_juridique && c.url) err(id, 'alerte_juridique: aucun lien de financement ne peut être renseigné');
  inList(id, 'cagnotte.statut', c.statut, L.statut_cagnotte);
  if (c.url) {
    if (!c.plateforme) err(id, 'cagnotte.plateforme requise quand une url est fournie');
    else if (!(c.plateforme in FUNDING)) err(id, `cagnotte.plateforme inconnue "${c.plateforme}" (${Object.keys(FUNDING).join(', ')})`);
    checkUrl(id, 'cagnotte.url', c.url, FUNDING[c.plateforme] ?? null);
    if (e.verification?.statut === 'verifiee' && !e.verification.verifie_par) err(id, 'verifie_par requis pour une entrée vérifiée');
  }
}

const allIds = new Set(data.entrees.map((x) => x.id));
for (const x of data.entrees) {
  if (x.parent != null && (!allIds.has(x.parent) || x.parent === x.id)) err(x.id, `parent : "${x.parent}" doit être l'id d'une autre entrée`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} erreur(s).`);
  process.exit(1);
}
console.log(`OK: ${data.entrees.length} entrées valides.`);
