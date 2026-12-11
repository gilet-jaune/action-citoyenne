import type { APIRoute } from 'astro';
import data from '../../../lib/data';
import { publicGroup, publishable } from '../../../lib/api';
import { json, urlsOf } from './_shared';

// Tous les groupes locaux à plat (un par ligne), avec l'identifiant de l'acteur auquel ils appartiennent.
export const GET: APIRoute = (ctx) => {
  const url = urlsOf(ctx);
  return json({
    mise_a_jour: data.derniere_mise_a_jour,
    groupes: publishable(data.entrees).flatMap((e) => (e.groupes_locaux ?? []).map((g: never) => publicGroup(e.id, g, url))),
  });
};
