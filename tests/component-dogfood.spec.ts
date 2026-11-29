import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { fixtureBaseURL } from './support/fixture-server';

const long = 'InternationalFinanceOperationsReconciliationReference0123456789';

test.beforeEach(async ({ page }) => {
  await page.goto(`${fixtureBaseURL}/component-dogfood/`);
  await page.locator('[data-fixture-ready]').waitFor();
});

test('Select fits long choices without clipping at narrow inline and portal anchors', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  for (const name of [
    'Inline permissions',
    'Portal permissions',
    'Inline edge permissions',
    'Themed permissions'
  ]) {
    const trigger = page.getByRole('combobox', { name, exact: true });
    await trigger.click();
    const panel = page.getByRole('listbox');
    await expect(panel.getByRole('option', { name: long, exact: true })).toBeVisible();
    await expect
      .poll(async () =>
        panel.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return rect.left >= 0 && rect.right <= innerWidth && node.scrollWidth <= node.clientWidth;
        })
      )
      .toBe(true);
    const panelWidth = (await panel.boundingBox())?.width ?? 0;
    const triggerWidth = (await trigger.boundingBox())?.width ?? 0;
    expect(panelWidth).toBeGreaterThan(triggerWidth);
    if (name === 'Themed permissions') {
      expect(panelWidth).toBeCloseTo(190, 0);
    }
    await page.keyboard.press('Escape');
  }
  const inline = page.getByRole('combobox', { name: 'Inline permissions' });
  await inline.press('Enter');
  await page.getByRole('option', { name: /Full access/ }).click();
  await expect(inline).toContainText('Full access');
});

test('native reset aligns the bindings and FormData, including immediate reads and cancellation', async ({
  page
}) => {
  const select = page.getByRole('combobox', { name: 'Country', exact: true });
  await select.click();
  await page.getByRole('option', { name: 'UK', exact: true }).click();

  const destinations = page.getByRole('combobox', { name: 'Destinations', exact: true });
  await destinations.press('Enter');
  await page.getByRole('option', { name: 'UK', exact: true }).click();
  await page.getByRole('option', { name: 'UK', exact: true }).click();
  await page.keyboard.press('Escape');

  await page.getByRole('slider', { name: 'Rating' }).press('ArrowRight');
  await page.getByText('Notifications', { exact: true }).click();
  const state = page.getByTestId('form-state');
  await expect(state).toContainText(
    'Country: uk · Destinations: us, uk · Rating: 3 · Notifications: true'
  );

  await page.getByRole('checkbox', { name: 'Cancel reset' }).check();
  await page.getByRole('button', { name: 'Reset preferences' }).click();
  await expect(state).toContainText(
    'Country: uk · Destinations: us, uk · Rating: 3 · Notifications: true'
  );
  await page.getByRole('checkbox', { name: 'Cancel reset' }).uncheck();

  const defaults = JSON.stringify([
    ['country', 'us'],
    ['destinations', 'uk'],
    ['destinations', 'us'],
    ['rating', '2']
  ]);
  await page.getByRole('button', { name: 'Reset and read immediately' }).click();
  await expect(page.getByTestId('reset-snapshot')).toHaveText(defaults);
  await expect(state).toContainText(
    'Country: us · Destinations: uk, us · Rating: 2 · Notifications: false'
  );
  await page.getByRole('button', { name: 'Submit preferences' }).click();
  await expect(page.getByTestId('form-data')).toHaveText(defaults);
});

test('a canceled second reset does not erase the accepted reset', async ({ page }) => {
  await page.getByRole('slider', { name: 'Rating' }).press('ArrowRight');
  await page.getByText('Notifications', { exact: true }).click();
  await expect(page.getByTestId('form-state')).toContainText('Rating: 3 · Notifications: true');
  await page.getByRole('button', { name: 'Reset then cancel a second reset' }).click();
  await expect(page.getByTestId('form-state')).toContainText('Rating: 2 · Notifications: false');
});

test('required styled Select blocks a native submit and focuses its visible trigger', async ({
  page
}) => {
  const form = page.getByRole('form', { name: 'Required selection' });
  const trigger = form.getByRole('combobox', { name: 'Required country' });
  const submit = form.getByRole('button', { name: 'Submit required field' });
  await expect(trigger).toHaveAttribute('aria-required', 'true');
  expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
  await expect(trigger).not.toBeFocused();
  await submit.click();
  await expect(page.getByTestId('required-submits')).toHaveText('0');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-invalid', 'true');
  await trigger.click();
  await page.getByRole('option', { name: 'UK', exact: true }).click();
  await submit.click();
  await expect(page.getByTestId('required-submits')).toHaveText('1');
  await expect(trigger).not.toHaveAttribute('aria-invalid', 'true');
});

test('ChipInput retains its remove action and accessible value in a 220 px field', async ({
  page
}) => {
  const draft = page.getByRole('textbox', { name: 'Tags' });
  await draft.fill(long);
  await draft.press('Enter');
  const chip = page.getByTestId('tags-item-1');
  const dismiss = page.getByRole('button', { name: `Remove ${long}`, exact: true });
  const bounds = await page.getByTestId('tags').boundingBox();
  const dismissBounds = await dismiss.boundingBox();
  expect(bounds).not.toBeNull();
  expect(dismissBounds).not.toBeNull();
  expect((dismissBounds?.x ?? 0) + (dismissBounds?.width ?? 0)).toBeLessThanOrEqual(
    (bounds?.x ?? 0) + (bounds?.width ?? 0)
  );
  await expect(chip).toHaveAttribute('title', `Edit "${long}"`);
  await dismiss.press('Enter');
  await expect(chip).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Remove Benefits' })).toBeVisible();
});

test('horizontal KeyValue wraps within the same desktop and mobile sidebar width', async ({
  page
}) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const slot = page.getByTestId('key-value-slot');
    expect(await slot.evaluate((node) => [node.clientWidth, node.scrollWidth])).toEqual([220, 220]);
    await expect(slot.getByText('Ready', { exact: true })).toBeVisible();
  }
});

test('attachment labels preserve distinguishing suffixes and expose the full filename on focus', async ({
  page
}) => {
  const january = page.getByRole('button', { name: `Open ${long}-Jan.pdf` });
  const february = page.getByRole('button', { name: `Open ${long}-Feb.pdf` });
  const shortWidePdf = page.getByRole('button', { name: 'Open WWWWWWWW.pdf' });
  const shortWideCsv = page.getByRole('button', { name: 'Open WWWWWWWW.csv' });
  for (const tile of [january, february, shortWidePdf, shortWideCsv]) {
    const visibleSuffix = await tile.locator('bdi').evaluate((name) => {
      const text = name.firstChild;
      const clip = name.parentElement?.getBoundingClientRect() ?? null;
      if (text === null || clip === null) {
        return false;
      }
      const tail = document.createRange();
      tail.setStart(text, (text.textContent ?? '').length - 4);
      tail.setEndAfter(text);
      const bounds = tail.getBoundingClientRect();
      return bounds.left > clip.left && bounds.right <= clip.right + 1;
    });
    expect(visibleSuffix).toBe(true);
  }
  await january.focus();
  await expect(page.getByRole('tooltip')).toHaveText(`${long}-Jan.pdf`);
  await january.press('Enter');
  await expect(page.getByTestId('attachment-action')).toHaveText('jan');
  await page.getByRole('button', { name: `Remove ${long}-Feb.pdf` }).click();
  await expect(page.getByTestId('attachment-action')).toHaveText('remove:feb');
});

test('the installed Web Component sizes the dropdown for long options', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.addScriptTag({ path: resolve('dist-wc/index.js'), type: 'module' });
  await page.evaluate(async (label) => {
    await customElements.whenDefined('sui-select');
    const root = document.createElement('div');
    root.style.display = 'inline-flex';
    const select = Object.assign(document.createElement('sui-select'), {
      selectAriaLabel: 'Web Component permissions',
      items: [
        { id: 'us', label: 'US' },
        { id: 'long', label }
      ],
      value: ['us']
    });
    root.append(select);
    document.body.prepend(root);
  }, long);
  const select = page.getByRole('combobox', { name: 'Web Component permissions' });
  await select.click();
  const list = page.getByRole('listbox', { name: 'Web Component permissions' });
  await expect(list.getByRole('option', { name: long })).toBeVisible();
  await expect.poll(() => list.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  await list.getByRole('option', { name: long }).click();
  await expect(select).toContainText(long);
});
