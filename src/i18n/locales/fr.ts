export type Section = { h: string; p?: string[]; ul?: string[]; links?: { label: string; href: string }[] };

const frAbout: Section[] = [
  {
    h: 'Pourquoi cet annuaire',
    p: [
      "Les acteurs qui œuvrent pour la population (médias indépendants, journalistes, associations, ONG, collectifs citoyens) sont dispersés sur des dizaines de sites et de réseaux. Cet annuaire a un objectif simple : centraliser comment les suivre, y participer et les financer.",
      "Il est né d'une inquiétude : à l'heure où les évolutions du cadre légal sur l'usage de la force par les forces de l'ordre suscitent des débats, il est essentiel que des journalistes et des créateurs d'information indépendants puissent documenter ce qui se passe sur le terrain, et que le public sache où les trouver.",
      "Une information libre et une action citoyenne dépendent de moyens. Or une grande partie des médias français appartient à quelques milliardaires et grands groupes industriels ou financiers. L'indépendance a un coût que seuls les lecteurs, les donateurs, les abonnés et les adhérents peuvent assumer, sans dépendre de riches mécènes, de familles propriétaires ou d'actionnaires de contrôle.",
    ],
  },
  {
    h: 'Contexte légal',
    p: [
      "Le texte en cause est la proposition de loi « visant à reconnaître une présomption de légitime défense pour les forces de l'ordre dans l'exercice de leurs fonctions ». D'après le Sénat, son article unique crée une présomption simple d'usage légal de leur arme pour les agents de la police nationale et les militaires de la gendarmerie nationale : elle peut être renversée par toute preuve contraire.",
      "Le Parlement l'a adoptée définitivement le 20 novembre 2026. Au 27 novembre 2026, le Conseil constitutionnel est saisi (par des députés puis des sénateurs) et ne s'est pas encore prononcé. Le texte est soutenu par des syndicats de police et critiqué notamment par Amnesty International France et la CNCDH, qui s'inquiètent de son effet sur le contrôle de l'usage de la force. Cette page sera mise à jour après la décision.",
    ],
    links: [
      { label: 'Sénat : présentation de la loi', href: 'https://www.senat.fr/travaux-parlementaires/textes-legislatifs/la-loi-en-clair/proposition-de-loi-visant-a-reconnaitre-une-presomption-de-legitime-defense-pour-les-forces-de-lordre-dans-lexercice-de-leurs-fonctions.html' },
      { label: 'Assemblée nationale : dossier législatif', href: 'https://www.assemblee-nationale.fr/dyn/17/dossiers/presomption_legitime_defense_forces_ordre' },
      { label: 'Amnesty International France : analyse', href: 'https://www.amnesty.fr/reperes/loi-presomption-legitime-defense-de-la-police-ce-qu-il-faut-savoir/' },
      { label: 'CNCDH : lettre du 29 juin 2026', href: 'https://www.cncdh.fr/sites/default/files/2026-07/2026-06-29%20-%20Lettre%20CNCDH%20PPL%20pre%CC%81somption%20le%CC%81gitime%20d%C3%A9fense%20-%20Assembl%C3%A9e%20Nationale.pdf' },
    ],
  },
  {
    h: 'Ce que fait le site',
    ul: [
      "Rassembler au même endroit les acteurs de l'intérêt collectif : médias, journalistes, créateurs d'information, associations, ONG et collectifs citoyens.",
      "Permettre de les trouver par lieu d'action (carte), type, thématique, format de contenu et langue.",
      "Donner un accès direct pour les suivre (sites, réseaux), y participer (adhésion, bénévolat, pétitions, événements, newsletters) et les financer (cagnottes, abonnements, dons).",
    ],
  },
  {
    h: 'Qui peut figurer',
    p: ['Une entrée est retenue lorsque, à notre connaissance :'],
    ul: [
      "elle agit publiquement dans l'intérêt de la population (information, défense de droits, solidarité, environnement…), quelle que soit sa cause ou sa sensibilité ;",
      'sa structure est identifiable (média, association déclarée, ONG, collectif public) et son financement est publiquement connu ;',
      "elle est financée principalement par son public, ses adhérents ou des dons, et, pour un média, n'est pas contrôlée par un grand groupe industriel ou financier ni par un milliardaire ;",
      "son activité est licite et elle ne fait pas l'objet d'une procédure qui rendrait risqué de la financer.",
    ],
  },
  {
    h: '',
    p: [
      "Ces critères portent sur la structure, le financement et la licéité, jamais sur la cause défendue. Les causes affichées sur chaque fiche sont celles que l'acteur revendique lui-même ; elles n'engagent pas le site. L'indépendance ne signifie pas neutralité politique, et le site ne cautionne le contenu d'aucune entrée.",
    ],
  },
  {
    h: 'Vérification des liens',
    p: [
      "Les liens de financement sont un point sensible : une fausse cagnotte détourne des dons. Chaque entrée porte un statut « À vérifier » ou « Vérifiée ». Seuls les liens officiels, annoncés par l'acteur lui-même, sont acceptés, et un contrôle automatique refuse les domaines ne correspondant pas à la plateforme annoncée. Lorsqu'une structure fait l'objet d'une procédure (dissolution, enquête), aucun lien de financement n'est affiché et nous le signalons. Vérifiez toujours par vous-même avant de donner.",
    ],
  },
  {
    h: 'Respect de la vie privée',
    p: [
      "Le site ne dépose aucun cookie, n'utilise aucun traceur ni outil d'analyse, ne conserve aucun historique de visite et ne charge aucun service externe : la carte est intégrée au site. Les lieux d'action sont indiqués à l'échelle d'une ville ou d'une région, jamais d'une adresse précise. Seuls des comptes et sites publics sont référencés, sans données personnelles de contact.",
    ],
  },
  {
    h: 'Indépendance du site',
    p: [
      "Ce site n'est affilié à aucune administration, aucun parti, aucune fondation ni plateforme publique, et n'en reprend ni l'identité visuelle ni les données. Il renvoie vers les pages officielles de chaque acteur et crédite ses sources. Pour chercher une mission de bénévolat, la plateforme publique JeVeuxAider.gouv.fr reste la référence.",
    ],
  },
  {
    h: 'Contribuer',
    p: [
      "L'annuaire est ouvert : chacun peut proposer un acteur, une correction ou un lien via une issue ou une Pull Request sur le dépôt du projet. Consultez le fichier CONTRIBUTING.md pour les règles.",
    ],
  },
];

/** Langue de référence : toutes les clés sont obligatoires ici. Les autres langues peuvent être partielles. */
export const fr = {
  slugs: { home: '', about: 'a-propos' },
  siteName: "Annuaire de l'action citoyenne",
  homeDescription:
    "Médias indépendants, journalistes, associations, ONG et collectifs : trouvez-les par lieu, thématique, format et langue, puis suivez-les, participez et soutenez-les directement.",
  intro:
    "Trouvez les acteurs qui œuvrent pour la population (médias indépendants, journalistes, associations, ONG, collectifs) par lieu d'action, thématique, format et langue, puis suivez-les, participez et soutenez-les.",
  notice:
    "Annuaire en construction. Les liens marqués « À vérifier » n'ont pas été contrôlés : vérifiez toujours qu'une cagnotte est bien officielle avant de donner. Ce site ne stocke aucune donnée sur vous et ne charge aucun service externe.",
  nav: { about: 'À propos', back: "← Retour à l'annuaire" },
  mapLabel: "Carte des lieux d'action",
  mapInfo:
    "{located} sur la carte · {national} de portée nationale ou internationale (pas de point) · {unknown} sans lieu renseigné.",
  mapUnavailable: 'Fond de carte indisponible, les repères restent utilisables.',
  filters: {
    label: 'Filtres',
    search: 'Rechercher un nom…',
    allTypes: 'Tous les types',
    allScopes: 'Toutes portées',
    allLangs: 'Toutes les langues',
    format: 'Format de contenu',
    theme: 'Thématique',
    cause: 'Cause défendue',
    participate: 'Comment participer',
    volunteerHint: 'Pour chercher une mission de bénévolat, voir',
    noPlace: 'Sans lieu précis',
    withFunding: 'Avec cagnotte',
    verifiedOnly: 'Vérifiées uniquement',
    reset: 'Réinitialiser',
    type: 'Type',
    scope: 'Portée',
    lang: 'Langue du contenu',
  },
  count_one: '{n} résultat',
  count_other: '{n} résultats',
  donate: 'Soutenir',
  noFunding: 'Pas de cagnotte référencée',
  legalAlert: 'Vérification juridique en cours : aucun lien de financement affiché.',
  participateLabel: 'Participer',
  footer:
    'Données mises à jour le {date}. Une erreur, un oubli ? Proposez une correction via une issue ou une Pull Request.',
  resources: {
    title: 'Aller plus loin',
    intro: "Ces plateformes externes complètent l'annuaire. Elles sont indépendantes de ce site, qui ne contrôle pas leur contenu.",
    groups: [
      {
        h: 'Trouver une mission de bénévolat',
        items: [
          { label: 'JeVeuxAider.gouv.fr', href: 'https://www.jeveuxaider.gouv.fr/organisations', desc: 'Plateforme publique : associations et missions, sur le terrain ou à distance.' },
          { label: 'HelloAsso', href: 'https://www.helloasso.com/e/cat/benevolat', desc: "Annuaire d'associations : bénévolat, adhésions et événements." },
        ],
      },
      {
        h: 'Donner à une association',
        items: [
          { label: 'Dons-legs.com', href: 'https://www.dons-legs.com/v2/', desc: 'Guide des organismes habilités à recevoir des dons déductibles.' },
        ],
      },
      {
        h: "Vérifier l'indépendance d'un média",
        items: [
          { label: 'Qui possède les médias ?', href: 'https://quipossede.fr/index.html', desc: 'Les propriétaires des médias français.' },
          { label: 'Spiil : liste des médias indépendants', href: 'https://www.spiil.org/liste-medias-independants/', desc: "Liste tenue par le Syndicat de la presse indépendante d'information en ligne." },
        ],
      },
    ],
  },
  aboutTitle: 'À propos',
  aboutDescription:
    "Pourquoi cet annuaire existe : centraliser comment suivre, rejoindre et financer les acteurs qui œuvrent pour la population, à l'abri des milliardaires et des grands groupes qui possèdent les médias.",
  about: frAbout,
  labels: {
    journaliste_independant: 'Journaliste indépendant·e',
    media_independant: 'Média indépendant',
    createur_contenu: 'Créateur·rice de contenu',
    association: 'Association',
    ong: 'ONG',
    collectif_citoyen: 'Collectif citoyen',
    local: 'Local',
    metropolitaine: 'Métropolitaine',
    regionale: 'Régionale',
    nationale: 'Nationale',
    internationale: 'Internationale',
    information_generale: 'Information générale',
    enquetes: 'Enquêtes',
    guerre_conflits: 'Guerre & conflits',
    manifestations: 'Manifestations',
    civisme: 'Civisme',
    politique: 'Politique',
    justice: 'Justice',
    droits_humains: 'Droits humains',
    social: 'Social',
    logement: 'Logement',
    sante: 'Santé',
    education: 'Éducation',
    egalite_discriminations: 'Égalité & discriminations',
    solidarite_entraide: 'Solidarité & entraide',
    economie: 'Économie',
    environnement: 'Environnement',
    sciences: 'Sciences',
    culture: 'Culture',
    international: 'International',
    a_determiner: 'À déterminer',
    video: 'Vidéo',
    photo: 'Photo',
    infographie: 'Infographie',
    podcast: 'Podcast',
    article: 'Article',
    interview: 'Interview',
    live: 'Direct',
    newsletter: 'Newsletter',
    climat_environnement: 'Climat & environnement',
    feminisme_egalite: 'Féminisme & égalité de genre',
    antiracisme: 'Antiracisme',
    lgbtqi: 'Droits LGBTQI+',
    justice_sociale: 'Justice sociale',
    migrations_exil: 'Migrations & exil',
    handicap: 'Handicap',
    animaux: 'Cause animale',
    paix: 'Paix & désarmement',
    liberte_presse: 'Liberté de la presse',
    droits_numeriques: 'Droits & libertés numériques',
    solidarite_precarite: 'Solidarité & lutte contre la précarité',
    agriculture_alimentation: 'Agriculture & alimentation',
    democratie_participation: 'Démocratie & participation',
    travail_syndicalisme: 'Travail & syndicalisme',
    territoires_ruralite: 'Territoires & ruralité',
    jeunesse: 'Jeunesse',
    aines: 'Aînés',
    culture_patrimoine: 'Culture & patrimoine',
    consommation: 'Consommation',
    securite: 'Sécurité & prévention',
    adherer: 'Adhérer',
    benevolat: 'Bénévolat',
    petition: 'Pétition',
    evenement: 'Événements',
    rejoindre_groupe: 'Rejoindre un groupe',
    a_verifier: 'À vérifier',
    verifiee: 'Vérifiée',
    fermee: 'Fermée',
    rejetee: 'Rejetée',
  } as Record<string, string>,
};
