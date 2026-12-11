import type { APIContext } from 'astro';
import { urlsFor } from '../../../lib/api';

export const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });

const base = () => import.meta.env.BASE_URL.replace(/\/$/, '');

/** Adresses absolues quand l'adresse du site est connue (build GitHub Pages), relatives sinon (build local). */
export const urlsOf = (ctx: Pick<APIContext, 'site'>) => urlsFor(ctx.site ? ctx.site.origin : '', base());

export const apiBase = (ctx: Pick<APIContext, 'site'>) => `${ctx.site ? ctx.site.origin : ''}${base()}/api/v1`;
