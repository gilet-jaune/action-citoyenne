// Résout les identifiants de chaînes YouTube (UC…) à partir des URLs @handle / /c/ / /user/,
// pour pouvoir afficher la liste des dernières vidéos (flux « uploads ») sans clé d'API.
// Lancement manuel : node scripts/resolve-youtube.mjs   → écrit src/data/youtube-ids.json
// Quelques requêtes espacées vers des pages publiques ; jamais exécuté pendant le build.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const dataUrl = new URL('../src/data/annuaire.json', import.meta.url);
const outUrl = new URL('../src/data/youtube-ids.json', import.meta.url);
const data = JSON.parse(readFileSync(dataUrl, 'utf8'));
const out = existsSync(outUrl) ? JSON.parse(readFileSync(outUrl, 'utf8')) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UC = /^UC[\w-]{22}$/;

for (const e of data.entrees) {
  const url = e.reseaux?.youtube;
  if (!url || out[e.id]) continue;
  const direct = url.match(/youtube\.com\/channel\/(UC[\w-]{22})/);
  if (direct) { out[e.id] = direct[1]; continue; }
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': 'Mozilla/5.0 (maintenance script)', 'accept-language': 'fr', cookie: 'SOCS=CAI; CONSENT=YES+1' },
      signal: AbortSignal.timeout(20000),
    });
    const html = await res.text();
    // Ordre de fiabilité : balise meta de la page, puis URL canonique, puis premier identifiant trouvé.
    const id =
      html.match(/<meta itemprop="(?:identifier|channelId)" content="(UC[\w-]{22})"/)?.[1] ??
      html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)?.[1] ??
      html.match(/"externalId":"(UC[\w-]{22})"/)?.[1];
    if (id && UC.test(id)) { out[e.id] = id; console.log('ok  ', e.id, id); }
    else console.log('???', e.id, '(identifiant introuvable)', url);
  } catch (err) {
    console.log('ERR ', e.id, err.message);
  }
  await sleep(1500);
}
writeFileSync(outUrl, JSON.stringify(out, null, 2) + '\n');
console.log(Object.keys(out).length, 'chaînes résolues');
