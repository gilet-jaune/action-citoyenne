// Récupère le résumé des articles Wikipédia retenus par lookup-wikipedia.mjs (API REST publique, sans clé)
// et l'enregistre dans src/data/wikipedia.json. Jamais exécuté pendant le build : le site n'affiche que ce fichier.
//
// Durée de validité (TTL) : chaque extrait porte « fetched » et « expires » (90 jours par défaut).
// Un extrait encore valide n'est pas retéléchargé. --force relance tout ; --ttl 30 change la durée.
// Le site masque de lui-même un extrait plus vieux que 180 jours (voir ActorBody.astro).
//
// Licence du texte : CC BY-SA 4.0 (Wikipédia). Chaque extrait est affiché avec son lien d'article,
// la licence et le lien vers l'historique (auteurs).
//
// Usage : node scripts/fetch-wikipedia.mjs [--force] [--ttl 90] [id …]

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const UA = 'annuaire-action-citoyenne/1.0 (script de maintenance, annuaire open source)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const args = process.argv.slice(2);
const force = args.includes('--force');
const ttlIdx = args.indexOf('--ttl');
const TTL_DAYS = ttlIdx >= 0 ? Number(args[ttlIdx + 1]) || 90 : 90;
const only = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--ttl');

const links = JSON.parse(readFileSync(new URL('../src/data/wikipedia-links.json', import.meta.url), 'utf8'));
const outUrl = new URL('../src/data/wikipedia.json', import.meta.url);
const out = existsSync(outUrl) ? JSON.parse(readFileSync(outUrl, 'utf8')) : {};
const today = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
const expiresOn = iso(new Date(today.getTime() + TTL_DAYS * 864e5));

// Coupe à la fin d'une phrase (jamais au milieu d'un mot) ; le texte n'est pas modifié autrement.
const trim = (t, max = 600) => {
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  return end > 200 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
};

async function summary(lang, title) {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
    if (res.status === 429 || res.status === 503) {
      await sleep((Number(res.headers.get('retry-after')) || 15 * (attempt + 1)) * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }
  throw new Error('limite de débit persistante');
}

let fetched = 0, skipped = 0, failed = 0;
for (const [id, link] of Object.entries(links)) {
  if (!link.qid || (only.length && !only.includes(id))) continue;
  out[id] ??= {};
  for (const [lang, title] of Object.entries(link.sitelinks ?? {})) {
    const cur = out[id][lang];
    if (!force && cur?.expires && cur.expires > iso(today) && cur.title === title) { skipped++; continue; }
    try {
      const d = await summary(lang, title);
      if (d.type === 'disambiguation' || !d.extract) { console.log(`- ${id}/${lang}: page d'homonymie ou vide, ignorée`); continue; }
      out[id][lang] = {
        title: d.title,
        extract: trim(d.extract),
        url: d.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
        revision: d.revision ?? null,
        timestamp: d.timestamp ?? null,
        fetched: iso(today),
        expires: expiresOn,
      };
      fetched++;
      console.log(`ok  ${id}/${lang}: ${d.title}`);
    } catch (err) {
      failed++;
      console.log(`ERR ${id}/${lang}: ${err.message}`);
    }
    await sleep(500);
  }
  if (!Object.keys(out[id]).length) delete out[id];
}
// retire les entrées dont le lien a disparu
for (const id of Object.keys(out)) if (!links[id]?.qid) delete out[id];

writeFileSync(outUrl, JSON.stringify(Object.fromEntries(Object.entries(out).sort()), null, 2) + '\n');
console.log(`\n${fetched} récupéré(s), ${skipped} encore valide(s) (TTL ${TTL_DAYS} j), ${failed} en erreur.`);
