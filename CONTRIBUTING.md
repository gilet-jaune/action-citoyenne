# Contribuer

## Option 1 : ouvrir une issue
Utilisez le formulaire « Proposer un média / créateur ». Un mainteneur ajoutera l'entrée.

## Option 2 : Pull Request
1. Forkez, puis ajoutez un objet dans `entrees` de `src/data/annuaire.json` en copiant une entrée existante.
2. `id` : minuscules, chiffres et `_` ; unique.
3. Valeurs de `type`, `portee`, `thematique`, `tags` : voir `legende` dans le fichier.
4. Laissez `verification.statut` à `"a_verifier"`.
5. Cagnotte : renseignez `plateforme` (helloasso, tipeee, utip, patreon, ulule, kisskissbankbank, liberapay, paypal, gofundme, autre) **et** `url`, `statut` à `"active"`.
6. Lancez `npm run validate`. La CI refait cette vérification.

## Règles
- Liens officiels uniquement, en https, annoncés par l'acteur lui-même.
- Uniquement des médias/personnes publiques agissant en tant que tels : pas de données personnelles.
- Les mainteneurs vérifient chaque lien de financement avant de passer l'entrée en `verifiee`.
