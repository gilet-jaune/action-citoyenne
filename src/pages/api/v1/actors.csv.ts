import type { APIRoute } from 'astro';
import data from '../../../lib/data';
import { actorsCsv } from '../../../lib/api';
import { urlsOf } from './_shared';

// Version tableur : une ligne par acteur, listes séparées par « ; ».
export const GET: APIRoute = (ctx) => new Response(actorsCsv(data.entrees, urlsOf(ctx)), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
