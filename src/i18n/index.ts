/**
 * Configuration i18n. Pour ajouter une langue :
 *   1. créer src/i18n/locales/<code>.ts (traduction partielle acceptée : le français sert de repli)
 *   2. l'enregistrer dans TRANSLATIONS et LANG_META ci-dessous
 * Routes, hreflang, sitemap, sélecteur de langue et sens d'écriture en découlent automatiquement.
 */
import { fr } from './locales/fr';
import { en } from './locales/en';

export type Translation = typeof fr;
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? (T[K] extends unknown[] ? T[K] : DeepPartial<T[K]>) : T[K] };

export const DEFAULT_LANG = 'fr';

export const LANG_META = {
  fr: { locale: 'fr_FR', nativeName: 'Français', dir: 'ltr', switchLabel: 'Lire cette page en français' },
  en: { locale: 'en_US', nativeName: 'English', dir: 'ltr', switchLabel: 'Read this page in English' },
  // ar: { locale: 'ar_AR', nativeName: 'العربية', dir: 'rtl', switchLabel: 'اقرأ هذه الصفحة بالعربية' },
} as const;

const TRANSLATIONS: Record<keyof typeof LANG_META, DeepPartial<Translation>> = { fr, en };

export type Lang = keyof typeof LANG_META;
export const LANGS = Object.keys(LANG_META) as Lang[];
export type PageKey = 'home' | 'about' | 'actor' | 'group' | 'contribute';
export const PAGES: PageKey[] = ['home', 'about', 'contribute'];

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
function merge<T>(base: T, over: unknown): T {
  if (!isObj(base) || !isObj(over)) return (over ?? base) as T;
  const out: Record<string, unknown> = { ...base };
  for (const k of Object.keys(over)) out[k] = merge((base as Record<string, unknown>)[k], over[k]);
  return out as T;
}

const cache = new Map<Lang, Translation>();
/** Traductions d'une langue, complétées par la langue par défaut pour toute clé manquante. */
export function getUi(lang: Lang): Translation {
  if (!cache.has(lang)) cache.set(lang, merge(fr as Translation, TRANSLATIONS[lang]));
  return cache.get(lang)!;
}

/** Chemin d'une page (avec slash final, sans base) : `/`, `/a-propos/`, `/en/`, `/en/about/`. */
export function pathFor(page: PageKey, lang: Lang, id?: string, sub?: string): string {
  const ui = getUi(lang);
  const slug = ui.slugs[page];
  if (page === 'group') return `${lang === DEFAULT_LANG ? '' : `/${lang}`}/${ui.slugs.actor}/${id}/${ui.slugs.group}/${sub}/`;
  const prefix = lang === DEFAULT_LANG ? '' : `/${lang}`;
  return `${prefix}/${slug ? `${slug}/` : ''}${id ? `${id}/` : ''}`.replace(/^$/, '/');
}

export const NETWORKS: [string, string][] = [
  ['site', 'Site'],
  ['youtube', 'YouTube'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
  ['bluesky', 'Bluesky'],
  ['mastodon', 'Mastodon'],
  ['x', 'X'],
  ['linkedin', 'LinkedIn'],
  ['tiktok', 'TikTok'],
  ['threads', 'Threads'],
  ['telegram', 'Telegram'],
];

export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
