import { expect, test } from '@playwright/test';

test('l’API statique répond en JSON et en CSV, sans donnée interne', async ({ request }) => {
  const index = await (await request.get('/api/v1/index.json')).json();
  expect(index.version_api).toBe('v1');
  expect(index.nombre_acteurs).toBeGreaterThan(70);
  expect(index.licence.nom).toBe('Licence Ouverte 2.0');
  expect(index.attribution).toContain('Licence Ouverte 2.0');
  expect(index.contenus_de_tiers.length).toBeGreaterThan(0);

  const res = await request.get('/api/v1/actors.json');
  expect(res.headers()['content-type']).toContain('application/json');
  const { acteurs } = await res.json();
  expect(acteurs.length).toBe(index.nombre_acteurs);
  expect(JSON.stringify(acteurs)).not.toContain('verifie_par');

  const one = await (await request.get('/api/v1/actors/emmaus_france.json')).json();
  expect(one.groupes_locaux.length).toBe(one.groupes_locaux_nombre);

  const groups = await (await request.get('/api/v1/groups.json')).json();
  expect(groups.groupes.some((g: { acteur: string }) => g.acteur === 'emmaus_france')).toBe(true);

  const csv = await (await request.get('/api/v1/actors.csv')).text();
  expect(csv.split('\n')[0]).toContain('id,nom,type');
  expect((await request.get('/api/v1/actors/inconnu.json')).status()).toBe(404);
});
