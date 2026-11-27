export type Section = { h: string; p?: string[]; ul?: string[]; links?: { label: string; href: string }[] };

const frAbout: Section[] = [
  {
    h: 'Pourquoi cet annuaire',
    p: [
      "Cet annuaire est né d'une inquiétude : à l'heure où les évolutions du cadre légal sur l'usage de la force par les forces de l'ordre suscitent des débats, il est essentiel que des journalistes et des créateurs d'information indépendants puissent documenter ce qui se passe sur le terrain, et que le public sache où les trouver.",
      "Une information libre dépend de moyens. Or une grande partie des médias français appartient à quelques milliardaires et grands groupes industriels ou financiers. L'indépendance éditoriale a un coût que seuls les lecteurs, les donateurs et les abonnés peuvent assumer, sans dépendre de riches mécènes, de familles propriétaires ou d'actionnaires de contrôle.",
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
      "Rassembler au même endroit les médias, journalistes et créateurs d'information indépendants.",
      "Permettre de les trouver par lieu d'action (carte), format (vidéo, photo, infographie, podcast…) et thématique (conflits, manifestations, civisme…).",
      'Donner un accès direct à leurs sites, à leurs réseaux et à leurs moyens de financement (cagnottes, abonnements, dons), pour les soutenir directement.',
    ],
  },
  {
    h: 'Ce que nous entendons par « indépendant »',
    p: ['Une entrée est retenue lorsque, à notre connaissance :'],
    ul: [
      'le média ou le créateur est financé principalement par son public (abonnements, dons, adhésions) ou par des structures à but non lucratif ;',
      "il n'est pas contrôlé par un grand groupe industriel ou financier, ni par un milliardaire ;",
      'sa propriété et son financement sont publiquement connus.',
    ],
  },
  {
    h: '',
    p: [
      "La presse indépendante n'est pas pour autant neutre politiquement : l'indépendance désigne la propriété et le financement, pas une ligne éditoriale. Le site ne cautionne le contenu d'aucune entrée.",
    ],
  },
  {
    h: 'Vérification des liens',
    p: [
      "Les liens de financement sont un point sensible : une fausse cagnotte détourne des dons. Chaque entrée porte un statut « À vérifier » ou « Vérifiée ». Seuls les liens officiels, annoncés par l'acteur lui-même, sont acceptés, et un contrôle automatique refuse les domaines ne correspondant pas à la plateforme annoncée. Vérifiez toujours par vous-même avant de donner.",
    ],
  },
  {
    h: 'Respect de la vie privée',
    p: [
      "Le site ne dépose aucun cookie, n'utilise aucun traceur ni outil d'analyse, ne conserve aucun historique de visite et ne charge aucun service externe : la carte est intégrée au site. Les lieux d'action sont indiqués à l'échelle d'une ville ou d'une région, jamais d'une adresse précise.",
    ],
  },
  {
    h: 'Contribuer',
    p: [
      "L'annuaire est ouvert : chacun peut proposer un média, une correction ou un lien de financement via une issue ou une Pull Request sur le dépôt du projet. Consultez le fichier CONTRIBUTING.md pour les règles.",
    ],
  },
];

/** Langue de référence : toutes les clés sont obligatoires ici. Les autres langues peuvent être partielles. */
export const fr = {
  slugs: { home: '', about: 'a-propos' },
  siteName: 'Annuaire de la presse indépendante',
  homeDescription:
    "Médias, journalistes et créateurs d'information indépendants : trouvez-les par lieu d'action, format (vidéo, photo, infographie…) et thématique, avec leurs réseaux et moyens de les soutenir.",
  intro:
    "Trouvez des médias, journalistes et créateurs d'information indépendants par lieu d'action, format et thématique, puis accédez à leurs réseaux et à leurs moyens de soutien.",
  notice:
    "Annuaire en construction. Les liens marqués « À vérifier » n'ont pas été contrôlés : vérifiez toujours qu'une cagnotte est bien officielle avant de donner. Ce site ne stocke aucune donnée sur vous et ne charge aucun service externe.",
  nav: { about: 'À propos', back: "← Retour à l'annuaire" },
  mapLabel: "Carte des lieux d'action",
  mapInfo:
    "{located} sur {total} résultat(s) localisé(s) sur la carte. Les autres n'ont pas encore de lieu d'action renseigné.",
  mapUnavailable: 'Fond de carte indisponible, les repères restent utilisables.',
  filters: {
    label: 'Filtres',
    search: 'Rechercher un nom…',
    allTypes: 'Tous les types',
    allScopes: 'Toutes portées',
    allLangs: 'Toutes les langues',
    format: 'Format de contenu',
    theme: 'Thématique',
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
  footer:
    'Données mises à jour le {date}. Une erreur, un oubli ? Proposez une correction via une issue ou une Pull Request.',
  aboutTitle: 'À propos',
  aboutDescription:
    'Pourquoi cet annuaire existe : rendre la presse indépendante plus visible et plus facile à financer, loin des milliardaires et des grands groupes qui possèdent les médias.',
  about: frAbout,
  labels: {
    journaliste_independant: 'Journaliste indépendant·e',
    media_independant: 'Média indépendant',
    createur_contenu: 'Créateur·rice de contenu',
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
    a_verifier: 'À vérifier',
    verifiee: 'Vérifiée',
    fermee: 'Fermée',
    rejetee: 'Rejetée',
  } as Record<string, string>,
};
