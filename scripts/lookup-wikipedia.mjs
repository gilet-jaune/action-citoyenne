// Trouve, via Wikidata, l'élément et les articles Wikipédia de chaque acteur.
// Règle de sécurité : un élément n'est retenu que si son site officiel (propriété P856) correspond
// au site de l'acteur. Aucun rapprochement par le nom seul, aucune supposition.
// Écrit src/data/wikipedia-links.json ; les propositions non vérifiées sont seulement affichées.
// Les personnes (type « journaliste_independant ») sont exclues volontairement.
//
// Durée de validité (TTL) : un résultat vérifié est conservé 180 jours, une absence de correspondance 60 jours ;
// pendant ce délai l'entrée n'est pas relancée (aucun appel réseau). --refresh force tout.
//
// Usage : node scripts/lookup-wikipedia.mjs [--refresh] [id …]

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const UA = 'annuaire-action-citoyenne/1.0 (script de maintenance, annuaire open source)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const refresh = args.includes('--refresh');
const only = args.filter((a) => !a.startsWith('--'));

const data = JSON.parse(readFileSync(new URL('../src/data/annuaire.json', import.meta.url), 'utf8'));
const outUrl = new URL('../src/data/wikipedia-links.json', import.meta.url);
const out = existsSync(outUrl) ? JSON.parse(readFileSync(outUrl, 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const ageDays = (d) => (Date.now() - Date.parse(d)) / 864e5;
for (const r of Object.values(out)) if (r.qid && !r.verified) r.verified = today;
const isDue = (id) => {
  const r = out[id];
  if (!r) return true;
  const last = r.verified ?? r.checked;
  return !last || ageDays(last) >= (r.qid ? 180 : 60);
};

// Langues du site : lues dans la configuration i18n (une édition Wikipédia par langue + fr/en de repli).
const cfg = readFileSync(new URL('../src/i18n/index.ts', import.meta.url), 'utf8');
const siteLangs = [...cfg.matchAll(/^ {2}([a-z]{2}): \{ locale/gm)].map((m) => m[1]);
const editions = [...new Set([...siteLangs, 'fr', 'en'])];

// Requêtes polies : pause entre appels, respect de « Retry-After », nouvelles tentatives espacées.
const api = async (params) => {
  const url = 'https://www.wikidata.org/w/api.php?' + new URLSearchParams({ format: 'json', maxlag: '5', ...params });
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) });
    if (res.status === 429 || res.status === 503) {
      const wait = (Number(res.headers.get('retry-after')) || 15 * (attempt + 1)) * 1000;
      console.log(`   (limite de débit : pause de ${Math.round(wait / 1000)} s)`);
      await sleep(wait);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.error?.code === 'maxlag') { await sleep(5000); continue; }
    await sleep(1200);
    return json;
  }
  throw new Error('limite de débit persistante');
};
const domain = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '').split('.').slice(-2).join('.');
  } catch {
    return null;
  }
};
const clean = (nom) => nom.replace(/\(.*?\)/g, '').replace(/[·!]/g, ' ').replace(/\s+/g, ' ').trim();

const targets = data.entrees.filter(
  (e) => e.type !== 'journaliste_independant' && e.reseaux?.site && (only.length ? only.includes(e.id) : refresh || isDue(e.id)),
);
const report = { accepted: [], unverified: [], none: [] };

for (const e of targets) {
  const wanted = domain(e.reseaux.site);
  try {
    // 1. candidats par nom (français puis anglais)
    const ids = new Set();
    for (const language of ['fr', 'en']) {
      const r = await api({ action: 'wbsearchentities', search: clean(e.nom), language, limit: '8', type: 'item' });
      for (const s of r.search ?? []) ids.add(s.id);
    }
    if (!ids.size) { report.none.push(`${e.id}: aucun élément Wikidata trouvé`); out[e.id] = { qid: null, checked: today }; continue; }

    // 2. vérification par le site officiel
    const ent = await api({
      action: 'wbgetentities',
      ids: [...ids].join('|'),
      props: 'claims|sitelinks|labels',
      languages: 'fr|en',
      sitefilter: editions.map((l) => `${l}wiki`).join('|'),
    });
    const hits = [];
    for (const [qid, v] of Object.entries(ent.entities ?? {})) {
      const sites = (v.claims?.P856 ?? []).map((c) => c.mainsnak?.datavalue?.value).filter(Boolean);
      const match = sites.some((s) => domain(s) === wanted);
      const links = Object.fromEntries(
        Object.entries(v.sitelinks ?? {}).map(([k, s]) => [k.replace(/wiki$/, ''), s.title]).filter(([l]) => editions.includes(l)),
      );
      hits.push({ qid, label: v.labels?.fr?.value ?? v.labels?.en?.value, match, links });
    }
    const ok = hits.filter((h) => h.match && Object.keys(h.links).length);
    if (ok.length === 1) {
      out[e.id] = { qid: ok[0].qid, sitelinks: ok[0].links, verified: today };
      report.accepted.push(`${e.id}: ${ok[0].qid} (${ok[0].label}) → ${Object.entries(ok[0].links).map(([l, t]) => `${l}:${t}`).join(', ')}`);
    } else if (ok.length > 1) {
      report.unverified.push(`${e.id}: ${ok.length} éléments avec le même site officiel (${ok.map((h) => h.qid).join(', ')}) — à trancher à la main`);
    } else {
      const near = hits.filter((h) => Object.keys(h.links).length).slice(0, 2).map((h) => `${h.qid} "${h.label}"`);
      report.none.push(`${e.id}: pas de correspondance par site officiel (${wanted})${near.length ? ` ; proches mais NON retenus : ${near.join(', ')}` : ''}`);
      out[e.id] = { qid: null, checked: today };
    }
  } catch (err) {
    report.none.push(`${e.id}: erreur (${err.message})`);
  }
  writeFileSync(outUrl, JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 2) + '\n'); // sauvegarde progressive
  await sleep(250);
}

writeFileSync(outUrl, JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 2) + '\n');
console.log(`\nRETENUS (${report.accepted.length})\n  ` + report.accepted.join('\n  '));
console.log(`\nAMBIGUS (${report.unverified.length})\n  ` + (report.unverified.join('\n  ') || '-'));
console.log(`\nSANS CORRESPONDANCE (${report.none.length})\n  ` + (report.none.join('\n  ') || '-'));
