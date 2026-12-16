import type { Page } from '@playwright/test';
import { readdirSync } from 'node:fs';

const LOCAL = new Set(['127.0.0.1', 'localhost']);

/** Hôtes externes contactés par la page (le site promet de n'en contacter aucun avant un clic). */
export function trackExternal(page: Page): Set<string> {
  const hosts = new Set<string>();
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.protocol.startsWith('http') && !LOCAL.has(u.hostname)) hosts.add(u.host);
  });
  return hosts;
}

/** Erreurs JavaScript non gérées sur la page. */
export function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Aucun accès réseau externe pendant les tests (stables, hors ligne). */
export async function blockExternal(page: Page) {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (route) => route.abort());
}

/** Nombre de fiches dans l'annuaire : lu dans les données, pour ne pas figer un total dans les tests. */
export const TOTAL = readdirSync('src/data/actors').filter((f) => f.endsWith('.json')).length;
