import { expect, test } from '@playwright/test';
import { gotoHydrated, waitForIntendedFonts } from '../support/hydrated';

const layouts = [
  { name: 'phone', viewport: { width: 390, height: 844 } },
  { name: 'desktop', viewport: { width: 1440, height: 900 } }
] as const;

for (const { name, viewport } of layouts) {
  for (const theme of ['light', 'dark'] as const) {
    test.describe(`SUI homepage ${name} ${theme}`, () => {
      test.use({ viewport, colorScheme: theme });

      test('homepage and open release environment menu match their baselines', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await gotoHydrated(page, '/');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await waitForIntendedFonts(page);
        await expect(page).toHaveScreenshot(`docs-home-${name}-${theme}.png`, {
          fullPage: true,
          maxDiffPixelRatio: 0
        });

        await page.getByRole('combobox', { name: 'Deploy to' }).click();
        await expect(page.getByRole('option', { name: 'Production', exact: true })).toBeVisible();
        await expect(page).toHaveScreenshot(`docs-home-select-${name}-${theme}.png`, {
          maxDiffPixelRatio: 0
        });
      });
    });
  }
}
