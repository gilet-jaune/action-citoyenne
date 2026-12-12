# Contribuer

## Où sont les données
- **Un fichier par acteur** : `src/data/actors/<id>.json` (le nom du fichier est l'`id`, en minuscules, chiffres et `_`).
- `src/data/legende.json` : les listes de valeurs permises (types, thématiques, causes, formats…).
- `schema/actor.schema.json` : le schéma de chaque fiche. Les fichiers le déclarent en première ligne (`$schema`) : **votre éditeur** (VS Code, etc.) propose les champs, les valeurs permises et signale les erreurs pendant que vous tapez.

## Trois façons de contribuer
1. **Sans toucher au code** : ouvrez une issue avec le formulaire « Proposer un acteur ». Un mainteneur crée la fiche.
2. **Depuis le navigateur** : sur GitHub, ouvrez `src/data/actors/`, bouton *Add file → Create new file*, nom `<id>.json`, copiez une fiche existante, puis *Propose changes*. GitHub crée la copie et la Pull Request à votre place.
3. **En local** : forkez, créez `src/data/actors/<id>.json` en copiant une fiche existante, lancez `npm run validate` (la CI refait la même vérification et affiche les erreurs en ligne sur la Pull Request).

## Remplir une fiche
1. `id` : minuscules, chiffres et `_` ; doit être égal au nom du fichier.
2. Valeurs de `type` (journaliste, média, créateur, association, ong, collectif_citoyen), `portee`, `thematique`, `formats` : voir `src/data/legende.json`. Si vous modifiez ce fichier, lancez `npm run schema` et ajoutez `schema/actor.schema.json` au commit.
   - `metiers` : profession ou rôle que la personne ou le média affiche lui-même (journaliste, reporter, photographe, vidéaste, créateur de contenu, rédaction), parmi `legende.metiers`. Vide pour une association ou un collectif. Ne jamais déduire un statut.
   - `presentation` : la page « Qui sommes-nous / À propos » du site officiel de l'acteur (même domaine que `reseaux.site`). `node scripts/find-presentation.mjs` en propose depuis la page d'accueil ; `--apply` ne retient que les cas sûrs.
   - `causes` : causes que l'acteur affiche **lui-même** (bio, site, statuts), parmi `legende.causes`. Ne jamais en déduire une. Pour ajouter une cause au vocabulaire, ouvrez une issue.
   - `groupes_locaux` : groupes locaux d'une organisation `{ nom, lat, lon, url }`, repris de **sa page publique** ; position au niveau d'une ville (2 décimales), jamais d'adresse précise ni de contact (e-mail, téléphone). Les groupes s'affichent sur la carte en cercles creux. Un groupe peut porter ses propres liens (`reseaux` : instagram, telegram, bluesky…, et `participer`), seulement ceux que l'organisation affiche pour ce groupe : jamais un compte personnel, un e-mail ou un téléphone.
   - Chaque groupe a un identifiant stable (champ `id` facultatif, sinon dérivé du nom) : `…/acteur/<id>/#groupe-<id-du-groupe>`. Un groupe qui porte ses propres liens (`reseaux` ou `participer`) a aussi sa page `…/acteur/<id>/groupe/<id-du-groupe>/`, générée automatiquement ; un groupe sans lien propre reste une simple ligne de la liste.
   - `parent` : id d'une autre entrée dont celle-ci est une structure rattachée (ex. une antenne immatriculée à part). Un groupe local simple n'a pas besoin d'être une entrée à part.
   - `participer` : façons de s'impliquer `{ type, url }` (adherer, benevolat, petition, evenement, newsletter, rejoindre_groupe).
   - `lieux` : lieux d'action `{ nom, pays, lat, lon }`, 2 décimales max (ville ou région, jamais une adresse).
   - `langues` : codes ISO 639-1 des langues de publication (`["fr"]`, `["fr","en"]`).
   - `reseaux` : `site`, `youtube`, `instagram`, `facebook`, `bluesky`, `mastodon`, `x`, `linkedin`, `tiktok`, `threads`.
   - `description` (facultatif) : un court texte neutre par langue, 280 caractères max.
3. Laissez `verification.statut` à `"a_verifier"`.
4. Cagnotte : renseignez `plateforme` (helloasso, tipeee, utip, patreon, ulule, kisskissbankbank, liberapay, paypal, gofundme, autre) **et** `url`, `statut` à `"a_verifier"` (les mainteneurs le passent à `"active"` après contrôle).
5. Lancez `npm run validate`. La CI refait cette vérification.

## Qui peut figurer
Critères sur la structure, le financement et la licéité, jamais sur la cause défendue :
- elle agit publiquement dans l'intérêt de la population ;
- sa structure est identifiable (média, association déclarée, ONG, collectif public) et son financement publiquement connu ;
- elle est financée principalement par son public, ses adhérents ou des dons ; pour un média, pas de contrôle par un grand groupe ou un milliardaire ;
- son activité est licite et elle ne fait pas l'objet d'une procédure rendant risqué de la financer.

Si une structure fait l'objet d'une procédure (dissolution, enquête), mettre `verification.alerte_juridique` à `true` : aucun lien de financement n'est alors accepté ni affiché. En cas de doute, ouvrez une issue plutôt que d'ajouter le lien.

## Sources utiles pour vérifier
- Propriété d'un média : [Qui possède les médias ?](https://quipossede.fr/index.html)
- Page de don ou d'adhésion d'une association : la page officielle sur HelloAsso, ou le site de l'association.
- Missions de bénévolat : [JeVeuxAider.gouv.fr](https://www.jeveuxaider.gouv.fr/organisations).

## Règles
- Liens officiels uniquement, en https, annoncés par l'acteur lui-même.
- Uniquement des comptes et sites publics, présentés tels qu'ils se présentent eux-mêmes : pas de données personnelles (e-mail de contact, adresse, téléphone, photo de profil).
- Les mainteneurs vérifient chaque lien de financement avant de passer l'entrée en `verifiee`.

## Maintenance
- `node scripts/build-map-data.mjs` : régénère les étiquettes de la carte (`public/map-places.json`, `public/map-regions.json`, `public/map-departments.json`) depuis Natural Earth et france-geojson. À lancer à la main, rarement ; le site publié ne contacte jamais ces sources.
- `npm run test:unit` : tests unitaires (Vitest) de la logique de recherche et des filtres (`src/lib/filters.ts` : accents, fautes de frappe, combinaison des critères, adresse partageable). `npm test` lance les unitaires puis les tests navigateur.
- `npm run test:full` : construit le site puis lance les tests dans un vrai navigateur (`tests/`) : recherche, filtres et adresse partageable, carte, fiches, formulaire de contribution, téléphone (Pixel 7 émulé) et accessibilité (WCAG 2.1 A/AA, thèmes clair et sombre, via axe). En local ils utilisent votre Chrome ; la CI (`test.yml`) installe Chromium. Aucun test n'accède à Internet : les requêtes externes sont bloquées, et un test vérifie qu'aucun hôte externe n'est contacté avant un clic.
- `npm run health` : vérifie les liens (site, YouTube, financement, participation) et, pour les entrées avec `siren`, le statut au registre officiel. Écrit `health-report.md` ; ne modifie aucune donnée.
- `node scripts/lookup-ids.mjs [id…]` : propose des `siren` / `rna` depuis l'API ouverte Recherche d'entreprises, à valider à la main (jamais de données sur les dirigeants).
- Le workflow `health.yml` lance le contrôle chaque lundi et met à jour une issue « Rapport de santé » si quelque chose est à examiner.
- `node scripts/resolve-youtube.mjs` : retrouve l'identifiant de chaîne YouTube (UC…) des entrées dont le lien est un `@handle`, pour l'affichage des dernières vidéos (écrit `src/data/youtube-ids.json`). À relancer après l'ajout d'une chaîne ; jamais exécuté pendant le build.

- `npm run wiki:links` : retrouve les articles Wikipédia des acteurs (rapprochement par **site officiel Wikidata** uniquement, personnes exclues) ; le site affiche seulement ces liens, étiquetés comme source externe. `npm run wiki` ajoute, en option, des extraits datés (non affichés tant que `src/data/wikipedia.json` est vide).
- `npm run wiki` : trouve les articles Wikipédia des acteurs (`scripts/lookup-wikipedia.mjs`, rapprochement par **site officiel Wikidata** uniquement, personnes exclues) puis récupère un extrait par langue (`scripts/fetch-wikipedia.mjs`). Résultats gardés dans `src/data/wikipedia-links.json` et `src/data/wikipedia.json` avec une date de validité (TTL : 90 jours pour les extraits, 180 jours pour un rapprochement vérifié, 60 jours pour une absence) : un extrait encore valide n'est pas retéléchargé, et le build ne fait aucun appel réseau. `--force` / `--refresh` relancent tout. Le texte Wikipédia est sous licence CC BY-SA 4.0 : il est toujours affiché avec le lien de l'article, la licence et le lien de l'historique. Le site masque tout extrait de plus de 180 jours.

## Contenus de réseaux sociaux sur les pages des acteurs
Les pages `/acteur/<id>/` proposent YouTube (dernières vidéos), Instagram, Facebook et Bluesky **uniquement après un clic** sur un bouton explicite : rien n'est chargé depuis ces réseaux avant. Ne jamais ajouter de script ni d'iframe qui se charge automatiquement.


## Accès aux données (API statique)

Le build publie, sous `/api/v1/`, des fichiers JSON/CSV en lecture seule : `index.json` (point d'entrée), `actors.json`, `actors/<id>.json`, `groups.json`, `facets.json`, `actors.csv`. Le code est dans `src/pages/api/v1/` ; **la liste des champs publiés est dans `src/lib/api.ts`** (`publicActor`, `publicGroup`) : tout nouveau champ de fiche reste privé tant qu'on ne l'y ajoute pas. Ne jamais y exposer les notes de vérification, le vérificateur, l'origine du signalement ni les extraits Wikipédia ; `tests/unit/api.test.ts` le vérifie, ainsi que l'absence d'adresse électronique et de numéro de téléphone. La licence des données (**Licence Ouverte 2.0**) et son périmètre se règlent dans `src/lib/site.ts` (`DATA_LICENCE`, `DATA_SCOPE`). Un changement incompatible crée un nouveau dossier (`/api/v2/`) au lieu de modifier `v1`.

## Licence du code, licence des données, contributions

Le **code** est sous **GNU AGPL v3 ou ultérieure** (fichier `LICENSE`) : en proposant une modification du code, vous acceptez qu'elle soit publiée sous cette licence.

Les données publiées (fiches, API) sont sous **Licence Ouverte 2.0**, avec attribution. Le mainteneur n'est pas propriétaire des contenus décrits : la licence ne couvre que la sélection, la structure et les textes rédigés pour l'annuaire. Les noms, logos, liens et contenus des acteurs, et les listes reprises de sites tiers, gardent leurs droits d'origine.

En proposant une fiche ou une correction, vous acceptez que **votre texte** soit publié sous cette licence, et vous ne devez pas coller de contenu protégé (articles, textes de présentation longs, photos). Résumez avec vos mots et indiquez la source dans les notes de vérification. Pour une liste reprise d'un site officiel (groupes locaux), n'en gardez que ce qui est nécessaire : nom, page officielle, position à la ville ; jamais d'adresse, de téléphone ni de courriel.

## Propriété et financement d'un média (`transparence`)

Champ facultatif, pour les médias : `{ "proprietaire": "…", "financement": ["abonnements"], "source": "https://…", "date": "AAAA-MM-JJ" }`. Valeurs de `financement` : voir `financement_media` dans `src/data/legende.json`. Règles : **faits uniquement**, repris d'une page datée et publique (mentions légales, page « qui sommes-nous », rapport, décision) dont l'adresse est dans `source` ; jamais d'appréciation, de comparaison ni de mot qui juge. Pas de liste de médias « à éviter » : un média qui ne remplit pas les critères (structure, financement, licéité) n'est simplement pas ajouté, ou passe en `rejetee` avec le motif sourcé dans les notes.
