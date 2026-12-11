import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { actorsCsv, publicActor, publishable, urlsFor } from '../../src/lib/api';

const dir = new URL('../../src/data/actors/', import.meta.url);
const entries = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const url = urlsFor('https://example.org', '/annuaire');

describe('API : ce qui est publié', () => {
  const out = publishable(entries).map((e) => publicActor(e, url, true));
  const text = JSON.stringify(out);

  it('ne publie ni notes internes, ni nom du vérificateur, ni origine du signalement', () => {
    for (const a of out as Record<string, unknown>[]) {
      expect(Object.keys(a).filter((k) => ['notes', 'verifie_par', 'source_signalement', 'wikipedia', 'cagnotte'].includes(k))).toEqual([]);
      expect(Object.keys(a.verification as object).filter((k) => !['statut', 'date', 'alerte_juridique'].includes(k))).toEqual([]);
    }
  });

  it('ne contient aucune adresse électronique ni numéro de téléphone', () => {
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    expect(text).not.toMatch(/(?<![\d.])(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}(?!\d)/);
  });

  it('masque le lien de financement d’une structure sous procédure', () => {
    const e = { id: 'x', nom: 'X', verification: { statut: 'a_verifier', alerte_juridique: true }, cagnotte: { plateforme: 'autre', url: 'https://x.org/don', statut: 'a_verifier' } };
    expect((publicActor(e, url) as Record<string, unknown>).financement).toBeUndefined();
    const ok = { ...e, verification: { statut: 'a_verifier', alerte_juridique: false } };
    expect((publicActor(ok, url) as { financement: { url: string } }).financement.url).toBe('https://x.org/don');
  });

  it('publie le bloc propriété et financement avec sa source', () => {
    const a = out.find((x) => x.id === 'vert') as unknown as { transparence: { financement: string[]; source: string; date: string } };
    expect(a.transparence.financement).toEqual(['dons']);
    expect(a.transparence.source).toMatch(/^https:\/\//);
    expect(a.transparence.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('écarte les entrées rejetées', () => {
    const list = [
      { id: 'a', verification: { statut: 'rejetee' } },
      { id: 'b', verification: { statut: 'a_verifier' } },
    ];
    expect(publishable(list).map((e) => e.id)).toEqual(['b']);
  });

  it('donne des adresses absolues vers les pages dans chaque langue', () => {
    const a = out.find((x) => x.id === 'emmaus_france') as unknown as { pages: Record<string, string>; groupes_locaux: unknown[] };
    expect(a.pages.fr).toBe('https://example.org/annuaire/acteur/emmaus_france/');
    expect(a.pages.en).toBe('https://example.org/annuaire/en/actor/emmaus_france/');
    expect(a.groupes_locaux.length).toBeGreaterThan(200);
  });
});

describe('API : export tableur', () => {
  const csv = actorsCsv(entries, url);
  it('a un en-tête et une ligne par acteur publiable', () => {
    const lines = csv.trim().split('\n');
    expect(lines[0].startsWith('id,nom,type')).toBe(true);
    expect(lines.length - 1).toBe(publishable(entries).length);
  });
  it('neutralise les formules de tableur', () => {
    const c = actorsCsv([{ id: 'a', nom: '=HYPERLINK("x")', verification: { statut: 'a_verifier' } }], url);
    expect(c).toContain('"\'=HYPERLINK(""x"")"');
  });
});
