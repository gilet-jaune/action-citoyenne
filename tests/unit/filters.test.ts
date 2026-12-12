import { describe, expect, it } from 'vitest';
import {
  cardMatches,
  emptyState,
  matchesText,
  norm,
  parseState,
  rank,
  serializeState,
  tokensOf,
  within1,
  km,
  distanceTo,
  type CardData,
} from '../../src/lib/filters';

const card = (over: Partial<CardData> = {}): CardData => ({
  name: 'mediapart',
  search: 'mediapart journal d investigation en ligne',
  type: 'media_independant',
  portee: 'nationale',
  langue: ['fr'],
  theme: ['enquetes'],
  format: [],
  metier: [],
  cause: [],
  participer: [],
  cagnotte: true,
  verified: false,
  hasPoint: true,
  suivre: true,
  agir: false,
  points: [],
  ...over,
});

describe('norm / tokensOf', () => {
  it('retire accents et majuscules', () => {
    expect(norm('Éléphant À Noël')).toBe('elephant a noel');
  });
  it('découpe sur tout ce qui n’est pas alphanumérique', () => {
    expect(tokensOf("Arrêt sur images, l'info!")).toEqual(['arret', 'sur', 'images', 'l', 'info']);
    expect(tokensOf('   ')).toEqual([]);
  });
});

describe('within1', () => {
  it.each([
    ['amnesty', 'amnesty', true],
    ['amnisty', 'amnesty', true], // substitution
    ['amnesty', 'amnest', true], // oubli
    ['amnesty', 'amnestty', true], // ajout
    ['amnesty', 'amnasti', false], // deux fautes
    ['abc', 'abcde', false], // longueurs trop différentes
    ['', 'a', true],
  ])('%s ~ %s → %s', (a, b, expected) => {
    expect(within1(a, b)).toBe(expected);
  });
});

describe('matchesText', () => {
  const hay = 'reporterre quotidien de l ecologie';
  it('exige tous les mots', () => {
    expect(matchesText(hay, ['ecologie'])).toBe(true);
    expect(matchesText(hay, ['ecologie', 'absent'])).toBe(false);
  });
  it('accepte une sous-chaîne', () => {
    expect(matchesText(hay, ['report'])).toBe(true);
  });
  it('tolère une faute à partir de 4 lettres seulement', () => {
    expect(matchesText(hay, ['ecolgie'])).toBe(true);
    expect(matchesText(hay, ['ecx'])).toBe(false); // trop court pour être corrigé
  });
  it('une recherche vide correspond à tout', () => {
    expect(matchesText(hay, [])).toBe(true);
  });
});

describe('rank', () => {
  it('place le nom qui commence par le mot avant celui qui le contient', () => {
    expect(rank('mediapart', ['media'])).toBe(0);
    expect(rank('le media libre', ['media'])).toBe(0); // début de mot
    expect(rank('multimedia', ['media'])).toBe(1);
    expect(rank('anticor', ['media'])).toBe(2);
    expect(rank('anticor', [])).toBe(0);
  });
});

describe('cardMatches', () => {
  it('sans filtre, tout passe', () => {
    expect(cardMatches(card(), emptyState())).toBe(true);
  });
  it('combine les critères par ET, les valeurs d’un même groupe par OU', () => {
    const s = emptyState();
    s.groups.theme = ['social', 'enquetes'];
    expect(cardMatches(card(), s)).toBe(true);
    s.selects.type = 'ong';
    expect(cardMatches(card(), s)).toBe(false);
  });
  it('filtre par langue, portée et cagnotte', () => {
    const s = emptyState();
    s.selects.langue = 'en';
    expect(cardMatches(card(), s)).toBe(false);
    s.selects.langue = 'fr';
    s.toggles.cagnotte = true;
    expect(cardMatches(card(), s)).toBe(true);
    expect(cardMatches(card({ cagnotte: false }), s)).toBe(false);
  });
  it('« sans lieu précis » ne garde que les fiches sans point sur la carte', () => {
    const s = emptyState();
    s.toggles.nolieu = true;
    expect(cardMatches(card({ hasPoint: true }), s)).toBe(false);
    expect(cardMatches(card({ hasPoint: false }), s)).toBe(true);
  });
  it('lit la recherche dans le texte indexé', () => {
    const s = emptyState();
    s.q = 'Investigation';
    expect(cardMatches(card(), s)).toBe(true);
    s.q = 'football';
    expect(cardMatches(card(), s)).toBe(false);
  });
});

describe('adresse partageable', () => {
  it('un état vide donne une adresse vide', () => {
    expect(serializeState(emptyState())).toBe('');
  });
  it('fait l’aller-retour sans perte', () => {
    const s = emptyState();
    s.q = 'écologie & climat';
    s.selects.type = 'ong';
    s.groups.theme = ['social', 'justice'];
    s.groups.cause = ['climat_environnement'];
    s.toggles.cagnotte = true;
    s.toggles.nolieu = true;
    const qs = serializeState(s);
    expect(qs).toContain('soutien=1');
    expect(qs).toContain('sans-lieu=1');
    expect(parseState('?' + qs)).toEqual(s);
  });
  it('ignore les valeurs vides et inconnues', () => {
    const s = parseState('?theme=,,social,&soutien=0&inconnu=1&q=');
    expect(s.groups.theme).toEqual(['social']);
    expect(s.toggles.cagnotte).toBe(false);
    expect(serializeState(s)).toBe('theme=social');
  });
  it('accepte une adresse sans « ? »', () => {
    expect(parseState('q=anticor').q).toBe('anticor');
  });
});

import { facetCounts, type CardData as Card } from '../../src/lib/filters';

describe('compteurs de facettes', () => {
  const mk = (over: Partial<Card>): { card: Card } => ({
    card: { name: 'x', search: 'x', type: 'ong', portee: 'nationale', langue: ['fr'], theme: [], format: [], metier: [], cause: [], participer: [], cagnotte: false, verified: false, hasPoint: true, ...over },
  });
  const items = [mk({ cause: ['climat'], theme: ['environnement'] }), mk({ cause: ['climat', 'logement'] }), mk({ cause: ['logement'], type: 'association' }), mk({ cagnotte: true })];

  it('compte chaque valeur sans filtre', () => {
    const c = facetCounts(items, emptyState());
    expect(c.groups.cause).toEqual({ climat: 2, logement: 2 });
    expect(c.selects.type).toEqual({ ong: 3, association: 1 });
    expect(c.toggles.cagnotte).toBe(1);
  });

  it('ne compte pas la liste elle-même : cocher « climat » laisse « logement » disponible', () => {
    const s = emptyState();
    s.groups.cause = ['climat'];
    const c = facetCounts(items, s);
    expect(c.groups.cause).toEqual({ climat: 2, logement: 2 });
  });

  it('tient compte des autres filtres', () => {
    const s = emptyState();
    s.selects.type = 'association';
    const c = facetCounts(items, s);
    expect(c.groups.cause).toEqual({ logement: 1 });
    expect(c.selects.type).toEqual({ ong: 3, association: 1 });
  });
});

describe('près de chez moi', () => {
  const paris: [number, number] = [48.86, 2.35];
  const lyon: [number, number] = [45.76, 4.84];
  it('calcule une distance plausible (Paris–Lyon ≈ 392 km)', () => {
    expect(Math.round(km(paris, lyon))).toBeGreaterThan(385);
    expect(Math.round(km(paris, lyon))).toBeLessThan(400);
  });
  it('garde le repère le plus proche', () => {
    expect(Math.round(distanceTo([lyon, paris], paris)!)).toBe(0);
    expect(distanceTo([], paris)).toBeNull();
  });
  it('filtre par rayon, et écarte les fiches sans repère', () => {
    const s = emptyState();
    s.near = '48.86,2.35';
    s.km = '50';
    expect(cardMatches(card({ points: [[48.9, 2.4]] }), s)).toBe(true);
    expect(cardMatches(card({ points: [lyon] }), s)).toBe(false);
    expect(cardMatches(card({ points: [] }), s)).toBe(false);
  });
  it('sans rayon, tout est conservé (tri seulement)', () => {
    const s = emptyState();
    s.near = '48.86,2.35';
    expect(cardMatches(card({ points: [lyon] }), s)).toBe(true);
    expect(cardMatches(card({ points: [] }), s)).toBe(true);
  });
  it('lit et écrit l’adresse, et rejette une valeur invalide', () => {
    const s = parseState('?pres=48.86,2.35&rayon=50');
    expect(s.near).toBe('48.86,2.35');
    expect(s.km).toBe('50');
    expect(serializeState(s)).toBe('pres=48.86%2C2.35&rayon=50');
    expect(parseState('?pres=abc&rayon=50').near).toBe('');
    expect(parseState('?pres=99,2').near).toBe('');
  });
  it('« à suivre » et « où agir »', () => {
    const s = emptyState();
    s.toggles.suivre = true;
    expect(cardMatches(card({ suivre: false }), s)).toBe(false);
    const a = emptyState();
    a.toggles.agir = true;
    expect(cardMatches(card({ agir: false }), a)).toBe(false);
    expect(cardMatches(card({ agir: true }), a)).toBe(true);
  });
});
