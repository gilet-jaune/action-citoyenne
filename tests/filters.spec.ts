import { expect, test } from '@playwright/test';

test('chaque choix affiche son nombre de résultats ; un choix sans résultat est grisé', async ({ page }) => {
  await page.goto('/');
  await page.click('#filters-toggle');
  const climat = page.locator('input[name=cause][value=climat_environnement]');
  await expect(climat.locator('xpath=ancestor::label').locator('.n')).toContainText(/\d+/);
  // Un filtre incompatible laisse des choix à zéro, désactivés.
  await page.selectOption('#type', 'journaliste_independant');
  await expect.poll(() => page.locator('input[name=cause]:disabled').count()).toBeGreaterThan(0);
  const disabledChip = page.locator('input[name=cause]:disabled').first().locator('xpath=ancestor::label');
  await expect(disabledChip).toHaveClass(/is-empty/);
});

test('Effacer vide une seule liste de choix', async ({ page }) => {
  await page.goto('/?cause=climat_environnement,logement&type=ong');
  const clear = page.locator('.clear-group[data-group=cause]');
  await expect(clear).toBeVisible();
  await expect(page.locator('.clear-group[data-group=theme]')).toBeHidden();
  await clear.click();
  expect(new URL(page.url()).search).toBe('?type=ong');
  await expect(clear).toBeHidden();
});

test('« Tout effacer », puces et recherche : tout se retire, l’adresse revient propre', async ({ page }) => {
  await page.goto('/?q=climat&type=ong&soutien=1');
  await expect(page.locator('.active-chip')).toHaveCount(3); // recherche + type + soutien
  await page.locator('.active-chip', { hasText: 'Recherche' }).click();
  await expect(page.locator('#q')).toHaveValue('');
  await expect(page.locator('.active-chip')).toHaveCount(2);
  await page.locator('.clear-all').click();
  await expect(page.locator('.active-chip')).toHaveCount(0);
  await expect(page.locator('#reset')).toBeHidden();
  expect(new URL(page.url()).search).toBe('');
});

test('sans résultat : message et bouton pour tout effacer', async ({ page }) => {
  await page.goto('/');
  await page.fill('#q', 'zzzzzzzzzz');
  await expect(page.locator('#empty')).toBeVisible();
  await page.click('#empty-reset');
  await expect(page.locator('#empty')).toBeHidden();
  await expect(page.locator('#q')).toHaveValue('');
});

test('les acteurs sans lieu précis sont listés sous la carte et suivent les filtres', async ({ page }) => {
  await page.goto('/');
  const box = page.locator('#offmap');
  await expect(box).toBeVisible();
  await expect(page.locator('#offmap-title')).toContainText(/\(\d+\)/);
  await box.locator('summary').click();
  const before = await box.locator('.offmap-list a').count();
  expect(before).toBeGreaterThan(10);
  await page.click('#filters-toggle');
  await page.selectOption('#type', 'association');
  await expect.poll(() => box.locator('.offmap-list a').count()).toBeLessThan(before);
  // Le lien ouvre la fiche dans la boîte de dialogue.
  await box.locator('.offmap-list a').first().click();
  await expect(page.locator('#actor-dialog')).toBeVisible();
});
