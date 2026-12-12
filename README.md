# Annuaire de l'action citoyenne

Annuaire statique (Astro) des acteurs qui œuvrent pour la population (médias indépendants, journalistes, associations, ONG, collectifs) : comment les suivre, y participer et les financer. Alimenté par un fichier par acteur dans `src/data/actors/`.

- `npm install` puis `npm run dev` : développement
- `npm run build` : génère `dist/` (hébergeable sur GitHub Pages, Netlify, Cloudflare Pages…)

## Ajouter une entrée
Créer `src/data/actors/<id>.json` en copiant une fiche existante (valeurs permises : `src/data/legende.json` ; schéma : `schema/actor.schema.json`), puis `npm run validate`. Détails dans `CONTRIBUTING.md`.
Une cagnotte n'est affichée que si `cagnotte.url` est renseigné ; passer `verification.statut`
à `verifiee` uniquement après contrôle manuel du lien officiel.

## Ajouter une langue
Le site est multilingue (français par défaut à la racine, autres langues sous `/<code>/`).

1. Copier `src/i18n/locales/en.json` en `src/i18n/locales/<code>.json` et traduire (ne pas toucher aux clés ni aux `{variables}`). **Une traduction partielle suffit** : toute clé absente retombe sur le français. Le français (`fr.json`) est la référence.
   `slugs` définit les URL localisées (ex. `/de/uber-uns/`).
2. Dans `src/i18n/index.ts` : importer le fichier, l'ajouter à `TRANSLATIONS` et à `LANG_META`
   (`locale`, `nativeName`, `dir: 'ltr' | 'rtl'`, `switchLabel`).
3. `npm run validate` : signale les clés inconnues, les `{variables}` modifiées ou manquantes (erreurs) et le pourcentage traduit ; puis `npm run build`.

Routes, balises `hreflang`, sitemap, sélecteur de langue et sens d'écriture (RTL) sont dérivés de cette configuration.

Côté données, `langues` (codes ISO 639-1 des langues de publication) alimente le filtre « Langue du contenu » ;
`description` accepte un texte court par code de langue (`{ "fr": "…", "en": "…" }`, repli sur le français).

## Licences

- **Code** (ce dépôt : site, scripts, tests) : **GNU AGPL v3 ou ultérieure**, voir [`LICENSE`](LICENSE). Qui modifie ce code et le met en ligne comme service doit en publier le code source modifié sous la même licence. Les dépendances gardent leurs propres licences.
- **Données** (fiches, fichiers de `/api/v1/`) : **Licence Ouverte 2.0**, avec attribution, dans les limites décrites dans [`CONTRIBUTING.md`](CONTRIBUTING.md#licence-du-code-licence-des-données-contributions) : les contenus des acteurs décrits gardent leurs droits d'origine.
