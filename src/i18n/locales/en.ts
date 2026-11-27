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
