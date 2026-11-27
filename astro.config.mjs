import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { DEFAULT_LANG, LANG_META } from './src/i18n/index.ts';

// Sur GitHub Pages, le workflow définit SITE (https://<user>.github.io) et BASE_PATH (/<repo>).
// Sans SITE (build local), pas de sitemap : il exige des URL absolues.
const site = process.env.SITE || undefined;

export default defineConfig({
  site,
  base: process.env.BASE_PATH || '/',
  integrations: site
    ? [sitemap({
        serialize: (item) => ({ ...item, url: item.url.endsWith('/') ? item.url : `${item.url}/` }),
        i18n: {
          defaultLocale: DEFAULT_LANG,
          locales: Object.fromEntries(Object.entries(LANG_META).map(([k, v]) => [k, v.locale.replace('_', '-')])),
        },
      })]
    : [],
});
