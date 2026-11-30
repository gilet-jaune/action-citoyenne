// Chargement des données du site : un fichier par acteur (src/data/actors/<id>.json), vocabulaires et méta.
// Même forme qu'avant la séparation : { version, derniere_mise_a_jour, legende, entrees }.
import legende from '../data/legende.json';
import meta from '../data/meta.json';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const modules = import.meta.glob('../data/actors/*.json', { eager: true, import: 'default' }) as Record<string, any>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const entrees: any[] = Object.entries(modules)
  .sort(([a], [b]) => a.localeCompare(b))
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  .map(([, { $schema, ...entry }]) => entry);

export default { ...meta, legende, entrees };
