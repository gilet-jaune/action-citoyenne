import { test, expect } from '@playwright/test';
import { blockExternal } from './helpers';

// Émulation d'un vrai téléphone (Pixel 7) : écran tactile, 412 px de large.
test.beforeEach(async ({ page }) => blockExternal(page));

for (const path of ['/', '/en/', '/acteur/amnesty_france/', '/acteur/extinction_rebellion_france/groupe/xr-lyon-rhone/', '/contribuer/', '/a-propos/']) {
  test(`pas de défilement horizontal : ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('la navigation se replie en menu et la liste passe sur une colonne', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.nav-links')).toBeHidden();
  await page.locator('.navmenu summary').click();
  await expect(page.locator('.navmenu .panel a')).toHaveText(['Annuaire', 'Contribuer', 'À propos']);
  await page.keyboard.press('Escape');
  await expect(page.locator('.navmenu .panel')).toBeHidden();
  const cols = await page.locator('#list').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(cols).toBe(1);
});

test('la fiche s’ouvre en feuille pleine largeur collée en bas', async ({ page }) => {
  await page.goto('/#mediapart');
  const dlg = page.locator('#actor-dialog');
  await expect(dlg).toBeVisible();
  const box = (await dlg.boundingBox())!;
  const vp = page.viewportSize()!;
  expect(Math.round(box.x)).toBe(0);
  expect(Math.round(box.width)).toBe(vp.width);
  expect(Math.round(box.y + box.height)).toBe(vp.height);
});

test('au toucher, la carte ne capture pas le défilement de la page', async ({ page }) => {
  await page.goto('/');
  const canDrag = await page.evaluate(() => {
    // Leaflet désactive le déplacement à un doigt sur mobile : la page garde le défilement.
    const c = document.getElementById('map')!;
    return c.classList.contains('leaflet-drag-target') || c.classList.contains('leaflet-grab');
  });
  expect(canDrag).toBe(false);
});

test('à la largeur d’une tablette, l’en-tête ne se casse pas : menu replié, nom du site entier', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  await expect(page.locator('.nav-links')).toBeHidden();
  await expect(page.locator('.navmenu summary')).toBeVisible();
  const brand = page.locator('.brand span');
  expect(await brand.evaluate((el) => el.scrollWidth <= el.clientWidth), 'nom du site tronqué').toBe(true);
});
