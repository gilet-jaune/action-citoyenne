import type { APIRoute } from 'astro';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import ActorBody from '../../../components/ActorBody.astro';
import data from '../../../lib/data';
import { LANGS, pathFor, type Lang } from '../../../i18n';

// Fiche d'un acteur sans habillage de page, chargée à la demande par la boîte de dialogue de l'accueil
// (au lieu d'être répétée 48 fois dans le HTML de la page d'accueil). Même origine, aucune ressource externe.
export function getStaticPaths() {
  return LANGS.flatMap((lang) =>
    data.entrees.filter((e) => e.verification.statut !== 'rejetee').map((e) => ({ params: { lang, id: e.id }, props: { lang, id: e.id } })),
  );
}

export const GET: APIRoute = async ({ props }) => {
  const { lang, id } = props as { lang: Lang; id: string };
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const e = data.entrees.find((x) => x.id === id)!;
  const pid = (e as { parent?: string | null }).parent;
  const p = pid ? data.entrees.find((x) => x.id === pid) : null;
  const container = await AstroContainer.create();
  const html = await container.renderToString(ActorBody, {
    props: {
      e,
      lang,
      pageHref: `${base}${pathFor('actor', lang, id)}`,
      parent: p ? { nom: p.nom, href: `${base}${pathFor('actor', lang, p.id)}` } : undefined,
    },
  });
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
};
