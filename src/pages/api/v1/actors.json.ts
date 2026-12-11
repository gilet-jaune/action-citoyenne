import type { APIRoute } from 'astro';
import data from '../../../lib/data';
import { publicActor, publishable } from '../../../lib/api';
import { json, urlsOf } from './_shared';

// Toutes les fiches, sans la liste détaillée des groupes locaux (voir groups.json et actors/<id>.json).
export const GET: APIRoute = (ctx) => {
  const url = urlsOf(ctx);
  return json({ mise_a_jour: data.derniere_mise_a_jour, acteurs: publishable(data.entrees).map((e) => publicActor(e, url)) });
};
