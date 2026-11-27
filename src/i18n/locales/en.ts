import type { Section } from './fr';
import type { DeepPartial, Translation } from '../index';

const enAbout: Section[] = [
  {
    h: 'Why this directory',
    p: [
      'The people and groups working for the population (independent media, journalists, associations, NGOs, citizen collectives) are scattered across dozens of sites and networks. This directory has one simple goal: to centralise how to follow them, take part and fund them.',
      'It started from a concern: while changes to the legal framework on the use of force by law enforcement are being debated, it is essential that independent journalists and information creators can document what happens on the ground, and that the public knows where to find them.',
      'Free information and civic action depend on resources. Yet much of the French media is owned by a handful of billionaires and large industrial or financial groups. Independence has a cost that only readers, donors, subscribers and members can bear, without depending on wealthy patrons, owning families or controlling shareholders.',
    ],
  },
  {
    h: 'Legal background',
    p: [
      "The text in question is the bill \"visant à reconnaître une présomption de légitime défense pour les forces de l'ordre dans l'exercice de leurs fonctions\" (to recognise a presumption of self-defence for law enforcement in the exercise of their duties). According to the Senate, its single article creates a rebuttable presumption that national police officers and national gendarmerie personnel used their weapon lawfully: any contrary evidence can overturn it.",
      'Parliament definitively adopted it on 20 November 2026. As of 27 November 2026 the Constitutional Council has been seized (by deputies, then senators) and has not yet ruled. The text is backed by police unions and criticised notably by Amnesty International France and the CNCDH, who worry about its effect on oversight of the use of force. This page will be updated after the decision.',
    ],
    links: [
      { label: 'Senate: presentation of the law (in French)', href: 'https://www.senat.fr/travaux-parlementaires/textes-legislatifs/la-loi-en-clair/proposition-de-loi-visant-a-reconnaitre-une-presomption-de-legitime-defense-pour-les-forces-de-lordre-dans-lexercice-de-leurs-fonctions.html' },
      { label: 'National Assembly: legislative file (in French)', href: 'https://www.assemblee-nationale.fr/dyn/17/dossiers/presomption_legitime_defense_forces_ordre' },
      { label: 'Amnesty International France: analysis (in French)', href: 'https://www.amnesty.fr/reperes/loi-presomption-legitime-defense-de-la-police-ce-qu-il-faut-savoir/' },
      { label: 'CNCDH: letter of 29 June 2026 (in French)', href: 'https://www.cncdh.fr/sites/default/files/2026-07/2026-06-29%20-%20Lettre%20CNCDH%20PPL%20pre%CC%81somption%20le%CC%81gitime%20d%C3%A9fense%20-%20Assembl%C3%A9e%20Nationale.pdf' },
    ],
  },
  {
    h: 'What the site does',
    ul: [
      'Bring together actors serving the public interest: media, journalists, information creators, associations, NGOs and citizen collectives.',
      'Let you find them by place of action (map), type, topic, content format and language.',
      'Give direct access to follow them (websites, networks), take part (membership, volunteering, petitions, events, newsletters) and fund them (fundraisers, subscriptions, donations).',
    ],
  },
  {
    h: 'Who can be listed',
    p: ['An entry is included when, to our knowledge:'],
    ul: [
      'it acts publicly in the interest of the population (information, defence of rights, solidarity, environment…), whatever its cause or sensibility;',
      'its structure is identifiable (media outlet, registered association, NGO, public collective) and its funding is publicly known;',
      'it is mainly funded by its audience, members or donations and, for a media outlet, is not controlled by a large industrial or financial group or by a billionaire;',
      'its activity is lawful and it is not the subject of proceedings that would make funding it risky.',
    ],
  },
  {
    h: '',
    p: [
      'These criteria concern structure, funding and lawfulness, never the cause being defended. Independence does not mean political neutrality, and the site does not endorse the content of any entry.',
    ],
  },
  {
    h: 'Link verification',
    p: [
      'Funding links are a sensitive point: a fake fundraiser diverts donations. Each entry carries a "To verify" or "Verified" status. Only official links, announced by the actor themselves, are accepted, and an automated check rejects domains that do not match the announced platform. When an organisation is the subject of proceedings (dissolution, investigation), no funding link is shown and we say so. Always check for yourself before donating.',
    ],
  },
  {
    h: 'Privacy',
    p: [
      'The site sets no cookies, uses no trackers or analytics, keeps no visit history and loads no external service: the map is built into the site. Places of action are given at city or region level, never as a precise address. Only public accounts and websites are listed, with no personal contact data.',
    ],
  },
  {
    h: 'Contributing',
    p: [
      'The directory is open: anyone can suggest an actor, a correction or a link through an issue or a pull request on the project repository. See CONTRIBUTING.md for the rules.',
    ],
  },
];

export const en: DeepPartial<Translation> = {
  slugs: { home: '', about: 'about' },
  siteName: 'Civic Action Directory',
  homeDescription:
    'Independent media, journalists, associations, NGOs and collectives: find them by place, topic, format and language, then follow them, take part and support them directly.',
  intro:
    'Find the people and groups working for the population (independent media, journalists, associations, NGOs, collectives) by place of action, topic, format and language, then follow them, take part and support them.',
  notice:
    'Work in progress. Links marked "To verify" have not been checked: always make sure a fundraiser is official before donating. This site stores no data about you and loads no external service.',
  nav: { about: 'About', back: '← Back to the directory' },
  mapLabel: 'Map of places of action',
  mapInfo: '{located} of {total} result(s) shown on the map. The others have no place of action yet.',
  mapUnavailable: 'Base map unavailable; markers still work.',
  filters: {
    label: 'Filters',
    search: 'Search by name…',
    allTypes: 'All types',
    allScopes: 'All scopes',
    allLangs: 'All languages',
    format: 'Content format',
    theme: 'Topic',
    participate: 'How to take part',
    withFunding: 'With fundraiser',
    verifiedOnly: 'Verified only',
    reset: 'Reset',
    type: 'Type',
    scope: 'Scope',
    lang: 'Content language',
  },
  count_one: '{n} result',
  count_other: '{n} results',
  donate: 'Support',
  noFunding: 'No fundraiser listed',
  legalAlert: 'Legal review in progress: no funding link shown.',
  participateLabel: 'Take part',
  footer: 'Data last updated {date}. A mistake or an omission? Suggest a fix with an issue or a pull request.',
  resources: {
    title: 'Go further',
    intro: 'These external platforms complement the directory. They are independent of this site, which does not control their content.',
    groups: [
      {
        h: 'Find a volunteering mission',
        items: [
          { label: 'JeVeuxAider.gouv.fr', href: 'https://www.jeveuxaider.gouv.fr/organisations', desc: 'Public platform: associations and missions, on site or remote (in French).' },
          { label: 'HelloAsso', href: 'https://www.helloasso.com/e/cat/benevolat', desc: 'Association directory: volunteering, memberships and events (in French).' },
        ],
      },
      {
        h: 'Donate to an association',
        items: [
          { label: 'Dons-legs.com', href: 'https://www.dons-legs.com/v2/', desc: 'Guide to organisations authorised to receive tax-deductible gifts (in French).' },
        ],
      },
      {
        h: "Check a media outlet's independence",
        items: [
          { label: 'Qui possède les médias ?', href: 'https://quipossede.fr/index.html', desc: 'Who owns the French media (in French).' },
          { label: 'Spiil: independent media list', href: 'https://www.spiil.org/liste-medias-independants/', desc: 'List kept by the union of independent online news publishers (in French).' },
        ],
      },
    ],
  },
  aboutTitle: 'About',
  aboutDescription:
    'Why this directory exists: to centralise how to follow, join and fund the people and groups working for the population, away from the billionaires and large groups that own the media.',
  about: enAbout,
  labels: {
    journaliste_independant: 'Independent journalist',
    media_independant: 'Independent media',
    createur_contenu: 'Content creator',
    association: 'Association',
    ong: 'NGO',
    collectif_citoyen: 'Citizen collective',
    local: 'Local',
    metropolitaine: 'Metropolitan',
    regionale: 'Regional',
    nationale: 'National',
    internationale: 'International',
    information_generale: 'General news',
    enquetes: 'Investigations',
    guerre_conflits: 'War & conflicts',
    manifestations: 'Protests',
    civisme: 'Civic life',
    politique: 'Politics',
    justice: 'Justice',
    droits_humains: 'Human rights',
    social: 'Social issues',
    logement: 'Housing',
    sante: 'Health',
    education: 'Education',
    egalite_discriminations: 'Equality & discrimination',
    solidarite_entraide: 'Solidarity & mutual aid',
    economie: 'Economy',
    environnement: 'Environment',
    sciences: 'Science',
    culture: 'Culture',
    international: 'International affairs',
    a_determiner: 'To be determined',
    video: 'Video',
    photo: 'Photo',
    infographie: 'Infographic',
    podcast: 'Podcast',
    article: 'Article',
    interview: 'Interview',
    live: 'Live',
    newsletter: 'Newsletter',
    adherer: 'Join',
    benevolat: 'Volunteer',
    petition: 'Petition',
    evenement: 'Events',
    rejoindre_groupe: 'Join a group',
    a_verifier: 'To verify',
    verifiee: 'Verified',
    fermee: 'Closed',
    rejetee: 'Rejected',
  },
};
