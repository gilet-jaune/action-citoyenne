import type { APIRoute } from 'astro';
import data from '../../../../lib/data';
import { publicActor, publishable } from '../../../../lib/api';
import { json, urlsOf } from '../_shared';

export function getStaticPaths() {
  return publishable(data.entrees).map((e) => ({ params: { id: e.id }, props: { id: e.id } }));
}

// Une fiche, avec ses groupes locaux.
export const GET: APIRoute = (ctx) => {
  const e = data.entrees.find((x) => x.id === (ctx.props as { id: string }).id)!;
  return json(publicActor(e, urlsOf(ctx), true));
};
