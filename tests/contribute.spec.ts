import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import { buildSchema } from '../scripts/lib/schema.mjs';
import { blockExternal } from './helpers';

const legende = JSON.parse(readFileSync(new URL('../src/data/legende.json', import.meta.url), 'utf8'));
const validate = new Ajv({ allErrors: true, strict: false }).compile(buildSchema(legende));

test.beforeEach(async ({ page }) => blockExternal(page));

test('le formulaire produit une fiche conforme au schéma et un lien GitHub pré-rempli', async ({ page }) => {
  await page.goto('/contribuer/');
  await expect(page.locator('#f-open')).toHaveAttribute('aria-disabled', 'true'); // incomplet

  await page.fill('#f-nom', 'Collectif Test Citoyen');
  await page.selectOption('#f-type', 'collectif_citoyen');
  await page.fill('#f-site', 'https://example.org');
  await page.fill('#f-funding', 'https://www.helloasso.com/associations/test');
  await page.fill('#f-net-instagram', 'https://www.instagram.com/test');
  await page.fill('#f-langues', 'fr, en');
  await page.selectOption('#f-portee', 'local');
  await page.locator('input[name=f-theme][value=social] + span').click();
  await page.locator('input[name=f-cause][value=solidarite_precarite] + span').click();

  await expect(page.locator('#f-status')).toContainText('Prête');
  await expect(page.locator('#f-open')).not.toHaveAttribute('aria-disabled', 'true');

  const json = JSON.parse((await page.locator('#f-json').textContent())!);
  const { $schema, ...actor } = json;
  expect($schema).toBe('../../../schema/actor.schema.json');
  expect(validate(actor), JSON.stringify(validate.errors)).toBe(true);
  expect(actor.id).toBe('collectif_test_citoyen');
  expect(actor.cagnotte).toMatchObject({ plateforme: 'helloasso', statut: 'a_verifier' });
  expect(actor.verification.statut).toBe('a_verifier');

  const href = new URL((await page.locator('#f-open').getAttribute('href'))!);
  expect(href.origin + href.pathname).toMatch(/^https:\/\/github\.com\/.+\/new\/main\/src\/data\/actors$/);
  expect(href.searchParams.get('filename')).toBe('collectif_test_citoyen.json');
  expect(JSON.parse(href.searchParams.get('value')!)).toEqual(json);
});

test('le formulaire refuse un acteur existant et les liens non https', async ({ page }) => {
  await page.goto('/contribuer/');
  await page.fill('#f-nom', 'Mediapart');
  await page.selectOption('#f-type', 'media_independant');
  await page.fill('#f-site', 'https://www.mediapart.fr');
  await expect(page.locator('#f-status')).toContainText('existe déjà');
  await expect(page.locator('#f-open')).toHaveAttribute('aria-disabled', 'true');

  await page.fill('#f-nom', 'Nouveau Collectif');
  await page.fill('#f-net-facebook', 'http://facebook.com/x');
  await expect(page.locator('#f-status')).toContainText('https://');
  await expect(page.locator('#f-net-facebook')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#f-open')).toHaveAttribute('aria-disabled', 'true');
});
