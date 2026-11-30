// Règles partagées par le validateur et le générateur de schéma JSON (une seule source de vérité).

/** Réseaux sociaux : domaines acceptés (null = instance libre, seule la validité de l'URL est vérifiée). */
export const HOSTS = {
  instagram: ['instagram.com'],
  youtube: ['youtube.com', 'youtu.be'],
  facebook: ['facebook.com', 'fb.com'],
  bluesky: ['bsky.app'],
  x: ['x.com', 'twitter.com'],
  linkedin: ['linkedin.com'],
  tiktok: ['tiktok.com'],
  telegram: ['t.me', 'telegram.me'],
  threads: ['threads.net', 'threads.com'],
  mastodon: null,
};

/** Plateformes de financement reconnues ; « autre » = domaine libre, à revoir à la main. */
export const FUNDING = {
  helloasso: ['helloasso.com'],
  tipeee: ['tipeee.com', 'fr.tipeee.com'],
  utip: ['utip.io'],
  patreon: ['patreon.com'],
  ulule: ['ulule.com'],
  kisskissbankbank: ['kisskissbankbank.com'],
  liberapay: ['liberapay.com'],
  paypal: ['paypal.com', 'paypal.me'],
  gofundme: ['gofundme.com'],
  leetchi: ['leetchi.com'],
  lepotcommun: ['lepotcommun.fr'],
  donorbox: ['donorbox.org'],
  autre: null,
};

/** Réseaux affichables sur une fiche (en plus du site). */
export const NETWORK_KEYS = ['site', ...Object.keys(HOSTS)];
