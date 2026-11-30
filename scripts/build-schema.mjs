// Régénère schema/actor.schema.json depuis src/data/legende.json (npm run schema).
// Le validateur échoue si le schéma versionné n'est pas à jour.
import { writeFileSync } from 'node:fs';
import { loadLegende, schemaFile } from './lib/data.mjs';
import { buildSchema } from './lib/schema.mjs';

writeFileSync(schemaFile, JSON.stringify(buildSchema(loadLegende()), null, 2) + '\n');
console.log('schema/actor.schema.json mis à jour.');
