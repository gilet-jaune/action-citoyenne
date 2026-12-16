import { expect, test } from '@playwright/test';
import { TOTAL } from './helpers';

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

test('les entrées « Suivre / Participer / Soutenir » règlent les filtres', async ({ page }) => {
  await page.goto('/');
  await page.click('.intent[data-intent=cagnotte]');
  await expect(page.locator('#cagnotte')).toBeChecked();
  const funded = await page.locator('.card:visible').count();
  expect(funded).toBeGreaterThan(10);
  expect(funded).toBeLessThan(TOTAL);
  await page.click('.intent[data-intent=agir]');
  await expect(page.locator('#agir')).toBeChecked();
  await expect(page.locator('#cagnotte'), 'une entrée repart de zéro').not.toBeChecked();
  await page.click('.intent[data-intent=suivre]');
  await expect(page).toHaveURL(/suivre=1/);
});

test('« près de chez moi » trie par distance, filtre par rayon et vit dans l’adresse', async ({ page }) => {
  await page.goto('/');
  await page.fill('#near-input', 'Lyon');
  await expect(page.locator('#near-list option').first()).toHaveAttribute('value', /Lyon/);
  await page.locator('#near-input').dispatchEvent('change');
  await expect(page).toHaveURL(/pres=45\.\d+%2C4\.\d+/);
  await expect(page.locator('.card:visible .dist').first()).toContainText('km');
  const nearest = await page.locator('.card:visible').first().locator('h2').innerText();
  expect(nearest.length).toBeGreaterThan(0);
  await page.selectOption('#radius', '25');
  await expect(page).toHaveURL(/rayon=25/);
  const n = await page.locator('.card:visible').count();
  expect(n).toBeGreaterThan(0);
  expect(n).toBeLessThan(TOTAL);
  // adresse partagée : l'état revient tel quel, avec le nom de la ville
  await page.reload();
  await expect(page.locator('#radius')).toHaveValue('25');
  await expect(page.locator('#near-input')).toHaveValue(/Lyon/);
  await expect(page.locator('.card:visible')).toHaveCount(n);
  // retirer le lieu
  await page.click('.active-chip:has-text("Lyon")');
  await expect(page.locator('.card:visible')).toHaveCount(TOTAL);
  await expect(page.locator('#radius')).toBeDisabled();
});

test('les groupes locaux viennent de l’API, pas de la page', async ({ page }) => {
  const reqs: string[] = [];
  page.on('request', (r) => reqs.push(r.url()));
  await page.goto('/');
  await expect.poll(() => reqs.some((u) => u.endsWith('/api/v1/groups.json'))).toBe(true);
  expect(await page.locator('[data-groupes]').count()).toBe(0);
  await page.locator('#map').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('#map .cluster').count()).toBeGreaterThan(3);
});

test('une légende explique les statuts, en français et en anglais', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.card .badge.a_verifier'), 'pas de marque « À vérifier » sur les cartes').toHaveCount(0);
  await page.click('.status-legend summary');
  await expect(page.locator('.status-legend dd').first()).toContainText('pas encore contrôlée');
  await expect(page.locator('.status-legend .badge')).toHaveCount(3);
  await page.goto('/en/');
  await expect(page.locator('.status-legend summary')).toContainText('To verify');
});
