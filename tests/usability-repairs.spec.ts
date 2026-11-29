import { expect, test } from '@playwright/test';
import { fixtureBaseURL } from './support/fixture-server';
import { gotoHydrated } from './support/hydrated';
import { gotoWcTestHost } from './support/wc-test-host';

const fixture = `${fixtureBaseURL}/usability-repairs/`;

test.describe('consumer usability repairs', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(fixture);
    await page.locator('[data-fixture-ready=true]').waitFor();
  });

  test('a draft edit clears the old country and explicit selection mode submits IDs', async ({
    page
  }) => {
    const legacy = page.getByRole('combobox', { name: 'Legacy destination' });
    await legacy.fill('Ger');
    await page.getByRole('option', { name: 'Germany' }).click();
    await expect(page.getByTestId('committed-id')).toHaveText('de');
    await legacy.fill('Canada');
    await legacy.press('Tab');
    await page.getByRole('button', { name: 'Submit legacy' }).click();
    await expect(page.getByTestId('committed-id')).toBeEmpty();
    await expect(page.getByTestId('legacy-entries')).toHaveText('[["country","Canada"]]');

    const selection = page.getByRole('combobox', { name: 'Selected destination' });
    await selection.fill('Canada');
    await selection.press('Tab');
    await page.getByRole('button', { name: 'Submit selected' }).click();
    await expect(page.getByTestId('shipment-entries')).toBeEmpty();
    await selection.fill('Ger');
    await page.getByRole('option', { name: 'Germany' }).click();
    await page.getByRole('button', { name: 'Submit selected' }).click();
    await expect(page.getByTestId('shipment-entries')).toHaveText('[["country","de"]]');
  });

  test('selection-only Combobox resets submitted IDs immediately and respects cancellation', async ({
    page
  }) => {
    const selection = page.getByRole('combobox', { name: 'Selected destination' });
    await selection.fill('Ger');
    await page.getByRole('option', { name: 'Germany' }).click();
    await expect(page.getByTestId('selection-committed')).toHaveText('de');
    await page.getByRole('button', { name: 'Cancel selected reset' }).click();
    await expect(page.getByTestId('selection-reset')).toHaveText('[["country","de"]]');
    await page.getByRole('button', { name: 'Reset selected', exact: true }).click();
    await expect(page.getByTestId('selection-reset')).toHaveText('[]');
    await expect(page.getByTestId('selection-committed')).toBeEmpty();
    await expect(selection).toHaveValue('');
    await page.getByRole('button', { name: 'Submit selected' }).click();
    await expect(page.getByTestId('shipment-entries')).toBeEmpty();
    await selection.press('Escape');

    await page.getByRole('button', { name: 'Toggle destination disabled' }).click();
    await expect(selection).toBeDisabled();
    await page.getByRole('button', { name: 'Toggle selection requirement' }).click();
    await page.getByRole('button', { name: 'Toggle destination disabled' }).click();
    await page.getByRole('button', { name: 'Submit selected' }).click();
    await expect(page.getByTestId('shipment-entries')).toHaveText('[["country",""]]');
  });

  test('styled fields inherit disabled fieldsets and close an open selector when locked', async ({
    page
  }) => {
    const country = page.getByRole('combobox', { name: 'Locked country' });
    const rating = page.getByRole('slider', { name: 'Locked rating' });
    await expect(country).toBeDisabled();
    await expect(rating).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Legend action' })).toBeEnabled();
    await page.getByRole('button', { name: 'Unlock preferences' }).click();
    await expect(country).toBeEnabled();
    await country.click();
    await expect(page.getByRole('listbox', { name: 'Locked country' })).toBeVisible();
    await page.getByRole('button', { name: 'Lock preferences' }).click();
    await expect(country).toBeDisabled();
    await expect(page.getByRole('listbox', { name: 'Locked country' })).toHaveCount(0);
    await expect(country).toContainText('Germany');
    await expect(rating).toHaveAttribute('aria-valuenow', '2');
  });

  test('reset to zero omits the rating immediately and preserves a same-name sibling', async ({
    page
  }) => {
    const rating = page.getByRole('slider', { name: 'Optional rating' });
    await rating.press('ArrowRight');
    await rating.press('ArrowRight');
    await expect(rating).toHaveAttribute('aria-valuenow', '2');
    await page.getByRole('button', { name: 'Reset and read entries' }).click();
    await expect(page.getByTestId('immediate-rating')).toHaveText(
      '[["rating","sibling"],["rating","2"],["rating","tail"]]'
    );
    await expect(rating).toHaveAttribute('aria-valuenow', '0');
  });

  test('reset restores a nonzero default immediately and a canceled reset preserves the edit', async ({
    page
  }) => {
    const rating = page.getByRole('slider', { name: 'Default rating' });
    await rating.press('ArrowRight');
    await expect(rating).toHaveAttribute('aria-valuenow', '3');
    await page.getByRole('button', { name: 'Cancel rating reset' }).click();
    await expect(page.getByTestId('immediate-rating')).toHaveText(
      '[["rating","sibling"],["rating","3"],["rating","tail"]]'
    );
    await expect(rating).toHaveAttribute('aria-valuenow', '3');
    await page.getByRole('button', { name: 'Reset and read entries' }).click();
    await expect(page.getByTestId('immediate-rating')).toHaveText(
      '[["rating","sibling"],["rating","2"],["rating","tail"]]'
    );
    await expect(rating).toHaveAttribute('aria-valuenow', '2');
  });

  test('native dialog owns the portalled menu and tooltip', async ({ page }) => {
    await page.getByRole('button', { name: 'Open shipment dialog' }).click();
    const dialog = page.getByRole('dialog', { name: 'Shipment actions' });
    const trigger = dialog.getByRole('button', { name: 'Manage shipment' });
    await trigger.click();
    await dialog.getByRole('menuitem', { name: 'Dispatch parcel' }).click();
    await expect(dialog.getByTestId('shipment-action')).toHaveText('Dispatch parcel');
    await trigger.press('Enter');
    await expect(dialog.getByRole('menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeVisible();
    await expect(trigger).toBeFocused();
    await dialog.getByRole('button', { name: 'Reschedule' }).hover();
    await expect(dialog.getByRole('tooltip')).toHaveText('Moves the delivery date');
  });

  test('the final earlier reveal hands focus to the newly revealed content', async ({ page }) => {
    const reveal = page.getByRole('button', { name: /Show 1 earlier/ });
    await reveal.press('Enter');
    await reveal.press('Enter');
    await expect(reveal).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Message 1' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Message 2' })).toBeFocused();
  });

  test('a shadow-root reveal passes focus over a disabled first row', async ({ page }) => {
    const history = page.getByRole('region', { name: 'Shadow message history' });
    await history.getByRole('button', { name: 'Reveal from shadow' }).press('Enter');
    await expect(history.getByRole('button', { name: 'Unavailable message' })).toBeDisabled();
    await expect(
      history.getByRole('button', { name: 'Available message', exact: true })
    ).toBeFocused();
  });

  test('a scaled and translated dialog keeps its menu and both tooltips by their triggers', async ({
    page
  }) => {
    await page.getByRole('button', { name: 'Open shipment dialog' }).click();
    const dialog = page.getByRole('dialog', { name: 'Shipment actions' });
    await dialog.evaluate((node) => (node.style.transform = 'translate(40px, 20px) scale(.8)'));
    const menuTrigger = dialog.getByRole('button', { name: 'Manage shipment' });
    await menuTrigger.click();
    const menu = dialog.getByRole('menu');
    const anchor = await menuTrigger.boundingBox();
    const panel = await menu.boundingBox();
    expect(Math.abs((panel?.x ?? 0) - (anchor?.x ?? 0))).toBeLessThan(2);
    const gap = (panel?.y ?? 0) - ((anchor?.y ?? 0) + (anchor?.height ?? 0));
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(16);
    await page.keyboard.press('Escape');
    for (const [label, text] of [
      ['Reschedule', 'Moves the delivery date'],
      ['Invoice', 'Opens the shipment invoice']
    ]) {
      const trigger = dialog.getByRole('button', { name: label, exact: true });
      await trigger.focus();
      const bubble = dialog.getByRole('tooltip').filter({ hasText: text });
      await expect(bubble).toBeVisible();
      const triggerBox = await trigger.boundingBox();
      const tipBox = await bubble.boundingBox();
      expect(
        Math.abs(
          (tipBox?.x ?? 0) +
            (tipBox?.width ?? 0) / 2 -
            ((triggerBox?.x ?? 0) + (triggerBox?.width ?? 0) / 2)
        )
      ).toBeLessThan(12);
    }
  });

  test('required selection reports its error and clears after correction', async ({ page }) => {
    const trigger = page.getByRole('combobox', { name: 'Required permission' });
    await page.getByRole('button', { name: 'Save permissions' }).click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAccessibleDescription('Choose an option to continue.');
    await expect(page.getByTestId('successful-saves')).toHaveText('0');
    await trigger.click();
    await page.getByRole('option', { name: 'Germany' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.getByRole('button', { name: 'Save permissions' }).click();
    await expect(page.getByTestId('successful-saves')).toHaveText('1');
  });

  test('typeahead cycles repeated prefixes and skips disabled options', async ({ page }) => {
    const trigger = page.getByRole('combobox', { name: 'Keyboard country' });
    await trigger.press('Enter');
    await trigger.press('j');
    const active = await trigger.getAttribute('aria-activedescendant');
    await expect(page.getByRole('option', { name: 'Jamaica' })).toHaveAttribute('id', active ?? '');
    await trigger.press('j');
    await trigger.press('Enter');
    await expect(page.getByTestId('keyboard-value')).toHaveText('jo');
  });

  test('default Phone fits a 320px consumer viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    const frame = page.locator('.phone-frame');
    await frame.scrollIntoViewIfNeeded();
    const bounds = await frame.boundingBox();
    expect(bounds).not.toBeNull();
    expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(320);
  });
});

const narrowExamples = [
  [
    'animated-number',
    '[role=region]:is([aria-label="Currency amount"], [aria-label="Fraction and large number values"])'
  ],
  ['breadcrumb', 'nav[aria-label="Basic page trail"], nav[aria-label="Deep page trail"]'],
  ['card', '[data-pw="integration-row-card"] .disconnect-btn'],
  ['chip-input', 'h3.blocklist-heading'],
  ['thinking-indicator', '[data-pw="thinking-indicator-trace-demo"] .trace-row']
] as const;

for (const [slug, selector] of narrowExamples) {
  test(`${slug} keeps its affected example reachable at 320px and doubled text size`, async ({
    page
  }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await gotoHydrated(page, `/components/${slug}`);
    await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
    const target = page.locator(selector);
    if (slug === 'thinking-indicator') {
      await expect(target.first()).toHaveCSS('opacity', '1');
    }
    await expect(target.first()).toBeVisible();
    const geometry = await target.evaluateAll((elements) => ({
      width: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      edge: Math.max(
        ...elements.map((element) => {
          const range = element.ownerDocument.createRange();
          range.selectNodeContents(element);
          return Math.max(
            element.getBoundingClientRect().right,
            element.matches('.demo-row.big') ? 0 : range.getBoundingClientRect().right
          );
        })
      )
    }));
    expect(geometry.document).toBeLessThanOrEqual(geometry.width + 1);
    expect(geometry.edge).toBeLessThanOrEqual(geometry.width + 1);
    if (slug === 'animated-number') {
      for (const region of await target.all()) {
        await expect(region).toHaveAttribute('tabindex', '0');
        await region.press('ArrowRight');
        await expect
          .poll(() => region.evaluate((element) => element.scrollLeft))
          .toBeGreaterThan(0);
      }
    }
  });
}

test('compiled controls share committed selection and required feedback', async ({ page }) => {
  await page.goto(fixture);
  await page.addScriptTag({ path: 'dist-wc/index.js', type: 'module' });
  await page.evaluate(async () => {
    await customElements.whenDefined('sui-select');
    await customElements.whenDefined('sui-combobox');
    const form = document.createElement('form');
    const combo = document.createElement('sui-combobox');
    Object.assign(combo, {
      name: 'country',
      requireSelection: true,
      items: [{ id: 'de', label: 'Germany' }]
    });
    combo.setAttribute('aria-label', 'Compiled destination');
    const select = document.createElement('sui-select');
    Object.assign(select, {
      name: 'permission',
      required: true,
      items: [{ id: 'read', label: 'Read' }]
    });
    select.setAttribute('aria-label', 'Compiled permission');
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.textContent = 'Submit compiled';
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.dataset.entries = JSON.stringify([...new FormData(form)]);
    });
    form.id = 'compiled-form';
    form.append(combo, select, submit);
    document.body.append(form);
  });
  const destination = page.getByRole('combobox', { name: 'Compiled destination' });
  await destination.fill('Ger');
  await page.getByRole('option', { name: 'Germany', exact: true }).click();
  await destination.fill('Canada');
  await destination.press('Tab');
  await page.getByRole('button', { name: 'Submit compiled' }).click();
  await expect(page.locator('#compiled-form')).not.toHaveAttribute('data-entries', /.+/);
  await destination.fill('Ger');
  await page.getByRole('option', { name: 'Germany', exact: true }).click();
  await page.getByRole('button', { name: 'Submit compiled' }).click();
  const permission = page.getByRole('combobox', { name: 'Compiled permission' });
  await expect(permission).toHaveAccessibleDescription('Choose an option to continue.');
  await page.locator('#compiled-form').evaluate((form) => (form as HTMLFormElement).reset());
  await expect(permission).not.toHaveAccessibleDescription('Choose an option to continue.');
  await destination.fill('Ger');
  await page.getByRole('option', { name: 'Germany', exact: true }).click();
  await permission.click();
  await page.getByRole('option', { name: 'Read', exact: true }).click();
  await page.getByRole('button', { name: 'Submit compiled' }).click();
  await expect
    .poll(() =>
      page.locator('#compiled-form').evaluate((form) =>
        Array.from(form.querySelectorAll('sui-combobox, sui-select'), (control) => ({
          value: Reflect.get(control, 'value'),
          error: Reflect.get(control, 'validationMessage')
        }))
      )
    )
    .toEqual([
      { value: 'de', error: '' },
      { value: ['read'], error: '' }
    ]);
  await expect(page.locator('#compiled-form')).toHaveAttribute(
    'data-entries',
    '[["country","de"],["permission","read"]]'
  );
});

test('an unnamed required multiple Combobox validates its selection without submitting entries', async ({
  page
}) => {
  await page.goto(fixture);
  await page.addScriptTag({ path: 'dist-wc/index.js', type: 'module' });
  await page.evaluate(async () => {
    await customElements.whenDefined('sui-combobox');
    const form = document.createElement('form');
    form.id = 'unnamed-combo-form';
    const combo = document.createElement('sui-combobox');
    Object.assign(combo, {
      multiple: true,
      requireSelection: true,
      items: [{ id: 'de', label: 'Germany' }]
    });
    combo.setAttribute('aria-label', 'Unnamed required destinations');
    form.append(combo);
    document.body.append(form);
  });
  const combo = page.getByRole('combobox', { name: 'Unnamed required destinations' });
  const form = page.locator('#unnamed-combo-form');
  await expect(combo).toBeVisible();
  await expect
    .poll(() => form.evaluate((element) => (element as HTMLFormElement).checkValidity()))
    .toBe(false);
  await combo.fill('Ger');
  await page.getByRole('option', { name: 'Germany' }).click();
  await expect
    .poll(() => form.evaluate((element) => (element as HTMLFormElement).checkValidity()))
    .toBe(true);
  expect(await form.evaluate((element) => [...new FormData(element as HTMLFormElement)])).toEqual(
    []
  );
});

function contrast(foreground: string, background: string): number {
  const luminance = (color: string): number => {
    const weights = [0.2126, 0.7152, 0.0722];
    const channels = [...color.matchAll(/\d+(?:\.\d+)?/g)].slice(0, 3);
    expect(channels.length, color).toBe(3);
    return channels.reduce((sum, channel, index) => {
      const value = Number(channel[0]) / 255;
      const linear = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      return sum + (weights.at(index) ?? 0) * linear;
    }, 0);
  };
  const fg = luminance(foreground);
  const bg = luminance(background);
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
}

test('light palette group headings, shortcuts and success toast stay legible', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await gotoHydrated(page, '/components/command-menu');
  await page.getByRole('button', { name: /Open Command Menu/ }).click();
  const group = await page
    .locator('.command-menu-group-heading')
    .first()
    .evaluate((element) => {
      let background = 'transparent';
      for (let parent: Element | null = element; parent !== null; parent = parent.parentElement) {
        const color = getComputedStyle(parent).backgroundColor;
        if (color !== 'rgba(0, 0, 0, 0)') {
          background = color;
          break;
        }
      }
      return { foreground: getComputedStyle(element).color, background };
    });
  expect(contrast(group.foreground, group.background)).toBeGreaterThanOrEqual(4.5);
  const keycap = await page
    .locator('.command-menu-item-shortcut kbd')
    .first()
    .evaluate((element) => {
      const style = getComputedStyle(element);
      return { foreground: style.color, background: style.backgroundColor };
    });
  expect(contrast(keycap.foreground, keycap.background)).toBeGreaterThanOrEqual(4.5);
  await gotoHydrated(page, '/components/toast');
  await page.getByRole('button', { name: 'Show Toast', exact: true }).click();
  const toast = await page
    .locator('.toast-message')
    .first()
    .evaluate((element) => ({
      foreground: getComputedStyle(element).color,
      background: getComputedStyle(element.closest('.toast') ?? element).backgroundColor
    }));
  expect(contrast(toast.foreground, toast.background)).toBeGreaterThanOrEqual(4.5);
});

test('dark theme preserves readable table hover rows, embedded text and scroller fades', async ({
  page
}) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await gotoHydrated(page, '/components/table');
  for (const [section, label] of [
    ['Custom Cell Rendering', 'Alice Johnson'],
    ['Row Click', 'MacBook Pro']
  ]) {
    const row = page
      .getByRole('heading', { name: section, exact: true })
      .locator('xpath=following-sibling::div[1]')
      .getByRole('cell', { name: label, exact: true });
    await row.hover();
    const colors = await row.evaluate((cell) => {
      const style = getComputedStyle(cell);
      return { background: style.backgroundColor, foreground: style.color };
    });
    expect(contrast(colors.foreground, colors.background), section).toBeGreaterThanOrEqual(4.5);
  }
  await gotoHydrated(page, '/components/iframe-viewer');
  const embedded = page
    .frameLocator('iframe[title="Demo document"]')
    .getByRole('heading', { name: 'Embedded content' });
  const colors = await embedded.evaluate((element) => ({
    foreground: getComputedStyle(element).color,
    background: getComputedStyle(element.parentElement ?? element).backgroundColor
  }));
  expect(contrast(colors.foreground, colors.background)).toBeGreaterThanOrEqual(4.5);
  await gotoHydrated(page, '/components/scroller');
  const gradient = page.locator('.scroller .gradient-end').filter({ visible: true }).first();
  await expect(gradient).toHaveCSS('background-image', /rgb\(30, 30, 46\)/);
});

test.describe('post-merge custom-element regressions', () => {
  test.beforeEach(async ({ page }) => {
    await gotoWcTestHost(page);
    await page.addScriptTag({ path: 'dist-wc/index.js', type: 'module' });
  });

  for (const requireSelection of [false, true]) {
    test(`compiled Combobox resets visible and submitted country together (requireSelection=${requireSelection})`, async ({
      page
    }) => {
      await page.evaluate(async (required) => {
        await customElements.whenDefined('sui-combobox');
        const form = document.createElement('form');
        const combo = document.createElement('sui-combobox');
        Object.assign(combo, {
          name: 'country',
          value: 'us',
          inputValue: 'US',
          requireSelection: required,
          items: [
            { id: 'us', label: 'US' },
            { id: 'ca', label: 'Canada' }
          ]
        });
        combo.setAttribute('aria-label', 'Shipping country');
        const reset = document.createElement('button');
        reset.type = 'reset';
        reset.textContent = 'Reset checkout';
        form.append(combo, reset);
        document.body.append(form);
      }, requireSelection);
      const combo = page.getByRole('combobox', { name: 'Shipping country' });
      const form = page.locator('form');
      const reset = page.getByRole('button', { name: 'Reset checkout' });
      const submitted = () =>
        form.evaluate((element) => new FormData(element as HTMLFormElement).get('country'));
      await expect(combo).toHaveValue('US');
      await combo.fill('Can');
      await page.getByRole('option', { name: 'Canada', exact: true }).click();
      await expect.poll(submitted).toBe('ca');
      await form.evaluate((element) =>
        element.addEventListener('reset', (event) => event.preventDefault(), { once: true })
      );
      await reset.click();
      await expect(combo).toHaveValue('Canada');
      expect(await submitted()).toBe('ca');
      await reset.click();
      await expect(combo).toHaveValue('US');
      await expect.poll(submitted).toBe('us');
    });
  }

  test('required compiled Combobox focuses the search field and shows its error', async ({
    page
  }) => {
    const focusErrors: string[] = [];
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        /invalid form control.*not focusable/i.test(message.text())
      ) {
        focusErrors.push(message.text());
      }
    });
    await page.evaluate(async () => {
      await customElements.whenDefined('sui-combobox');
      const form = document.createElement('form');
      form.id = 'checkout';
      const combo = document.createElement('sui-combobox');
      Object.assign(combo, {
        name: 'country',
        requireSelection: true,
        items: [{ id: 'us', label: 'US' }]
      });
      combo.setAttribute('aria-label', 'Shipping country');
      const save = document.createElement('button');
      save.type = 'submit';
      save.textContent = 'Save checkout';
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        form.dataset.country = String(new FormData(form).get('country'));
      });
      form.append(combo, save);
      document.body.append(form);
    });
    const combo = page.getByRole('combobox', { name: 'Shipping country' });
    await expect(combo).toBeVisible();
    await page.getByRole('button', { name: 'Save checkout' }).click();
    await expect(combo).toBeFocused();
    await expect(combo).toHaveAttribute('aria-invalid', 'true');
    await expect(combo).toHaveAccessibleDescription('Choose an option to continue.');
    await expect(page.getByRole('alert')).toHaveText('Choose an option to continue.');
    await page
      .locator('sui-combobox')
      .evaluate((element) => Reflect.set(element, 'inputProperties', { useTextArea: true }));
    await expect(combo).toHaveJSProperty('tagName', 'TEXTAREA');
    await page.locator('#checkout').evaluate((form) => {
      (form as HTMLFormElement).requestSubmit();
    });
    await expect(combo).toBeFocused();
    await expect(combo).toHaveAccessibleDescription('Choose an option to continue.');
    await combo.fill('us');
    await page.getByRole('option', { name: 'US', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(combo).not.toHaveAttribute('aria-invalid', 'true');
    await page.getByRole('button', { name: 'Save checkout' }).click();
    await expect(page.locator('#checkout')).toHaveAttribute('data-country', 'us');
    expect(focusErrors).toEqual([]);
  });

  test('compiled Select stays anchored in a scaled native dialog across shadow DOM', async ({
    page
  }) => {
    await page.evaluate(async () => {
      await customElements.whenDefined('sui-select');
      const dialog = document.createElement('dialog');
      dialog.style.cssText =
        'width:320px;height:150px;padding:20px;overflow:visible;transform:translate(44px, 28px) scale(.8)';
      const select = document.createElement('sui-select');
      Object.assign(select, {
        items: [
          { id: 'us', label: 'US' },
          { id: 'ca', label: 'Canada and the northern territories' }
        ],
        value: ['us'],
        usePortal: true
      });
      select.setAttribute('aria-label', 'Destination country');
      dialog.append(select);
      document.body.append(dialog);
      dialog.showModal();
    });
    const combo = page.getByRole('combobox', { name: 'Destination country' });
    await combo.click();
    const menu = page.getByRole('listbox', { name: 'Destination country' });
    await expect(menu).toBeVisible();
    await expect
      .poll(async () => {
        const [anchor, panel] = await Promise.all([combo.boundingBox(), menu.boundingBox()]);
        return anchor === null || panel === null
          ? Number.POSITIVE_INFINITY
          : Math.max(Math.abs(panel.x - anchor.x), Math.abs(panel.y - anchor.y - anchor.height));
      })
      .toBeLessThan(12);
    await menu.getByRole('option', { name: 'Canada and the northern territories' }).click();
    await expect(combo).toContainText('Canada and the northern territories');
  });

  test('compiled Tooltip stays centered in a filtered native dialog', async ({ page }) => {
    await page.evaluate(async () => {
      await customElements.whenDefined('sui-tooltip');
      const dialog = document.createElement('dialog');
      dialog.style.cssText =
        'width:320px;height:150px;padding:20px;overflow:visible;filter:brightness(1)';
      const tooltip = document.createElement('sui-tooltip');
      Object.assign(tooltip, { text: 'Shows the invoice total', usePortal: true });
      const other = document.createElement('button');
      other.textContent = 'Other billing control';
      const trigger = document.createElement('button');
      trigger.textContent = 'Invoice information';
      tooltip.append(trigger);
      dialog.append(other, tooltip);
      document.body.append(dialog);
      dialog.showModal();
    });
    const trigger = page.getByRole('button', { name: 'Invoice information' });
    await trigger.focus();
    const bubble = page.getByRole('tooltip').filter({ hasText: 'Shows the invoice total' });
    await expect(bubble).toBeVisible();
    const [anchor, tip] = await Promise.all([trigger.boundingBox(), bubble.boundingBox()]);
    if (anchor === null || tip === null) {
      throw new Error('Missing tooltip geometry');
    }
    expect(Math.abs(tip.x + tip.width / 2 - (anchor.x + anchor.width / 2))).toBeLessThan(12);
    expect(Math.abs(anchor.y - tip.y - tip.height)).toBeLessThan(24);
  });
});

test('the clipping-card demo keeps the edit label and counts inside the card at 200% text size', async ({
  page
}) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await gotoHydrated(page, '/components/tool-call-log');
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  const card = page.getByTestId('tool-call-log-clipper');
  const chip = page.getByTestId('tool-call-log-clip-demo-chip-0');
  await chip.focus();
  const outer = await card.boundingBox();
  if (outer === null) {
    throw new Error('Missing clipping card');
  }
  const contained = await chip.evaluate((node, box) => {
    return [node, ...node.querySelectorAll('.chip-label, .chip-meta, .diffstat-pill')].every(
      (part) => {
        const range = document.createRange();
        range.selectNodeContents(part);
        const area = range.getBoundingClientRect();
        return area.right <= box.x + box.width && area.bottom <= box.y + box.height;
      }
    );
  }, outer);
  expect(contained).toBe(true);
  await page.keyboard.press('Enter');
  await expect(chip).toHaveAttribute('aria-expanded', 'true');
});

test('the numbered Stepper exposes meaningful visible badge text', async ({ page }) => {
  await gotoHydrated(page, '/components/stepper');
  await expect(page.getByRole('button', { name: '1 Cart Done', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: '2 Shipping ETA 2d', exact: true })).toBeVisible();
});

test('the active TaskList Retry label meets AA contrast in light mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await gotoHydrated(page, '/components/task-list');
  const retry = page.getByTestId('task-list-demo-row-2-retry');
  await expect(retry).toBeEnabled({ timeout: 10000 });
  async function renderedContrast() {
    const colors = await retry.evaluate((button) => {
      const text = button.querySelector('.button-text') ?? button;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext('2d');
      if (ctx === null) {
        throw new Error('Missing canvas context');
      }
      const layers = [];
      for (let node: Element | null = button; node !== null; node = node.parentElement) {
        layers.unshift(getComputedStyle(node).backgroundColor);
      }
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, 1, 1);
      for (const layer of layers) {
        ctx.fillStyle = layer;
        ctx.fillRect(0, 0, 1, 1);
      }
      return {
        foreground: getComputedStyle(text).color,
        background: `rgb(${Array.from(ctx.getImageData(0, 0, 1, 1).data)
          .slice(0, 3)
          .join(',')})`
      };
    });
    return contrast(colors.foreground, colors.background);
  }
  expect(await renderedContrast()).toBeGreaterThanOrEqual(4.5);
  await retry.hover();
  await expect.poll(renderedContrast).toBeGreaterThanOrEqual(4.5);
});

test('explicit dark theme tokens take precedence over legacy palette pins in either order', async ({
  page
}) => {
  await gotoWcTestHost(page);
  const theme = 'src/lib/styles/theme-dark.css';
  const legacy = 'scripts/codemod/assets/legacy-palette.css';
  for (const order of [
    [theme, legacy],
    [legacy, theme]
  ]) {
    for (const path of order) {
      await page.addStyleTag({ path });
    }
    const colors = () =>
      page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return [
          style.getPropertyValue('--task-list-retry-color').trim(),
          style.getPropertyValue('--thinking-indicator-trace-removed-color').trim()
        ];
      });
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    expect(await colors()).toEqual(['#f87171', '#f87171']);
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    expect(await colors()).toEqual(['#c93f38', '#c93f38']);
    await page.evaluate(() =>
      document.querySelectorAll('style').forEach((style) => style.remove())
    );
  }
});
