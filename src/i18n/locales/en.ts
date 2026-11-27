import type { Section } from './fr';
import type { DeepPartial, Translation } from '../index';

const enAbout: Section[] = [
  {
    h: 'Why this directory',
    p: [
      'This directory started from a concern: while changes to the legal framework on the use of force by law enforcement are being debated, it is essential that independent journalists and information creators can document what happens on the ground, and that the public knows where to find them.',
      'Free information depends on resources. Yet much of the French media is owned by a handful of billionaires and large industrial or financial groups. Editorial independence has a cost that only readers, donors and subscribers can bear, without depending on wealthy patrons, owning families or controlling shareholders.',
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
      'Bring independent media, journalists and information creators together in one place.',
      'Let you find them by place of action (map), format (video, photo, infographic, podcast…) and topic (conflicts, protests, civic life…).',
      'Give direct access to their websites, social networks and funding options (fundraisers, subscriptions, donations) so you can support them directly.',
    ],
  },
  {
    h: 'What we mean by "independent"',
    p: ['An entry is included when, to our knowledge:'],
    ul: [
      'the outlet or creator is mainly funded by its audience (subscriptions, donations, memberships) or by non-profit structures;',
      'it is not controlled by a large industrial or financial group, or by a billionaire;',
      'its ownership and funding are publicly known.',
    ],
  },
  {
    h: '',
    p: [
      'Independent press is not politically neutral for that reason: independence refers to ownership and funding, not to an editorial line. The site does not endorse the content of any entry.',
    ],
  },
  {
    h: 'Link verification',
    p: [
      'Funding links are a sensitive point: a fake fundraiser diverts donations. Each entry carries a "To verify" or "Verified" status. Only official links, announced by the actor themselves, are accepted, and an automated check rejects domains that do not match the announced platform. Always check for yourself before donating.',
    ],
  },
  {
    h: 'Privacy',
    p: [
      'The site sets no cookies, uses no trackers or analytics, keeps no visit history and loads no external service: the map is built into the site. Places of action are given at city or region level, never as a precise address.',
    ],
  },
  {
    h: 'Contributing',
    p: [
      'The directory is open: anyone can suggest an outlet, a correction or a funding link through an issue or a pull request on the project repository. See CONTRIBUTING.md for the rules.',
    ],
  },
];

export const en: DeepPartial<Translation> = {
  slugs: { home: '', about: 'about' },
  siteName: 'Independent Press Directory',
  homeDescription:
    'Independent media, journalists and information creators: find them by place of action, format (video, photo, infographic…) and topic, with their social networks and ways to support them.',
  intro:
    'Find independent media, journalists and information creators by place of action, format and topic, then reach their networks and ways to support them.',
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
  footer: 'Data last updated {date}. A mistake or an omission? Suggest a fix with an issue or a pull request.',
  aboutTitle: 'About',
  aboutDescription:
    'Why this directory exists: to make independent press easier to find and to fund, away from the billionaires and large groups that own the media.',
  about: enAbout,
  labels: {
    journaliste_independant: 'Independent journalist',
    media_independant: 'Independent media',
    createur_contenu: 'Content creator',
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
    a_verifier: 'To verify',
    verifiee: 'Verified',
    fermee: 'Closed',
    rejetee: 'Rejected',
  } as Record<string, string>,
};
