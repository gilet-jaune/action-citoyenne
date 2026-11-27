# Annuaire de la presse indépendante

Site statique (Astro) alimenté par `src/data/annuaire.json`.

- `npm install` puis `npm run dev` : développement
- `npm run build` : génère `dist/` (hébergeable sur GitHub Pages, Netlify, Cloudflare Pages…)

## Ajouter une entrée
Ajouter un objet dans `entrees` de `src/data/annuaire.json` (voir `legende` pour les valeurs permises).
Une cagnotte n'est affichée que si `cagnotte.url` est renseigné ; passer `verification.statut`
à `verifiee` uniquement après contrôle manuel du lien officiel.
