import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Sur GitHub Pages, le workflow définit SITE (https://<user>.github.io) et BASE_PATH (/<repo>).
// Sans SITE (build local), pas de sitemap : il exige des URL absolues.
const site = process.env.SITE || undefined;

export default defineConfig({
  site,
  base: process.env.BASE_PATH || '/',
  integrations: site ? [sitemap()] : [],
});
