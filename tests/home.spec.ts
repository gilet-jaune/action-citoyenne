import { test, expect } from '@playwright/test';
import { trackExternal, trackErrors, blockExternal, TOTAL } from './helpers';

test.beforeEach(async ({ page }) => blockExternal(page));

test('la page d’accueil charge sans erreur et sans requête externe', async ({ page }) => {
  const external = trackExternal(page);
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('action citoyenne');
  await expect(page.locator('#count')).toHaveText(new RegExp(`${TOTAL} résultats`));
  await expect(page.locator('#map .cluster').first()).toBeVisible();
  await expect(page.locator('#filter-count'), 'pas de pastille « 0 » sans filtre').toBeHidden();
  await expect(page.locator('#active')).toBeHidden();
  expect([...external], 'aucun hôte externe avant un clic').toEqual([]);
  expect(errors).toEqual([]);
});

test('la recherche tolère accents et fautes de frappe', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', 'amnisty');
  await expect(page.locator('#count')).toHaveText(/1 résultat/);
  await expect(page.locator('.card:visible h2')).toHaveText('Amnesty International France');
  await page.fill('#q', 'democratie');
  await expect(page.locator('.card:visible h2')).toContainText(['Anticor', 'Bon Pote', 'Transparency International France']);
  await page.fill('#q', 'zzzzqq');
  await expect(page.locator('#count')).toHaveText(/0 résultat/);
});

test('la recherche lit aussi les descriptions', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', 'ecologie');
  await expect(page.locator('.card:visible h2')).toContainText(['Reporterre']);
});

test('les filtres sont dans l’adresse, restaurés au chargement, effaçables', async ({ page }) => {
  await page.goto('/?theme=social&soutien=1&type=media_independant&q=info');
  await expect(page.locator('#q')).toHaveValue('info');
  await expect(page.locator('#type')).toHaveValue('media_independant');
  await expect(page.locator('input[name=theme][value=social]')).toBeChecked();
  await expect(page.locator('#cagnotte')).toBeChecked();
  await expect(page.locator('#filters-panel')).toBeVisible(); // s'ouvre seul quand un filtre du panneau est actif
  await expect(page.locator('#filter-count')).toHaveText('3');
  await expect(page.locator('#count')).toHaveText(/2 résultats/);

  await page.click('#reset');
  await expect(page.locator('#count')).toHaveText(new RegExp(`${TOTAL} résultats`));
  expect(new URL(page.url()).search).toBe('');
});

test('un filtre actif se retire d’un clic', async ({ page }) => {
  await page.goto('/');
  await page.click('#filters-toggle');
  await page.locator('input[name=cause][value=climat_environnement] + span').click();
  await expect(page.locator('.active-chip')).toHaveText('Climat & environnement ×');
  await page.locator('.active-chip').click();
  await expect(page.locator('.active-chip')).toHaveCount(0);
  await expect(page.locator('#count')).toHaveText(new RegExp(`${TOTAL} résultats`));
});

test('la fiche s’ouvre dans une boîte de dialogue, adresse partageable, Échap la ferme', async ({ page }) => {
  await page.goto('/?q=mediapart');
  await page.locator('.card:visible a.open').first().click();
  const dlg = page.locator('#actor-dialog');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('.actor-name')).toHaveText('Mediapart');
  expect(page.url()).toContain('#mediapart');
  expect(page.url()).toContain('q=mediapart'); // les filtres survivent
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect.poll(() => page.url()).not.toContain('#'); // l'événement « close » arrive juste après
});

test('une adresse avec #id ouvre directement la fiche', async ({ page }) => {
  await page.goto('/#anticor');
  await expect(page.locator('#actor-dialog .actor-name')).toHaveText('Anticor');
});

test('le menu de langue mène à la version anglaise', async ({ page }) => {
  await page.goto('/');
  await page.locator('.langmenu summary').click();
  await page.locator('.langmenu a[hreflang=en]').click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Civic Action Directory');
});

test('le thème se règle à la main et se souvient du choix', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).not.toHaveAttribute('data-theme', /.*/);
  await page.click('#theme-toggle'); // système → clair
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.click('#theme-toggle'); // → sombre
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark'); // mémorisé
  await page.click('#theme-toggle'); // → système
  await expect(html).not.toHaveAttribute('data-theme', /.*/);
});

test('la molette fait défiler la page au-dessus de la carte (pas de piège de zoom)', async ({ page }) => {
  await page.goto('/');
  await page.locator('#map').scrollIntoViewIfNeeded();
  const box = (await page.locator('#map').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect(page.locator('.map-hint')).toHaveText(/molette/);
});

test('les pins se regroupent en grappes qui se séparent au zoom', async ({ page }) => {
  await page.goto('/');
  const before = await page.locator('#map .cluster').count();
  expect(before).toBeGreaterThan(3);
  await page.locator('#map').scrollIntoViewIfNeeded();
  const box = (await page.locator('#map').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < 6; i++) {
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -120);
    await page.keyboard.up('Control');
    await page.waitForTimeout(400);
  }
  await expect.poll(() => page.locator('#map .pin, #map .gpin').count()).toBeGreaterThan(3);
});

test('la carte nomme villes et régions sans service externe, et en affiche plus en zoomant', async ({ page }) => {
  const external = trackExternal(page);
  await page.goto('/');
  await expect(page.locator('#map .maplabel.capital', { hasText: 'Paris' })).toBeAttached();
  await expect(page.locator('#map .maplabel.region span').first()).toBeVisible();
  const before = await page.locator('#map .maplabel.city').count();
  await page.locator('#map').scrollIntoViewIfNeeded();
  const box = (await page.locator('#map').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  for (let i = 0; i < 4; i++) {
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -120);
    await page.keyboard.up('Control');
    await page.waitForTimeout(150);
  }
  await expect.poll(() => page.locator('#map .maplabel.city').count()).toBeGreaterThan(before);
  expect([...external], 'aucun hôte externe').toEqual([]);
});

test('régions puis départements selon le zoom ; fichier des départements chargé seulement en s’approchant', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => /map-/.test(r.url()) && requested.push(r.url().split('/').pop()!));
  await page.goto('/');
  await expect(page.locator('#map .maplabel.region span').first()).toBeVisible();
  expect(requested).not.toContain('map-departments.json');
  await expect(page.locator('#map .maplabel.dept')).toHaveCount(0);
  await page.locator('#map').scrollIntoViewIfNeeded();
  const box = (await page.locator('#map').boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.45);
  for (let i = 0; i < 5; i++) {
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -120);
    await page.keyboard.up('Control');
    await page.waitForTimeout(500);
  }
  await expect.poll(() => page.locator('#map .maplabel.dept').count()).toBeGreaterThan(5);
  await expect(page.locator('#map .maplabel.region')).toHaveCount(0); // remplacés par les départements
  expect(requested).toContain('map-departments.json');
});
