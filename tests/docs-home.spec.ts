import { expect, test } from '@playwright/test';
import { gotoHydrated, waitForIntendedFonts } from './support/hydrated';

const layouts = [
  { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, theme: 'dark' },
  { name: 'desktop', viewport: { width: 1440, height: 900 }, hasTouch: false, theme: 'light' }
] as const;

for (const { name, viewport, hasTouch, theme } of layouts) {
  test.describe(`SUI homepage on ${name}`, () => {
    test.use({ viewport, hasTouch, colorScheme: theme });

    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    test('fits the release example and keeps settings while viewing its source', async ({
      page
    }) => {
      await gotoHydrated(page, '/');
      await waitForIntendedFonts(page);
      await expect(page.getByRole('heading', { name: 'Build with SUI.' })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);

      const save = page.getByRole('button', { name: 'Save settings', exact: true });
      await expect(save).toBeInViewport({ ratio: 1 });
      const environment = page.getByRole('combobox', { name: 'Deploy to' });
      if (hasTouch) {
        await environment.tap();
        await page.getByRole('option', { name: 'Production', exact: true }).tap();
      } else {
        await environment.click();
        await page.getByRole('option', { name: 'Production', exact: true }).click();
      }

      const notify = page.getByRole('switch', { name: 'Notify the team' });
      await expect(notify).toBeChecked();
      await page.getByText('Notify the team', { exact: true }).click();
      await expect(notify).not.toBeChecked();
      await save.click();
      await expect(page.getByRole('alert')).toHaveText('Settings saved to Production');
      await expect(page.getByText('Saved to Production', { exact: true })).toBeVisible();

      const tabs = page.getByRole('tablist', { name: 'Release settings example' });
      await tabs.getByRole('tab', { name: 'Svelte source' }).click();
      const source = page.getByRole('tabpanel', { name: 'Svelte source' });
      await expect(source.locator('code')).toContainText(
        'import { Button, Select, Toggle, Toast }'
      );
      await source.focus();
      await page.keyboard.press('PageDown');
      await expect.poll(() => source.evaluate((panel) => panel.scrollTop)).toBeGreaterThan(0);
      await tabs.getByRole('tab', { name: 'Live example' }).click();
      await expect(notify).not.toBeChecked();
      await expect(environment).toContainText('Production');
      await expect(page.getByText('Saved to Production', { exact: true })).toBeVisible();
      await expect(page.getByRole('alert')).toHaveCount(0);
      await save.click();
      await expect(page.getByRole('alert')).toHaveText('Settings saved to Production');
    });

    test('browses, filters, and opens component documentation', async ({ page, browserName }) => {
      await gotoHydrated(page, '/');
      await page.getByRole('link', { name: 'Browse components', exact: true }).click();
      await expect(page).toHaveURL(/#components$/);
      const catalogue = page.getByRole('region', { name: 'Find a component.' });
      const entries = catalogue.getByRole('listitem');
      await expect(entries).toHaveCount(9);
      await catalogue.getByRole('button', { name: 'Show more components' }).press('Enter');
      await expect(entries).toHaveCount(18);
      await expect(entries.nth(9).getByRole('link')).toBeFocused();
      // macOS WebKit uses Option+Tab to include links in keyboard navigation.
      await page.keyboard.press(
        browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
      );
      await expect(entries.nth(10).getByRole('link')).toBeFocused();

      const search = catalogue.getByRole('textbox', { name: 'Search the component catalogue' });
      await search.fill('W'.repeat(512));
      await expect(catalogue.getByRole('status')).toContainText('No components match');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      await search.fill('  COMBOBOX ');
      await expect(entries).toHaveCount(1);
      await catalogue.getByRole('link', { name: 'Combobox Form Controls' }).click();
      await expect(page).toHaveTitle('Combobox — SUI');

      const brandContainer = hasTouch ? 'app-topbar' : 'app-sidebar';
      await page
        .getByTestId(brandContainer)
        .getByRole('link', { name: 'SUI', exact: true })
        .click();
      await expect(page).toHaveTitle('SUI');
      await page.getByRole('link', { name: 'Get started', exact: true }).last().click();
      await expect(page).toHaveURL(/#getting-started$/);
      const gettingStarted = page.getByRole('region', { name: 'Start with a button.' });
      await expect(
        gettingStarted.getByRole('tabpanel', { name: 'Svelte', exact: true })
      ).toBeVisible();
      await gettingStarted.getByRole('tab', { name: 'Web Components', exact: true }).click();
      await expect(
        gettingStarted.getByRole('tabpanel', { name: 'Web Components' }).locator('code')
      ).toContainText('<sui-button');
    });

    test('clears copy feedback when the quickstart example changes', async ({ page }) => {
      // Browser automation does not get access to the system clipboard on every engine.
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: () => Promise.resolve() }
        });
      });
      await gotoHydrated(page, '/');
      const quickstart = page.getByRole('region', { name: 'Start with a button.' });
      await quickstart.getByRole('button', { name: 'Copy to clipboard' }).click();
      await expect(quickstart.getByRole('button', { name: 'Copied!' })).toBeVisible();
      await quickstart.getByRole('tab', { name: 'Web Components' }).click();
      await expect(quickstart.getByRole('button', { name: 'Copied!' })).toHaveCount(0);
      await expect(quickstart.getByRole('button', { name: 'Copy to clipboard' })).toBeVisible();
    });
    test('restores catalogue search and expansion with browser Back', async ({ page }) => {
      await gotoHydrated(page, '/#components');
      const catalogue = page.getByRole('region', { name: 'Find a component.' });
      const search = catalogue.getByRole('textbox', { name: 'Search the component catalogue' });
      const entries = catalogue.getByRole('listitem');
      await search.fill('Form Controls');
      await catalogue.getByRole('button', { name: 'Show more components' }).click();
      await expect(entries).toHaveCount(18);
      await entries.first().getByRole('link').click();
      await expect(page).toHaveTitle('Select — SUI');
      await page.goBack();
      await expect(search).toHaveValue('Form Controls');
      await expect(entries).toHaveCount(18);
    });

    test('keeps enlarged catalogue text inside the viewport', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 844 });
      await gotoHydrated(page, '/#components');
      await waitForIntendedFonts(page);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%';
      });
      const title = page.getByRole('heading', { name: 'Find a component.' });
      expect(
        await title.evaluate((element) => element.getBoundingClientRect().right)
      ).toBeLessThanOrEqual(320);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });

    test('announces a denied clipboard write', async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) }
        });
      });
      await gotoHydrated(page, '/#getting-started');
      const quickstart = page.getByRole('region', { name: 'Start with a button.' });
      await quickstart.getByRole('button', { name: 'Copy to clipboard' }).click();
      await expect(
        quickstart.getByRole('status').filter({ hasText: 'Could not copy to the clipboard' })
      ).toBeVisible();
    });

    test('associates all showcase and quickstart tabs with their panels', async ({ page }) => {
      await gotoHydrated(page, '/');
      for (const name of ['Release settings example', 'Getting started examples']) {
        const tabs = page.getByRole('tablist', { name }).getByRole('tab');
        for (const tab of await tabs.all()) {
          const panelId = await tab.getAttribute('aria-controls');
          const tabId = await tab.getAttribute('id');
          expect(panelId).toBeTruthy();
          expect(tabId).toBeTruthy();
          const panel = page.locator(`#${panelId}`);
          await expect(panel).toHaveAttribute('aria-labelledby', String(tabId));
          await tab.click();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          await expect(panel).toBeVisible();
        }
      }
    });

    test('retains the chosen theme across routes when storage is blocked', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
          get: () => {
            throw new DOMException('Blocked', 'SecurityError');
          }
        });
      });
      await gotoHydrated(page, '/');
      await page.getByRole('button', { name: 'Dark theme' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await page.getByRole('link', { name: 'Select Form Controls' }).click();
      await expect(page).toHaveTitle('Select — SUI');
      const nav = page.getByTestId(hasTouch ? 'app-topbar' : 'app-sidebar');
      if (hasTouch) {
        await nav.getByRole('button', { name: 'Navigation menu' }).click();
      }
      await expect(
        page.getByTestId('app-sidebar').getByRole('button', { name: 'Dark theme' })
      ).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });
  });
}
