// Chargement / écriture des données : un fichier par acteur dans src/data/actors/<id>.json,
// plus src/data/legende.json (vocabulaires) et src/data/meta.json (version, date de mise à jour).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const at = (rel) => new URL(rel, root);

export const SCHEMA_REF = '../../../schema/actor.schema.json';
export const actorsDir = at('src/data/actors/');
export const schemaFile = at('schema/actor.schema.json');

const readJson = (url) => JSON.parse(readFileSync(url, 'utf8'));

export const loadLegende = () => readJson(at('src/data/legende.json'));

/** { version, derniere_mise_a_jour, legende, entrees } — entrées triées par nom de fichier. */
export function loadData() {
  const files = readdirSync(actorsDir).filter((f) => f.endsWith('.json')).sort();
  const entrees = files.map((file) => {
    // eslint-disable-next-line no-unused-vars
    const { $schema, ...e } = readJson(new URL(file, actorsDir));
    Object.defineProperty(e, '__file', { value: file }); // non énumérable : jamais réécrit
    return e;
  });
  return { ...readJson(at('src/data/meta.json')), legende: loadLegende(), entrees };
}

/** Écrit (ou met à jour) le fichier d'un acteur, avec la référence au schéma en première ligne. */
export function saveActor(e) {
  writeFileSync(new URL(`${e.id}.json`, actorsDir), JSON.stringify({ $schema: SCHEMA_REF, ...e }, null, 2) + '\n');
}
