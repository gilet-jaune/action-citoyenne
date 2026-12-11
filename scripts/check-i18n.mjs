// Contrôle des traductions (src/i18n/locales/*.json). Le français est la référence.
//  - erreur : clé qui n'existe pas en français (faute de frappe probable), variable {…} absente ou ajoutée,
//             type de valeur différent ;
//  - avertissement : clé manquante (le français sert de repli), liste de longueur différente (une liste est remplacée en bloc).
// Usage : node scripts/check-i18n.mjs   (lancé par `npm run validate` et `npm run build`)
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/i18n/locales/', import.meta.url);
const load = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
const REF = 'fr';
const ref = load(`${REF}.json`);
const vars = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

function* leaves(node, path = []) {
  if (typeof node === 'string') yield [path.join('.'), node];
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) yield* leaves(v, [...path, k]);
}
const at = (root, path) => path.split('.').reduce((n, k) => (n == null ? undefined : n[k]), root);

let errors = 0;
const err = (lang, msg) => { errors++; console.error(`i18n ${lang}: ${msg}`); };
const warn = (lang, msg) => console.warn(`i18n ${lang} (avertissement): ${msg}`);

const refLeaves = new Map(leaves(ref));
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== `${REF}.json`)) {
  const lang = f.replace('.json', '');
  const tr = load(f);
  const own = new Map(leaves(tr));
  let missing = 0;
  for (const [path, text] of own) {
    if (!refLeaves.has(path)) { err(lang, `clé inconnue en ${REF} : ${path}`); continue; }
    if (!String(text).trim() && String(refLeaves.get(path)).trim()) err(lang, `texte vide alors que le français est renseigné : ${path}`);
    if (vars(text) !== vars(refLeaves.get(path))) err(lang, `variables différentes pour ${path} : {${vars(text)}} au lieu de {${vars(refLeaves.get(path))}}`);
  }
  for (const [path] of refLeaves) if (!own.has(path)) missing++;
  // Listes : remplacées en bloc, donc leur longueur doit correspondre.
  (function walk(r, t, path) {
    if (Array.isArray(r) && Array.isArray(t) && r.length !== t.length) warn(lang, `${path} a ${t.length} éléments au lieu de ${r.length} (la liste est remplacée en bloc)`);
    if (r && t && typeof r === 'object' && typeof t === 'object') for (const k of Object.keys(t)) if (k in r) walk(r[k], t[k], path ? `${path}.${k}` : k);
  })(ref, tr, '');
  const done = refLeaves.size - missing;
  console.log(`i18n ${lang}: ${done}/${refLeaves.size} textes traduits (${Math.round((100 * done) / refLeaves.size)} %)${missing ? ', le reste retombe sur le français' : ''}`);
}
if (errors) { console.error(`${errors} erreur(s) de traduction`); process.exit(1); }
