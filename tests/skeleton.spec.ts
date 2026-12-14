import { expect, test, type Locator } from '@playwright/test';
import { gotoWcTestHost } from './support/wc-test-host';
import { gotoHydrated, waitForIntendedFonts } from './support/hydrated';

async function geometry(host: Locator) {
  return host.evaluate((root) => {
    const bounds = root.getBoundingClientRect();
    const boxes = Array.from(root.querySelectorAll('.overlay > div'), (node) =>
      node.getBoundingClientRect()
    );
    return (
      boxes.length > 0 &&
      boxes.every(
        (box) =>
          box.width > 0 &&
          box.height > 0 &&
          box.left >= bounds.left - 1 &&
          box.top >= bounds.top - 1 &&
          box.right <= bounds.right + 1 &&
          box.bottom <= bounds.bottom + 1
      )
    );
  });
}

async function borders(host: Locator) {
  return host.locator('.surface, .tile').evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node);
      return [
        style.borderTop,
        style.borderRight,
        style.borderBottom,
        style.borderLeft,
        style.borderRadius
      ];
    })
  );
}

async function aligned(host: Locator, selector: string) {
  return host.evaluate((root, target) => {
    const rect = root.querySelector(target)?.getBoundingClientRect();
    return (
      rect != null &&
      Array.from(root.querySelectorAll('.overlay > div')).some((block) => {
        const box = block.getBoundingClientRect();
        return (
          Math.abs(box.left - rect.left) < 1 &&
          Math.abs(box.top - rect.top) < 1 &&
          Math.abs(box.width - rect.width) < 1 &&
          Math.abs(box.height - rect.height) < 1
        );
      })
    );
  }, selector);
}

for (const id of [
  'card',
  'stats',
  'table',
  'form',
  'scroll',
  'scale',
  'nested',
  'list',
  'font',
  'dark'
]) {
  test('Skeleton masks and releases the ' + id + ' example', async ({ page }) => {
    await gotoHydrated(page, '/components/skeleton');
    await waitForIntendedFonts(page);
    const example = page.getByTestId('case-' + id);
    const host = example.getByTestId(id);
    const blocks = host.getByTestId(id + '-block');
    const status = example.getByRole('status');
    const title = await example.getByRole('heading').innerText();
    await expect(status).toHaveCount(1);
    await expect(status).toHaveText('Loading ' + title);
    await expect(host).toHaveAccessibleDescription('Loading ' + title);
    await expect.poll(() => geometry(host)).toBe(true);
    const before = await borders(host);
    expect(before.length).toBeGreaterThan(0);
    expect(before.flat().some((value) => value.includes('solid'))).toBe(true);

    // Transparent text fill preserves currentColor borders. Check the actual ink on
    // every nonempty text node, even those past the cap and inside nested loaders.
    const exposed = await host.evaluate((root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let checked = 0;
      for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
        const element = node.parentElement;
        if (
          element === null ||
          element.closest('thead') !== null ||
          node.textContent?.trim() === ''
        ) {
          continue;
        }
        checked++;
        const style = getComputedStyle(element);
        if (style.visibility !== 'hidden' && style.webkitTextFillColor !== 'rgba(0, 0, 0, 0)') {
          return node.textContent;
        }
      }
      return checked > 0 ? null : 'no text checked';
    });
    expect(exposed).toBeNull();
    await expect(host.locator('button')).toHaveCSS('visibility', 'hidden');
    // Exercise both hit testing and the capture guard against synthetic activation.
    const point = await host.locator('button').evaluate((button) => {
      button.scrollIntoView({ block: 'center', behavior: 'instant' });
      const rect = button.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });
    await page.mouse.click(point.x, point.y);
    await host.locator('button').dispatchEvent('click');
    await expect(example.getByTestId('clicks')).toHaveText('Detail clicks: 0');

    if (id === 'table' || id === 'scroll') {
      await expect(host.getByRole('columnheader', { name: 'Campaign' })).toBeVisible();
      await expect(host.getByRole('row')).toHaveCount(1);
      await expect(host.locator('tbody td').first()).toHaveText('••••••••');
      expect(await host.ariaSnapshot()).not.toContain('••');
    }
    if (id === 'scroll') {
      await host.locator('.scrollport').evaluate((node) => node.scrollTo(210, 120));
      await expect
        .poll(() =>
          host.evaluate((root) => {
            const port = root.querySelector('.scrollport')!;
            const viewport = port.getBoundingClientRect();
            const header = root.querySelector('th')!.getBoundingClientRect();
            const cells = Array.from(root.querySelectorAll('.overlay > div'), (item) =>
              item.getBoundingClientRect()
            ).filter((box) => box.top < viewport.bottom);
            return (
              port.scrollLeft > 0 &&
              port.scrollTop > 0 &&
              Math.abs(header.top - viewport.top) < 1 &&
              cells.length > 0 &&
              cells.every(
                (box) =>
                  box.top >= header.bottom - 1 &&
                  box.left >= viewport.left - 1 &&
                  box.right <= viewport.right + 1 &&
                  box.bottom <= viewport.bottom + 1
              )
            );
          })
        )
        .toBe(true);
    }
    if (id === 'form') {
      await expect(host.locator('input').first()).toBeDisabled();
      expect(
        await host
          .locator('input')
          .first()
          .evaluate((input: HTMLInputElement) => {
            const form = input.form;
            if (!form) {
              throw new Error('Missing form owner');
            }
            input.setCustomValidity('Invalid placeholder');
            input.disabled = false;
            const included = new FormData(form).has(input.name);
            const valid = form.checkValidity();
            input.setCustomValidity('');
            return { included, valid };
          })
      ).toEqual({ included: false, valid: true });
      await example.getByRole('button', { name: 'Show FormData' }).click();
      await expect(example.locator('pre')).toHaveText('{"source":"demo"}');
    }
    if (id === 'scale' || id === 'card') {
      await expect(host.locator('svg')).toHaveCSS('visibility', 'hidden');
      await expect.poll(() => aligned(host, 'svg')).toBe(true);
      await expect(blocks.first()).toHaveCSS('border-radius', '50%');
    }
    if (id === 'font') {
      await expect.poll(() => aligned(host, '.web-font span')).toBe(true);
      await host.locator('.web-font span').evaluate((node) => {
        node.textContent = 'Short';
      });
      await expect.poll(() => aligned(host, '.web-font span')).toBe(true);
      await page.setViewportSize({ width: 760, height: 840 });
      await expect.poll(() => geometry(host)).toBe(true);
    }
    if (id === 'nested') {
      await expect(host.locator('.overlay')).toHaveCount(1);
      await expect.poll(() => aligned(host, '[data-pw="inner"] span')).toBe(true);
    }
    if (id === 'list') {
      await expect(host.locator('li')).toHaveCount(620);
      await expect(blocks).toHaveCount(600);
    }
    if (id === 'dark') {
      await expect(blocks.first()).toHaveCSS('background-color', 'rgb(42, 42, 60)');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      expect(
        await blocks.first().evaluate((node) => getComputedStyle(node, '::after').display)
      ).toBe('none');
    }

    await example.getByText('Loading', { exact: true }).click();
    await expect(example.getByRole('switch')).not.toBeChecked();
    await expect(host).toHaveAttribute('aria-busy', 'false');
    await expect(status).toHaveCount(0);
    await expect(host.locator('.overlay, [inert], fieldset:disabled')).toHaveCount(0);
    expect(await borders(host)).toEqual(before);
    await host.getByRole('button', { name: 'View details' }).click();
    await expect(example.getByTestId('clicks')).toHaveText('Detail clicks: 1');
    if (id === 'form') {
      await example.getByRole('button', { name: 'Show FormData' }).click();
      await expect(example.locator('pre')).toHaveText(
        '{"source":"demo","name":"Maya Chen","city":"Pune"}'
      );
    }
    await host.locator('.surface').evaluate(async (node) => {
      node.append('New content');
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    await expect(host.locator('[data-pw$="-block"], [inert]')).toHaveCount(0);
    if (id === 'card') {
      await example.getByText('Loading', { exact: true }).click();
      await expect(status).toHaveCount(1);
      await expect.poll(() => aligned(host, 'svg')).toBe(true);
    }
  });
}

test('sui-skeleton measures slotted markup and restores native field state', async ({ page }) => {
  await gotoWcTestHost(page);
  await page.addScriptTag({ path: 'dist-wc/index.js', type: 'module' });
  const original = await page.evaluateHandle(async () => {
    await customElements.whenDefined('sui-skeleton');
    document.body.innerHTML = `
      <form>
        <sui-skeleton label="Loading account" test-id="account">
          <strong>Account</strong>
          <input name="city" value="Pune">
          <input name="locked" value="locked" disabled>
        </sui-skeleton><button>Save</button>
      </form>`;
    const host = document.querySelector('sui-skeleton');
    if (!host) {
      throw new Error('Missing skeleton host');
    }
    const { parentNode, nextSibling } = host;
    host.setAttribute('loading', '');
    return { host, parentNode, nextSibling };
  });
  const element = page.locator('sui-skeleton');
  const city = element.locator('[name="city"]');
  const data = () =>
    page.locator('form').evaluate((form) => {
      if (!(form instanceof HTMLFormElement)) {
        throw new Error('Missing fixture form');
      }
      return Object.fromEntries(new FormData(form));
    });
  await expect(element.getByRole('status')).toHaveText('Loading account');
  await expect(page.locator('form > fieldset:disabled > sui-skeleton > [name="city"]')).toHaveCount(
    1
  );
  await expect(element.getByTestId('account-block')).toHaveCount(3);
  await expect(city).toBeDisabled();
  await expect(city).toHaveCSS('visibility', 'hidden');
  expect(await data()).toEqual({});
  await element.evaluate(async (node) => {
    await customElements.whenDefined('sui-input');
    const field = document.createElement('sui-input');
    field.setAttribute('name', 'region');
    field.setAttribute('value', 'West');
    node.append(field);
  });
  const region = element.locator('sui-input');
  await expect(region.locator('input')).toBeDisabled();
  expect(await data()).toEqual({});
  expect(
    await element.evaluate((node) => {
      const input = node.querySelector<HTMLInputElement>('[name="city"]');
      const field = node.querySelector('sui-input');
      const form = input?.form;
      if (!input || !field || !form) {
        throw new Error('Missing projected form controls');
      }
      input.setCustomValidity('Invalid placeholder');
      field.removeAttribute('disabled');
      input.disabled = false;
      // No observer delivery between the consumer writes and either form API.
      return {
        entries: Array.from(new FormData(form).entries()),
        valid: form.checkValidity(),
        fieldDisabled: field.matches(':disabled')
      };
    })
  ).toEqual({ entries: [], valid: true, fieldDisabled: true });
  await element.evaluate((node) => node.removeAttribute('loading'));
  await expect(element.getByTestId('account-block')).toHaveCount(0);
  await expect(city).toBeEnabled();
  expect(await city.evaluate((input: HTMLInputElement) => input.checkValidity())).toBe(false);
  expect(
    await original.evaluate(({ host, parentNode, nextSibling }) => ({
      sameParent: host.parentNode === parentNode,
      sameNextSibling: host.nextSibling === nextSibling
    }))
  ).toEqual({ sameParent: true, sameNextSibling: true });
  await original.dispose();
  await expect(city).toBeVisible();
  await expect(element.locator('[name="locked"]')).toBeDisabled();
  await expect(region.locator('input')).toBeEnabled();
  await expect.poll(data).toEqual({ city: 'Pune', region: 'West' });
});
