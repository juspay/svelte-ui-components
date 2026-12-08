import { expect, test, type Locator } from '@playwright/test';
import { fixtureBaseURL } from './support/fixture-server';

// The opt-in properties are styled by CSS in each component's own <style> block, which jsdom
// does not apply, so the unit tests can only show the attribute is there. These assertions read
// computed style in a real browser on the tests/fixtures/opt-in-styles page. Each opt-in is
// paired with the same component left at its default, so a rule that did nothing could not pass.

test.beforeEach(async ({ page }) => {
  await page.goto(`${fixtureBaseURL}/opt-in-styles/`);
});

const style = (locator: Locator, property: string): Promise<string> =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

const box = async (locator: Locator): Promise<{ width: number; height: number }> => {
  const found = await locator.boundingBox();
  if (found === null) {
    throw new Error('element has no box');
  }
  return { width: found.width, height: found.height };
};

test('Card variant="raised" gains a shadow; the flat card keeps none', async ({ page }) => {
  expect(await style(page.getByTestId('card-flat'), 'box-shadow')).toBe('none');
  expect(await style(page.getByTestId('card-raised'), 'box-shadow')).not.toBe('none');
});

test('Loader size="sm" is 16px; the border ring left alone stays 20px', async ({ page }) => {
  // Computed width, not a bounding box: the ring spins, so its box is a rotated square.
  expect(await style(page.getByTestId('loader-border'), 'width')).toBe('20px');
  expect(await style(page.getByTestId('loader-border-sm'), 'width')).toBe('16px');
});

test('Shimmer rows stacks the rows with the token gap; one shimmer stays one block', async ({
  page
}) => {
  const rows = page.getByTestId('shimmer-rows');
  expect(await style(rows, 'display')).toBe('flex');
  expect(await style(rows, 'row-gap')).toBe('10px');
  expect(await rows.locator('.shimmer').count()).toBe(3);
  expect(await style(page.getByTestId('shimmer-single'), 'display')).toBe('block');
});

test('EmptyState variant="nodata" reserves its picture box, and pads more than the default', async ({
  page
}) => {
  const nodata = page.getByTestId('empty-nodata');
  const picture = nodata.locator('.empty-state-illustration img');
  // The box must be the 64x64 asked for: it once rendered 0 by 0 under a `width: auto` rule.
  expect(await box(picture)).toEqual({ width: 64, height: 64 });
  const defaultTop = parseFloat(await style(page.getByTestId('empty-default'), 'padding-top'));
  const nodataTop = parseFloat(await style(nodata, 'padding-top'));
  expect(nodataTop).toBeGreaterThan(defaultTop);
});

test('Input clearable keeps room on the right from the start, and a plain input does not wrap', async ({
  page
}) => {
  const plain = page.getByTestId('input-plain');
  expect(await page.locator('.input-field-wrap').count()).toBe(1);
  expect(
    parseFloat(await style(page.getByTestId('input-clearable'), 'padding-right'))
  ).toBeGreaterThan(parseFloat(await style(plain, 'padding-right')));
});
