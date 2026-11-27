// Propose des identifiants officiels (SIREN, RNA) pour les structures sans identifiant.
// Source : API ouverte « Recherche d'entreprises » (recherche-entreprises.api.gouv.fr), sans clé.
// Ne modifie jamais les données : affiche des propositions à valider à la main.
// N'affiche ni ne stocke aucune donnée sur les dirigeants.
//
// Usage : node scripts/lookup-ids.mjs [id1 id2 …]   (sans argument : associations, ONG et collectifs)

import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../src/data/annuaire.json', import.meta.url), 'utf8'));
const wanted = process.argv.slice(2);
const TYPES = new Set(['association', 'ong', 'collectif_citoyen']);

const norm = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const targets = data.entrees.filter((e) => (wanted.length ? wanted.includes(e.id) : TYPES.has(e.type)) && !e.siren && !e.rna);

for (const e of targets) {
  const url = `https://recherche-entreprises.api.gouv.fr/search?q=${encodeURIComponent(e.nom)}&per_page=4`;
  try {
    const res = await fetch(url, { headers: { 'user-agent': 'annuaire-action-citoyenne/lookup (maintenance)' } });
    if (!res.ok) {
      console.log(`\n[${e.id}] ${e.nom}: HTTP ${res.status}`);
      continue;
    }
    const { results = [] } = await res.json();
    console.log(`\n[${e.id}] ${e.nom}`);
    if (!results.length) console.log('   aucun résultat');
    for (const r of results) {
      const exact = norm(r.nom_complet) === norm(e.nom) ? ' ← nom identique' : '';
      const rna = r.complements?.identifiant_association ?? '-';
      console.log(`   ${r.nom_complet} | siren ${r.siren} | rna ${rna} | forme ${r.nature_juridique} | état ${r.etat_administratif}${exact}`);
    }
  } catch (err) {
    console.log(`\n[${e.id}] ${e.nom}: erreur réseau (${err.message})`);
  }
  await sleep(250); // reste sous la limite de l'API
}
