# Contribuer

## Option 1 : ouvrir une issue
Utilisez le formulaire « Proposer un média / créateur ». Un mainteneur ajoutera l'entrée.

## Option 2 : Pull Request
1. Forkez, puis ajoutez un objet dans `entrees` de `src/data/annuaire.json` en copiant une entrée existante.
2. `id` : minuscules, chiffres et `_` ; unique.
3. Valeurs de `type`, `portee`, `thematique`, `formats` : voir `legende` dans le fichier.
   - `lieux` : lieux d'action `{ nom, pays, lat, lon }`, 2 décimales max (ville ou région, jamais une adresse).
   - `langues` : codes ISO 639-1 des langues de publication (`["fr"]`, `["fr","en"]`).
   - `reseaux` : `site`, `youtube`, `instagram`, `facebook`, `bluesky`, `mastodon`, `x`, `linkedin`, `tiktok`, `threads`.
   - `description` (facultatif) : un court texte neutre par langue, 280 caractères max.
4. Laissez `verification.statut` à `"a_verifier"`.
5. Cagnotte : renseignez `plateforme` (helloasso, tipeee, utip, patreon, ulule, kisskissbankbank, liberapay, paypal, gofundme, autre) **et** `url`, `statut` à `"a_verifier"` (les mainteneurs le passent à `"active"` après contrôle).
6. Lancez `npm run validate`. La CI refait cette vérification.

## Règles
- Liens officiels uniquement, en https, annoncés par l'acteur lui-même.
- Uniquement des comptes et sites publics, présentés tels qu'ils se présentent eux-mêmes : pas de données personnelles (e-mail de contact, adresse, téléphone, photo de profil).
- Les mainteneurs vérifient chaque lien de financement avant de passer l'entrée en `verifiee`.
