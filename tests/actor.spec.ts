import { test, expect } from '@playwright/test';
import { trackExternal, trackErrors, blockExternal } from './helpers';

test.beforeEach(async ({ page }) => blockExternal(page));

test('la page d’un acteur : fil d’Ariane, sections, liens de contribution', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/acteur/amnesty_france/');
  await expect(page.locator('.crumbs li')).toHaveText(['Annuaire', 'Amnesty International France']);
  await expect(page.locator('h1')).toHaveText('Amnesty International France');
  for (const h of ['Suivre', 'Financer', 'Participer', 'Pour en savoir plus', 'Vérification', 'Derniers contenus']) {
    await expect(page.locator('h3', { hasText: new RegExp(`^${h}$`, 'i') })).toBeVisible();
  }
  await expect(page.locator('.contribute-row a')).toHaveCount(3);
  await expect(page.locator('.contribute-row a').first()).toHaveAttribute('href', /github\.com\/.+\/edit\/main\/src\/data\/actors\/amnesty_france\.json/);
  expect(errors).toEqual([]);
});

test('grand écran : détails à gauche, contenus sociaux dans une colonne collante', async ({ page }) => {
  await page.goto('/acteur/amnesty_france/');
  const main = (await page.locator('.actor-main').boundingBox())!;
  const aside = (await page.locator('.actor-aside').boundingBox())!;
  expect(aside.x).toBeGreaterThan(main.x + main.width - 1);
  await expect(page.locator('.actor-aside')).toHaveCSS('position', 'sticky');
});

test('aucun contenu de réseau social n’est chargé avant un clic', async ({ page }) => {
  const external = trackExternal(page);
  await page.goto('/acteur/amnesty_france/');
  await expect(page.locator('.embed')).toHaveCount(4);
  await expect(page.locator('iframe')).toHaveCount(0);
  expect([...external]).toEqual([]);
});

test('un clic charge le contenu YouTube via le domaine sans cookie, dans un cadre isolé', async ({ page }) => {
  await page.goto('/acteur/amnesty_france/');
  await page.locator('.embed[data-kind=youtube] .embed-load').click();
  const frame = page.locator('.embed-frame');
  await expect(frame).toHaveCount(1);
  await expect(frame).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/videoseries\?list=UU/);
  await expect(frame).toHaveAttribute('sandbox', /allow-scripts/);
  await expect(frame).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
});

test('la version anglaise de la fiche', async ({ page }) => {
  await page.goto('/en/actor/amnesty_france/');
  await expect(page.locator('.crumbs li').first()).toHaveText('Directory');
  await expect(page.locator('.actor h3', { hasText: /^Follow$/i })).toBeVisible();
  await expect(page.locator('.langmenu a[hreflang=fr]')).toHaveAttribute('href', /\/acteur\/amnesty_france\/$/);
});

test('page d’un groupe local : fil d’Ariane vers l’organisation et liens propres', async ({ page }) => {
  await page.goto('/acteur/extinction_rebellion_france/groupe/xr-lyon-rhone/');
  await expect(page.locator('.crumbs li')).toHaveText(['Annuaire', 'Extinction Rebellion France', 'XR Lyon Rhône']);
  await expect(page.locator('.netlist a', { hasText: 'Telegram' })).toBeVisible();
  await expect(page.locator('.donate')).toContainText('Extinction Rebellion France');
});

test('les émissions et chroniques d’un média s’affichent et se retrouvent par la recherche', async ({ page }) => {
  await page.goto('/acteur/radio_nova/');
  const list = page.locator('.emissions li');
  await expect(list.first()).toBeVisible();
  expect(await list.count()).toBeGreaterThan(8);
  await expect(page.locator('.emissions').getByRole('link', { name: 'La chronique de Guillaume Meurice' })).toHaveAttribute('href', /nova\.fr\/podcast\//);
  await page.goto('/?q=meurice');
  await expect(page.locator('.card:visible h2')).toHaveText('Radio Nova');
});

test('la fiche d’un média affiche propriété, financement et source', async ({ page }) => {
  await page.goto('/acteur/vert/');
  const block = page.locator('section', { has: page.locator('h3', { hasText: 'Propriété et financement' }) });
  await expect(block).toContainText('Dons de lecteurs');
  await expect(block.locator('a', { hasText: 'source' })).toHaveAttribute('href', /vert\.eco/);
});
