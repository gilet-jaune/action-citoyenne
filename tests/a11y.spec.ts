import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { blockExternal } from './helpers';

// Contrôle d'accessibilité automatique (WCAG 2.1 A/AA) sur les pages types, thèmes clair et sombre.
const PAGES = ['/', '/en/', '/acteur/amnesty_france/', '/acteur/radio_nova/', '/acteur/extinction_rebellion_france/groupe/xr-lyon-rhone/', '/contribuer/', '/a-propos/'];

for (const scheme of ['light', 'dark'] as const) {
  for (const path of PAGES) {
    test(`accessibilité ${scheme} : ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await blockExternal(page);
      await page.goto(path);
      await page.waitForTimeout(600); // carte et filtres initialisés
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const summary = violations.map((v) => `${v.id} (${v.impact}) × ${v.nodes.length} — ${v.help}\n    ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n    ')}`);
      expect(summary, summary.join('\n')).toEqual([]);
    });
  }
}
