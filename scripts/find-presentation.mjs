// Propose, pour chaque acteur, la page « Qui sommes-nous / À propos » de son propre site.
// Méthode : lit la page d'accueil, repère les liens internes dont le texte ou l'adresse évoque une présentation,
// et retient le mieux noté. Uniquement des pages du même domaine que le site de l'acteur.
// N'écrit rien sans --apply ; avec --apply, ne renseigne que les entrées qui n'ont pas déjà `presentation`.
//
// Usage : node scripts/find-presentation.mjs [--apply] [id …]

import { readFileSync, writeFileSync } from 'node:fs';

const UA = 'annuaire-action-citoyenne/1.0 (script de maintenance, annuaire open source)';
const args = process.argv.slice(2);
const apply = args.includes('--apply');
const only = args.filter((a) => !a.startsWith('--'));
const dataUrl = new URL('../src/data/annuaire.json', import.meta.url);
const data = JSON.parse(readFileSync(dataUrl, 'utf8'));

const domain = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, '').split('.').slice(-2).join('.');
  } catch {
    return null;
  }
};
const strip = (h) => h.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

// (motif, points) — texte du lien d'abord, puis adresse
const TEXT = [
  [/^(qui sommes[- ]nous|à propos|a propos|about( us)?|who we are|notre histoire|notre projet|le projet|présentation|nous connaître|le journal|le média|l'association|notre association|nos missions?)\b/i, 10],
  [/qui sommes[- ]nous|à propos|about us|notre histoire|notre projet|présentation/i, 6],
];
const HREF = [
  [/\/(qui-sommes-nous|a-propos|about|about-us|presentation|notre-histoire|le-projet|projet|nous-connaitre|qui-sommes|equipe-et-fonctionnement|association)\/?$/i, 8],
  [/(qui-sommes|a-propos|about|presentation|projet)/i, 3],
];
const BAD = /(mentions-l|contact|cgu|cgv|confidential|cookies|faire-un-don|don\b|abonn|newsletter|login|connexion|compte|panier|rss|recrut|job|presse$|espace-presse|plan-du-site)/i;

async function best(e) {
  const res = await fetch(e.reseaux.site, { headers: { 'user-agent': UA, accept: 'text/html' }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const base = res.url;
  const mine = domain(base);
  const cand = new Map();
  for (const m of html.matchAll(/<a\s[^>]*?href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let url;
    try {
      url = new URL(m[1], base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol) || domain(url.href) !== mine) continue;
    url.hash = '';
    url.search = '';
    const href = url.href;
    if (href === base || href === base.replace(/\/$/, '') || BAD.test(url.pathname)) continue;
    const text = strip(m[2]);
    let score = 0;
    for (const [re, p] of TEXT) if (re.test(text)) { score += p; break; }
    for (const [re, p] of HREF) if (re.test(url.pathname)) { score += p; break; }
    if (score) cand.set(href, Math.max(cand.get(href)?.score ?? 0, score) === score ? { score, text: text.slice(0, 40) } : cand.get(href));
  }
  const ranked = [...cand.entries()].sort((a, b) => b[1].score - a[1].score);
  return ranked.slice(0, 2).map(([url, v]) => ({ url, ...v }));
}

const targets = data.entrees.filter((e) => e.reseaux?.site && (only.length ? only.includes(e.id) : true));
const results = [];
let i = 0;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (i < targets.length) {
      const e = targets[i++];
      try {
        results.push({ e, found: await best(e) });
      } catch (err) {
        results.push({ e, error: err.message });
      }
    }
  }),
);
results.sort((a, b) => a.e.id.localeCompare(b.e.id));

let applied = 0;
for (const r of results) {
  if (r.error) { console.log(`${r.e.id}: ${r.error}`); continue; }
  const top = r.found[0];
  if (!top) { console.log(`${r.e.id}: aucune page de présentation repérée`); continue; }
  const sure = top.score >= 14 && (!r.found[1] || r.found[1].score < top.score);
  console.log(`${r.e.id}: ${top.url}  [${top.score}${sure ? ', retenu' : ', à valider'}] « ${top.text} »${r.found[1] ? `  | autre : ${r.found[1].url} [${r.found[1].score}]` : ''}`);
  if (apply && sure && !r.e.presentation) {
    r.e.presentation = top.url;
    applied++;
  }
}
if (apply) {
  writeFileSync(dataUrl, JSON.stringify(data, null, 2) + '\n');
  console.log(`\n${applied} entrée(s) renseignée(s).`);
}
