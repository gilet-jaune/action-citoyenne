// Contrôle de santé : liens morts / déplacés et statut officiel des structures.
// Sert en maintenance (npm run health) et en CI hebdomadaire (.github/workflows/health.yml).
// Ne modifie JAMAIS les données : produit un rapport (health-report.md) pour le mainteneur.
//
// - Liens vérifiés : site, YouTube, lien de financement, façons de participer.
//   Facebook, Instagram, X, LinkedIn, TikTok, Threads bloquent les scripts : non vérifiés ici.
// - Statut officiel : pour chaque entrée avec un SIREN, interroge l'API ouverte
//   « Recherche d'entreprises » (sans clé). Aucune donnée sur les dirigeants n'est lue ni stockée.

import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../src/data/annuaire.json', import.meta.url), 'utf8'));
const UA = 'annuaire-action-citoyenne/health-check (maintenance hebdomadaire)';
const TIMEOUT_MS = 20000;
const CONCURRENCY = 6;

// ---- 1. Collecte des liens à vérifier -------------------------------------------------
const jobs = [];
for (const e of data.entrees) {
  const add = (kind, url) => url && jobs.push({ id: e.id, nom: e.nom, kind, url });
  add('site', e.reseaux?.site);
  add('présentation', e.presentation);
  add('youtube', e.reseaux?.youtube);
  add('financement', e.cagnotte?.url);
  for (const a of e.participer ?? []) add(`participer:${a.type}`, a.url);
  for (const g of e.groupes_locaux ?? []) {
    add('groupe local', g.url);
    add('groupe local:site', g.reseaux?.site);
    add('groupe local:youtube', g.reseaux?.youtube);
    for (const a of g.participer ?? []) add(`groupe local:participer:${a.type}`, a.url);
  }
}

const regDomain = (host) => host.replace(/^www\./, '').split('.').slice(-2).join('.');

async function checkLink(job, retried = false) {
  try {
    const res = await fetch(job.url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': UA, accept: 'text/html,*/*' },
    });
    const final = new URL(res.url);
    const moved = regDomain(final.hostname) !== regDomain(new URL(job.url).hostname);
    if ([401, 403, 429, 999].includes(res.status)) return { ...job, status: 'bloqué', detail: `HTTP ${res.status} (probablement une protection anti-robot)` };
    if (res.status >= 500) {
      if (!retried) {
        await new Promise((r) => setTimeout(r, 3000));
        return checkLink(job, true);
      }
      return { ...job, status: 'délai', detail: `HTTP ${res.status} (erreur serveur persistante après 2 essais : à relancer)` };
    }
    if (res.status >= 400) return { ...job, status: 'mort', detail: `HTTP ${res.status}` };
    if (moved) return { ...job, status: 'déplacé', detail: `redirige vers ${final.origin}` };
    return { ...job, status: 'ok', detail: `HTTP ${res.status}` };
  } catch (err) {
    const code = err.cause?.code || err.name;
    if (err.name === 'TimeoutError') return { ...job, status: 'délai', detail: `pas de réponse en ${TIMEOUT_MS / 1000}s` };
    return { ...job, status: 'mort', detail: `erreur réseau (${code})` };
  }
}

async function pool(items, worker, n) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < items.length) {
        const idx = i++;
        out[idx] = await worker(items[idx]);
      }
    }),
  );
  return out;
}

console.log(`Vérification de ${jobs.length} liens…`);
const links = await pool(jobs, checkLink, CONCURRENCY);

// ---- 2. Statut officiel (SIREN) ---------------------------------------------------------
const legal = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const e of data.entrees.filter((x) => x.siren)) {
  try {
    const res = await fetch(`https://recherche-entreprises.api.gouv.fr/search?q=${e.siren}&per_page=1`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': UA },
    });
    if (!res.ok) {
      legal.push({ id: e.id, nom: e.nom, problem: `API indisponible (HTTP ${res.status})`, soft: true });
    } else {
      const r = (await res.json()).results?.[0];
      if (!r || r.siren !== e.siren) legal.push({ id: e.id, nom: e.nom, problem: `SIREN ${e.siren} introuvable dans le registre` });
      else if (r.etat_administratif !== 'A') legal.push({ id: e.id, nom: e.nom, problem: `structure non active au registre (état ${r.etat_administratif}, fermeture ${r.date_fermeture ?? 'n.c.'})` });
    }
  } catch (err) {
    legal.push({ id: e.id, nom: e.nom, problem: `API injoignable (${err.name})`, soft: true });
  }
  await sleep(250); // reste sous la limite de l'API
}

// ---- 3. Rapport --------------------------------------------------------------------------
const by = (s) => links.filter((l) => l.status === s);
const dead = by('mort'), moved = by('déplacé'), slow = by('délai'), blocked = by('bloqué');
const hardLegal = legal.filter((l) => !l.soft);
const softLegal = legal.filter((l) => l.soft);
const line = (l) => `- **${l.nom}** (\`${l.id}\`, ${l.kind}) — ${l.url} — ${l.detail}`;

const md = [
  `# Rapport de santé — ${new Date().toISOString().slice(0, 10)}`,
  '',
  `${links.length} liens vérifiés : ${by('ok').length} ok, ${dead.length} morts, ${moved.length} déplacés, ${slow.length} sans réponse, ${blocked.length} bloqués (à vérifier à la main).`,
  `${data.entrees.filter((x) => x.siren).length} structures avec SIREN contrôlées au registre : ${hardLegal.length} à examiner.`,
  '',
  'Ce rapport ne modifie aucune donnée. Un lien « mort » peut être une panne passagère : vérifier avant de retirer une entrée.',
];
const section = (title, items, fmt) => items.length && md.push('', `## ${title} (${items.length})`, ...items.map(fmt));
section('Liens morts', dead, line);
section('Liens déplacés (nouveau domaine)', moved, line);
section('Sans réponse ou erreur serveur (à relancer)', slow, line);
section('Statut officiel à examiner', hardLegal, (l) => `- **${l.nom}** (\`${l.id}\`) — ${l.problem}`);
section('API de registre indisponible (à relancer)', softLegal, (l) => `- **${l.nom}** (\`${l.id}\`) — ${l.problem}`);
if (blocked.length) md.push('', `<details><summary>Bloqués par une protection anti-robot (${blocked.length}) — à vérifier à la main</summary>`, '', ...blocked.map(line), '', '</details>');

const report = md.join('\n') + '\n';
writeFileSync(new URL('../health-report.md', import.meta.url), report);
console.log(report);

const findings = dead.length + moved.length + slow.length + hardLegal.length;
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `has_findings=${findings > 0}\n`);
