// Génère les données d'étiquettes de la carte (villes et régions) à partir de jeux de données ouverts.
// Lancement manuel : node scripts/build-map-data.mjs   → écrit public/map-places.json et public/map-regions.json
// Jamais exécuté pendant le build du site : le site publié ne fait aucune requête vers ces sources.
//
// Sources et licences :
//  - Natural Earth, « Populated places » (domaine public) : https://www.naturalearthdata.com/
//  - gregoiredavid/france-geojson, régions simplifiées (données IGN Admin Express, Licence Ouverte 2.0)
//    https://github.com/gregoiredavid/france-geojson

import { writeFileSync } from 'node:fs';

const PLACES = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_populated_places_simple.geojson';
const REGIONS = 'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions-version-simplifiee.geojson';
const REGIONS_OM = 'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/regions-avec-outre-mer.geojson';
const DEPARTMENTS_OM = 'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-avec-outre-mer.geojson';
const DEPARTMENTS = 'https://raw.githubusercontent.com/gregoiredavid/france-geojson/master/departements-version-simplifiee.geojson';
const out = (name) => new URL(`../public/${name}`, import.meta.url);

// Noms français des grandes villes étrangères (le jeu de données donne les noms locaux ou anglais).
const FR = {
  London: 'Londres', Brussels: 'Bruxelles', Bruxelles: 'Bruxelles', Geneva: 'Genève', Moscow: 'Moscou', Lisbon: 'Lisbonne', Lisboa: 'Lisbonne',
  Vienna: 'Vienne', Wien: 'Vienne', Warsaw: 'Varsovie', Warszawa: 'Varsovie', Athens: 'Athènes', Copenhagen: 'Copenhague', København: 'Copenhague',
  Edinburgh: 'Édimbourg', Seville: 'Séville', Sevilla: 'Séville', Roma: 'Rome', Rome: 'Rome', Venezia: 'Venise', Venice: 'Venise', Napoli: 'Naples', Naples: 'Naples',
  Torino: 'Turin', Milano: 'Milan', Firenze: 'Florence', München: 'Munich', Munich: 'Munich', Köln: 'Cologne', Cologne: 'Cologne', Praha: 'Prague', Prague: 'Prague',
  Algiers: 'Alger', 'Al Jaza’ir': 'Alger', Cairo: 'Le Caire', Beijing: 'Pékin', Tokyo: 'Tokyo', 'New York': 'New York', Washington: 'Washington',
  Jerusalem: 'Jérusalem', Damascus: 'Damas', Baghdad: 'Bagdad', Tehran: 'Téhéran', Kyiv: 'Kiev', Kiev: 'Kiev', Bucharest: 'Bucarest', Belgrade: 'Belgrade',
  Luxembourg: 'Luxembourg', Dublin: 'Dublin', Amsterdam: 'Amsterdam', Berlin: 'Berlin', Madrid: 'Madrid', Barcelona: 'Barcelone', 'Mexico City': 'Mexico',
  Rabat: 'Rabat', Tunis: 'Tunis', Dakar: 'Dakar', Kinshasa: 'Kinshasa', Beirut: 'Beyrouth', Ankara: 'Ankara', Istanbul: 'Istanbul', Zürich: 'Zurich', Bern: 'Berne',
};

const get = async (u) => {
  const r = await fetch(u, { headers: { 'user-agent': 'annuaire-build-script' } });
  if (!r.ok) throw new Error(`${u} → ${r.status}`);
  return r.json();
};
const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

// --- Villes : capitales et grandes villes (indice min_zoom du jeu de données) + toutes les villes de France
const pp = await get(PLACES);
const places = pp.features
  .map((f) => f.properties)
  .filter((p) => p.min_zoom <= 5.5 || p.sov_a3 === 'FRA')
  .map((p) => {
    // Annuaire centré sur la France : les villes françaises apparaissent un peu plus tôt que les autres.
    const z = p.sov_a3 === 'FRA' && p.adm0cap !== 1 ? Math.max(3.2, p.min_zoom - 1.2) : p.min_zoom;
    const row = { n: p.name, lat: round(p.latitude, 2), lon: round(p.longitude, 2), z: round(z, 1) };
    if (FR[p.name] && FR[p.name] !== p.name) row.f = FR[p.name];
    if (p.adm0cap === 1) row.c = 1;
    return { row, pop: p.pop_max };
  })
  // Ordre d'affichage = ordre de priorité quand deux étiquettes se chevauchent : zoom d'apparition, puis population.
  .sort((a, b) => a.row.z - b.row.z || b.pop - a.pop)
  .map((x) => x.row);
writeFileSync(out('map-places.json'), JSON.stringify(places));
console.log(`map-places.json : ${places.length} lieux`);

// --- Régions et départements : contours arrondis (3 décimales) et point d'étiquette (centre de gravité du plus grand polygone)
const ringArea = (r) => r.reduce((s, [x1, y1], i) => { const [x2, y2] = r[(i + 1) % r.length]; return s + (x1 * y2 - x2 * y1); }, 0) / 2;
const centroid = (r) => {
  const a = ringArea(r);
  let cx = 0, cy = 0;
  r.forEach(([x1, y1], i) => { const [x2, y2] = r[(i + 1) % r.length]; const k = x1 * y2 - x2 * y1; cx += (x1 + x2) * k; cy += (y1 + y2) * k; });
  return [cx / (6 * a), cy / (6 * a)];
};
const roundRing = (r) => r.map(([x, y]) => [round(x, 3), round(y, 3)]);
// Simplification de Douglas-Peucker (tolérance en degrés), appliquée aux contours d'outre-mer
// dont les fichiers sources sont très détaillés. Le même tracé donne le même résultat dans les deux fichiers.
const dp = (pts, tol) => {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0, idx = -1;
    const [x1, y1] = pts[a], [x2, y2] = pts[b];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
};
// Un anneau est fermé (premier point = dernier) : on le coupe d'abord en deux au point le plus éloigné du départ.
const ring = (r, tol) => {
  let m = 1, far = 0;
  for (let i = 1; i < r.length - 1; i++) {
    const d = Math.hypot(r[i][0] - r[0][0], r[i][1] - r[0][1]);
    if (d > far) { far = d; m = i; }
  }
  return [...dp(r.slice(0, m + 1), tol), ...dp(r.slice(m), tol).slice(1)];
};
const simplifyPolys = (polys, tol) =>
  polys
    .map((p) => p.map((r) => ring(r, tol)).filter((r) => r.length >= 4))
    .filter((p) => p.length);

const shape = (src, props, tol = 0) =>
  src.features.map((f) => {
    let polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    if (tol) polys = simplifyPolys(polys, tol);
    const biggest = polys.reduce((m, p) => (Math.abs(ringArea(p[0])) > Math.abs(ringArea(m[0])) ? p : m));
    const [lon, lat] = centroid(biggest[0]);
    return {
      type: 'Feature',
      properties: { ...props(f.properties), lat: round(lat, 2), lon: round(lon, 2) },
      geometry: { type: 'MultiPolygon', coordinates: polys.map((p) => p.map(roundRing)) },
    };
  });

// Collectivités d'outre-mer sans contour dans les sources : points d'étiquette seulement (au centre de l'archipel).
const COM = [
  ['Nouvelle-Calédonie', -21.25, 165.5],
  ['Polynésie française', -17.68, -149.45],
  ['Saint-Pierre-et-Miquelon', 46.83, -56.3],
  ['Wallis-et-Futuna', -13.77, -177.15],
  ['Saint-Martin', 18.08, -63.05],
  ['Saint-Barthélemy', 17.9, -62.83],
].map(([nom, lat, lon]) => ({ type: 'Feature', properties: { nom, lat, lon }, geometry: null }));

const OM_TOL = 0.004; // ≈ 400 m
const omRegions = (await get(REGIONS_OM)).features.filter((f) => ['01', '02', '03', '04', '06'].includes(f.properties.code));
const regions = [...shape(await get(REGIONS), (p) => ({ nom: p.nom })), ...shape({ features: omRegions }, (p) => ({ nom: p.nom }), OM_TOL), ...COM];
writeFileSync(out('map-regions.json'), JSON.stringify({ type: 'FeatureCollection', features: regions }));
console.log(`map-regions.json : ${regions.length} régions et collectivités`);

const omDepts = (await get(DEPARTMENTS_OM)).features.filter((f) => /^97\d$/.test(f.properties.code));
const departments = [...shape(await get(DEPARTMENTS), (p) => ({ nom: p.nom, code: p.code })), ...shape({ features: omDepts }, (p) => ({ nom: p.nom, code: p.code }), OM_TOL)];
writeFileSync(out('map-departments.json'), JSON.stringify({ type: 'FeatureCollection', features: departments }));
console.log(`map-departments.json : ${departments.length} départements`);
