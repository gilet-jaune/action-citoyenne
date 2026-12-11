import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Contrôle des fichiers d'étiquettes de la carte (générés par scripts/build-map-data.mjs).
const load = (name: string) => JSON.parse(readFileSync(new URL(`../../public/${name}`, import.meta.url), 'utf8'));
const size = (name: string) => readFileSync(new URL(`../../public/${name}`, import.meta.url)).length;

const regions = load('map-regions.json').features as { properties: { nom: string; lat: number; lon: number }; geometry: { coordinates: number[][][][] } | null }[];
const departments = load('map-departments.json').features as { properties: { nom: string; code: string; lat: number; lon: number }; geometry: { coordinates: number[][][][] } }[];
const places = load('map-places.json') as { n: string; lat: number; lon: number; z: number; c?: number }[];

describe('régions', () => {
  const names = regions.map((r) => r.properties.nom);
  it('contiennent la métropole, les cinq régions d’outre-mer et les collectivités', () => {
    for (const n of ['Bretagne', 'Île-de-France', 'Corse', 'Guadeloupe', 'Martinique', 'Guyane', 'La Réunion', 'Mayotte', 'Nouvelle-Calédonie', 'Polynésie française', 'Saint-Pierre-et-Miquelon', 'Wallis-et-Futuna', 'Saint-Martin', 'Saint-Barthélemy'])
      expect(names, n).toContain(n);
    expect(new Set(names).size).toBe(names.length);
  });
  it('les collectivités sans contour sont des points (pas de géométrie)', () => {
    const points = regions.filter((r) => !r.geometry).map((r) => r.properties.nom);
    expect(points).toContain('Nouvelle-Calédonie');
    expect(points).not.toContain('Bretagne');
  });
});

describe('départements', () => {
  it('ont 96 départements métropolitains et les cinq d’outre-mer, codes uniques', () => {
    const codes = departments.map((d) => d.properties.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const c of ['01', '2A', '2B', '69', '95', '971', '972', '973', '974', '976']) expect(codes, c).toContain(c);
    expect(departments.length).toBe(101);
  });
});

describe('cohérence', () => {
  it('toutes les coordonnées sont valides et le point d’étiquette est dans le monde', () => {
    for (const f of [...regions, ...departments]) {
      expect(Math.abs(f.properties.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(f.properties.lon)).toBeLessThanOrEqual(180);
      for (const poly of f.geometry?.coordinates ?? []) for (const ring of poly) {
        expect(ring.length).toBeGreaterThanOrEqual(4);
        for (const [x, y] of ring) { expect(Math.abs(x)).toBeLessThanOrEqual(180); expect(Math.abs(y)).toBeLessThanOrEqual(90); }
      }
    }
  });
  it('les villes sont triées par importance et incluent Paris en capitale et des villes d’outre-mer', () => {
    const names = places.map((p) => p.n);
    expect(places.find((p) => p.n === 'Paris')?.c).toBe(1);
    for (const n of ['Nouméa', 'Papeete', 'Cayenne', 'Fort-de-France']) expect(names, n).toContain(n);
    for (let i = 1; i < places.length; i++) expect(places[i].z).toBeGreaterThanOrEqual(places[i - 1].z);
  });
  it('les fichiers restent légers (chargés par les visiteurs)', () => {
    expect(size('map-places.json')).toBeLessThan(80_000);
    expect(size('map-regions.json')).toBeLessThan(200_000);
    expect(size('map-departments.json')).toBeLessThan(400_000);
  });
});
