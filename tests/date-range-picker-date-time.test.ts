import { expect, test } from '@playwright/test';
import { gotoHydrated } from './support/hydrated';

test.describe('DateRangePicker — built-in date inputs + time selection', () => {
  // showDateInputs renders read-only start/end date boxes; showTimeSelection adds a
  // clock toggle that reveals start/end time inputs and gates Apply on time validity.
  test('shows date boxes, toggles time inputs, and gates Apply on time validity', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-datetime-demo');
    await expect(picker).toBeVisible();

    await picker.getByRole('button', { name: 'Open date picker' }).click();
    await expect(page.getByTestId('drp-datetime-demo-panel')).toBeVisible();

    // Read-only date boxes are present (seeded from the "Today" preset).
    await expect(page.getByTestId('drp-datetime-demo-start-date')).toBeVisible();
    await expect(page.getByTestId('drp-datetime-demo-end-date')).toBeVisible();

    // Time inputs are hidden until the clock toggle is clicked.
    await expect(page.getByTestId('drp-datetime-demo-start-time')).toHaveCount(0);
    await page.getByTestId('drp-datetime-demo-time-toggle').click();

    const startTime = page.getByTestId('drp-datetime-demo-start-time');
    await expect(startTime).toBeVisible();

    const applyButton = picker.getByRole('button', { name: 'Apply date selection' });
    await expect(applyButton).toBeEnabled();

    // A malformed time blocks Apply.
    await startTime.fill('99:99 ZZ');
    await expect(applyButton).toBeDisabled();

    // A valid time re-enables Apply.
    await startTime.fill('09:30 AM');
    await expect(applyButton).toBeEnabled();
  });

  test('blocks Apply when start time is after end time on the same day', async ({ page }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-datetime-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();
    await page.getByTestId('drp-datetime-demo-time-toggle').click();

    const startTime = page.getByTestId('drp-datetime-demo-start-time');
    const endTime = page.getByTestId('drp-datetime-demo-end-time');
    const applyButton = picker.getByRole('button', { name: 'Apply date selection' });

    // The seeded "Today" preset puts start and end on the same calendar day, so a
    // start time later than the end time is an invalid range and blocks Apply.
    await startTime.fill('11:00 PM');
    await endTime.fill('09:00 AM');
    await expect(applyButton).toBeDisabled();

    // Restoring start <= end re-enables Apply.
    await endTime.fill('11:30 PM');
    await expect(applyButton).toBeEnabled();
  });

  // timeSelectionLayout="inline" renders the time inputs beside their date inputs on
  // the same row, always visible (no clock toggle), reusing the same validation.
  test('inline layout: time inputs sit beside the dates with no toggle, and still gate Apply', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-datetime-inline-demo');
    await expect(picker).toBeVisible();
    await picker.getByRole('button', { name: 'Open date picker' }).click();
    await expect(page.getByTestId('drp-datetime-inline-demo-panel')).toBeVisible();

    // No toggle in inline mode; the time inputs are visible immediately.
    await expect(page.getByTestId('drp-datetime-inline-demo-time-toggle')).toHaveCount(0);
    const startTime = page.getByTestId('drp-datetime-inline-demo-start-time');
    const endTime = page.getByTestId('drp-datetime-inline-demo-end-time');
    await expect(startTime).toBeVisible();
    await expect(endTime).toBeVisible();

    // The start time input is on the same row as its date box and to its right.
    const dateBox = await page.getByTestId('drp-datetime-inline-demo-start-date').boundingBox();
    const timeBox = await startTime.boundingBox();
    expect(dateBox).not.toBeNull();
    expect(timeBox).not.toBeNull();
    if (dateBox && timeBox) {
      const dateMidY = dateBox.y + dateBox.height / 2;
      const timeMidY = timeBox.y + timeBox.height / 2;
      expect(Math.abs(dateMidY - timeMidY)).toBeLessThan(12);
      expect(timeBox.x).toBeGreaterThan(dateBox.x);
    }

    // Apply still gates on time validity (shared with the toggle layout).
    const applyButton = picker.getByRole('button', { name: 'Apply date selection' });
    await expect(applyButton).toBeEnabled();
    await startTime.fill('99:99 ZZ');
    await expect(applyButton).toBeDisabled();
    await startTime.fill('09:30 AM');
    await expect(applyButton).toBeEnabled();
  });

  // A field's error in the inline row used to share the line with the boxes, where it took the
  // width the shrinkable date box gave up, so the date box collapsed to 0px while its text was
  // invalid. The error now wraps beneath the boxes, and both boxes keep their width.
  for (const scenario of [
    { name: 'an unreadable date', field: 'start-date', typed: 'abc', keyByKey: false },
    { name: 'a date typed key by key', field: 'start-date', typed: '5 Dec', keyByKey: true },
    { name: 'an invalid time', field: 'start-time', typed: '99:99 ZZ', keyByKey: false },
    { name: 'an invalid end time', field: 'end-time', typed: '99:99 ZZ', keyByKey: false }
  ]) {
    test(`inline layout: ${scenario.name} keeps both boxes wide with its error beneath them`, async ({
      page
    }) => {
      await gotoHydrated(page, '/components/date-range-picker');

      const picker = page.getByTestId('drp-datetime-inline-demo');
      await picker.getByRole('button', { name: 'Open date picker' }).click();
      const panel = page.getByTestId('drp-datetime-inline-demo-panel');
      await expect(panel).toBeVisible();

      // The boxes on the side being typed into, and the date box on the other side.
      const [side, otherSide] = scenario.field.startsWith('start')
        ? ['start', 'end']
        : ['end', 'start'];
      const sideDate = page.getByTestId(`drp-datetime-inline-demo-${side}-date`);
      const sideTime = page.getByTestId(`drp-datetime-inline-demo-${side}-time`);
      const dateBefore = await sideDate.boundingBox();
      const timeBefore = await sideTime.boundingBox();

      const field = page.getByTestId(`drp-datetime-inline-demo-${scenario.field}`);
      if (scenario.keyByKey) {
        await field.fill('');
        await field.pressSequentially(scenario.typed);
      } else {
        await field.fill(scenario.typed);
      }
      await expect(field).toHaveValue(scenario.typed);
      // The field's own error, found through the id its aria-describedby names.
      await expect(field).toHaveAttribute('aria-describedby', /\S/);
      const errorId = (await field.getAttribute('aria-describedby')) ?? '';
      const error = page.locator(`[id="${errorId}"]`);
      await expect(error).toBeVisible();

      const dateAfter = await sideDate.boundingBox();
      const timeAfter = await sideTime.boundingBox();
      const errorBox = await error.boundingBox();
      const otherDateBox = await page
        .getByTestId(`drp-datetime-inline-demo-${otherSide}-date`)
        .boundingBox();
      if (!dateBefore || !dateAfter || !timeBefore || !timeAfter || !errorBox || !otherDateBox) {
        throw new Error('expected the boxes and the error to have bounding boxes');
      }
      expect(dateBefore.width).toBeGreaterThan(60);
      expect(Math.abs(dateAfter.width - dateBefore.width)).toBeLessThan(1);
      expect(Math.abs(timeAfter.width - timeBefore.width)).toBeLessThan(1);
      expect(errorBox.y).toBeGreaterThanOrEqual(dateAfter.y + dateAfter.height);
      // The other side's boxes, whose group has no error, stay level with this side's boxes.
      expect(Math.abs(otherDateBox.y - dateAfter.y)).toBeLessThan(1);
      // The arrow's icon between the groups stays centred on the boxes.
      const arrowBox = await page
        .getByTestId('drp-datetime-inline-demo-datetime-arrow')
        .locator('svg')
        .boundingBox();
      if (!arrowBox) {
        throw new Error('expected the arrow to have a bounding box');
      }
      const arrowCentre = arrowBox.y + arrowBox.height / 2;
      const dateCentre = dateAfter.y + dateAfter.height / 2;
      expect(Math.abs(arrowCentre - dateCentre)).toBeLessThan(1.5);
    });
  }

  // The arrow is centred by the start group's first line, not by copying the date box, so a theme
  // that makes the time box taller, the date box shorter or the arrow larger keeps it centred, with
  // or without an error, and either gap keeps the same space on both sides of it. The start and end
  // date boxes stay the same width as well.
  for (const theme of [
    { '--drp-date-input-padding': '4px 8px' },
    { '--drp-time-field-padding': '18px 14px 18px 8px' },
    { '--drp-datetime-arrow-size': '24px' },
    { '--drp-datetime-inline-gap': '16px', '--drp-datetime-row-gap': '4px' },
    { '--drp-datetime-row-gap': '0px' }
  ]) {
    test(`inline layout: the arrow stays centred on the boxes with ${Object.keys(theme).join(' and ')} overridden`, async ({
      page
    }) => {
      await gotoHydrated(page, '/components/date-range-picker');

      const picker = page.getByTestId('drp-datetime-inline-demo');
      await picker.getByRole('button', { name: 'Open date picker' }).click();
      const panel = page.getByTestId('drp-datetime-inline-demo-panel');
      await expect(panel).toBeVisible();
      await panel.evaluate((element, properties) => {
        for (const [name, value] of Object.entries(properties)) {
          (element as HTMLElement).style.setProperty(name, value);
        }
      }, theme);

      const startDateBox = page.getByTestId('drp-datetime-inline-demo-start-date').locator('..');
      const endDateBox = page.getByTestId('drp-datetime-inline-demo-end-date').locator('..');
      const startTimeBox = page.getByTestId('drp-datetime-inline-demo-start-time').locator('..');
      const arrowIcon = page.getByTestId('drp-datetime-inline-demo-datetime-arrow').locator('svg');

      async function expectArrowCentredAndBoxesEqual(): Promise<void> {
        const [startBox, endBox, timeBox, arrowBox] = await Promise.all([
          startDateBox.boundingBox(),
          endDateBox.boundingBox(),
          startTimeBox.boundingBox(),
          arrowIcon.boundingBox()
        ]);
        if (!startBox || !endBox || !timeBox || !arrowBox) {
          throw new Error('expected the boxes and the arrow to have bounding boxes');
        }
        const lineCentre = Math.max(
          startBox.y + startBox.height / 2,
          timeBox.y + timeBox.height / 2
        );
        expect(Math.abs(arrowBox.y + arrowBox.height / 2 - lineCentre)).toBeLessThan(1.5);
        // Side to side, the arrow has the same space before it (after the start time box) as
        // after it (before the end date box).
        const spaceBefore = arrowBox.x - (timeBox.x + timeBox.width);
        const spaceAfter = endBox.x - (arrowBox.x + arrowBox.width);
        expect(Math.abs(spaceBefore - spaceAfter)).toBeLessThan(1.5);
        expect(Math.abs(startBox.width - endBox.width)).toBeLessThan(1);
        expect(Math.abs(startBox.y - endBox.y)).toBeLessThan(1);
      }

      await expectArrowCentredAndBoxesEqual();
      const startDate = page.getByTestId('drp-datetime-inline-demo-start-date');
      await startDate.fill('abc');
      await expect(startDate).toHaveAttribute('aria-describedby', /\S/);
      await expectArrowCentredAndBoxesEqual();
    });
  }
});
