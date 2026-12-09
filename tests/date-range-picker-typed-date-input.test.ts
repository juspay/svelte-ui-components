import { expect, test } from '@playwright/test';
import { gotoHydrated } from './support/hydrated';

test.describe('DateRangePicker — typeable date inputs (showDateInputs)', () => {
  // The start/end date boxes are real <input> elements now, not read-only display text:
  // typing a valid date and committing it (Enter) updates the draft, clears whichever
  // preset was active (a typed date is a custom selection, same as a calendar click),
  // and leaves Apply enabled since both boundaries are still set.
  test('typing a valid date commits it on Enter and clears the active preset', async ({ page }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();
    await expect(page.getByTestId('drp-typeable-dates-demo-panel')).toBeVisible();

    // Seeded from the "Today" preset via initialPresetLabel — it starts active.
    await expect(picker.getByRole('option', { selected: true })).toContainText('Today');

    const startDateInput = page.getByTestId('drp-typeable-dates-demo-start-date');
    const target = new Date();
    target.setDate(target.getDate() - 5);

    await startDateInput.fill(
      `${target.getMonth() + 1}/${target.getDate()}/${target.getFullYear()}`
    );
    await startDateInput.press('Enter');

    // The field re-renders with the canonical formatted display of the committed date.
    const committedValue = await startDateInput.inputValue();
    expect(committedValue).toContain(String(target.getDate()));
    expect(committedValue).toContain(String(target.getFullYear()));

    // A typed date is a custom selection — no preset stays highlighted.
    await expect(picker.getByRole('option', { selected: true })).toHaveCount(0);

    // The calendar/draft state stayed in sync with the typed value, so Apply is still enabled.
    await expect(picker.getByRole('button', { name: 'Apply date selection' })).toBeEnabled();
  });

  test('committing a typed date also works via blur, not just Enter', async ({ page }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();

    const startDateInput = page.getByTestId('drp-typeable-dates-demo-start-date');
    const endDateInput = page.getByTestId('drp-typeable-dates-demo-end-date');

    // The seeded "Today" preset puts draftStart at today, and this fixture's maxDate is
    // also today — so an end date a few days back would cross the (still-today) start
    // boundary. Move start back first (a valid Enter-committed edit, exercised in other
    // tests here) to open up room for a distinct, non-crossing end date to commit via blur.
    const newStart = new Date();
    newStart.setDate(newStart.getDate() - 10);
    await startDateInput.fill(
      `${newStart.getMonth() + 1}/${newStart.getDate()}/${newStart.getFullYear()}`
    );
    await startDateInput.press('Enter');

    const target = new Date();
    target.setDate(target.getDate() - 3);

    await endDateInput.fill(`${target.getMonth() + 1}/${target.getDate()}/${target.getFullYear()}`);
    await endDateInput.blur();

    const committedValue = await endDateInput.inputValue();
    expect(committedValue).toContain(String(target.getDate()));
    expect(committedValue).toContain(String(target.getFullYear()));
  });

  test('unparseable text stays visible with an error after blur', async ({ page }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();

    const startDateInput = page.getByTestId('drp-typeable-dates-demo-start-date');

    await startDateInput.fill('not a date');
    await startDateInput.blur();

    await expect(startDateInput).toHaveValue('not a date');
    await expect(startDateInput).toHaveAttribute('aria-invalid', 'true');
    await expect(picker.getByRole('button', { name: 'Apply date selection' })).toBeDisabled();
  });

  test('a date past maxDate stays invalid and blocks Apply', async ({ page }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();

    const endDateInput = page.getByTestId('drp-typeable-dates-demo-end-date');

    // This fixture's maxDate is today, so tomorrow is always out of range.
    const beyondMax = new Date();
    beyondMax.setDate(beyondMax.getDate() + 1);
    await endDateInput.fill(
      `${beyondMax.getMonth() + 1}/${beyondMax.getDate()}/${beyondMax.getFullYear()}`
    );
    await endDateInput.press('Enter');

    await expect(endDateInput).toHaveAttribute('aria-invalid', 'true');
    await expect(picker.getByRole('button', { name: 'Apply date selection' })).toBeDisabled();
  });

  test('a date before minDate stays visible and invalid', async ({ page }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();

    const startDateInput = page.getByTestId('drp-typeable-dates-demo-start-date');

    // This fixture's minDate is 30 days back; 40 days back is always out of range.
    const beforeMin = new Date();
    beforeMin.setDate(beforeMin.getDate() - 40);
    await startDateInput.fill(
      `${beforeMin.getMonth() + 1}/${beforeMin.getDate()}/${beforeMin.getFullYear()}`
    );
    await startDateInput.press('Enter');

    await expect(startDateInput).toHaveAttribute('aria-invalid', 'true');
  });

  test('typing a start date after the committed end date is rejected (boundary crossing)', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();

    const startDateInput = page.getByTestId('drp-typeable-dates-demo-start-date');
    const endDateInput = page.getByTestId('drp-typeable-dates-demo-end-date');

    // Move start well before the seeded "Today" end, then move end back in — both
    // valid commits — so start and end no longer share a day and a genuine
    // start-after-end attempt below isn't also blocked by minDate/maxDate.
    const newStart = new Date();
    newStart.setDate(newStart.getDate() - 20);
    await startDateInput.fill(
      `${newStart.getMonth() + 1}/${newStart.getDate()}/${newStart.getFullYear()}`
    );
    await startDateInput.press('Enter');

    const newEnd = new Date();
    newEnd.setDate(newEnd.getDate() - 15);
    await endDateInput.fill(`${newEnd.getMonth() + 1}/${newEnd.getDate()}/${newEnd.getFullYear()}`);
    await endDateInput.press('Enter');

    // Now try to push start past the committed end — still within minDate/maxDate,
    // so only the boundary-crossing check can reject it.
    const afterEnd = new Date();
    afterEnd.setDate(afterEnd.getDate() - 10);
    await startDateInput.fill(
      `${afterEnd.getMonth() + 1}/${afterEnd.getDate()}/${afterEnd.getFullYear()}`
    );
    await startDateInput.press('Enter');

    await expect(startDateInput).toHaveAttribute('aria-invalid', 'true');
  });

  // The live invalid border and the commit rule must agree. While they were separate
  // expressions, a boundary-crossing date typed cleanly with no invalid styling and then
  // silently reverted on commit, leaving no cue as to why — the field just snapped back.
  test('a boundary-crossing date is flagged invalid while typing, before any commit', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-dates-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();

    const startDateInput = page.getByTestId('drp-typeable-dates-demo-start-date');
    const endDateInput = page.getByTestId('drp-typeable-dates-demo-end-date');

    // Open a gap between the boundaries so the crossing attempt below is rejected
    // only by the crossing rule, not by minDate/maxDate.
    const newStart = new Date();
    newStart.setDate(newStart.getDate() - 20);
    await startDateInput.fill(
      `${newStart.getMonth() + 1}/${newStart.getDate()}/${newStart.getFullYear()}`
    );
    await startDateInput.press('Enter');

    const newEnd = new Date();
    newEnd.setDate(newEnd.getDate() - 15);
    await endDateInput.fill(`${newEnd.getMonth() + 1}/${newEnd.getDate()}/${newEnd.getFullYear()}`);
    await endDateInput.press('Enter');

    await expect(startDateInput).toHaveAttribute('aria-invalid', 'false');

    // A start 10 days back sits after the committed end (15 days back) and is inside
    // minDate/maxDate, so only the crossing rule can reject it.
    const afterEnd = new Date();
    afterEnd.setDate(afterEnd.getDate() - 10);
    await startDateInput.fill(
      `${afterEnd.getMonth() + 1}/${afterEnd.getDate()}/${afterEnd.getFullYear()}`
    );

    // Flagged immediately — no Enter, no blur.
    await expect(startDateInput).toHaveAttribute('aria-invalid', 'true');
  });

  // maxRangeDays is enforced by the calendar grid only while a range is mid-selection
  // (start set, end still null). Once both boundaries exist that guard goes quiet, so
  // the typed path has to check the span itself or it can commit a range the grid would
  // never have allowed. A typed start that only the cap blocks restarts the range from
  // that date instead of being refused; a typed end that would stretch the range past the
  // cap is refused, and the range that finally applies never exceeds maxRangeDays.
  test('retyping a boundary cannot stretch a completed range past maxRangeDays', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/date-range-picker');

    const picker = page.getByTestId('drp-typeable-maxrange-demo');
    await picker.getByRole('button', { name: 'Open date picker' }).click();
    await expect(page.getByTestId('drp-typeable-maxrange-demo-panel')).toBeVisible();

    const startDateInput = page.getByTestId('drp-typeable-maxrange-demo-start-date');
    const endDateInput = page.getByTestId('drp-typeable-maxrange-demo-end-date');
    const applyButton = picker.getByRole('button', { name: 'Apply date selection' });
    const typedDate = (date: Date): string =>
      `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
    const errorText = async (input: typeof startDateInput): Promise<string> => {
      const describedBy = (await input.getAttribute('aria-describedby')) ?? '';
      const ids = describedBy.split(/\s+/).filter(Boolean);
      const texts = await Promise.all(
        ids.map(async (id) => (await page.locator(`[id="${id}"]`).textContent()) ?? '')
      );
      return texts.join(' ').trim();
    };

    // Seeded from "Today", so both boundaries are already set — the range is complete
    // and the grid's own span guard is therefore inactive.

    // 20 days back against a today-ish end is a ~21-day span, well past the demo's
    // maxRangeDays of 7, while still inside the demo's 30-day minDate. Only the cap
    // blocks it, so it is not flagged: committing it restarts the range from that date.
    const tooFarBack = new Date();
    tooFarBack.setDate(tooFarBack.getDate() - 20);
    await startDateInput.fill(typedDate(tooFarBack));
    await expect(startDateInput).toHaveAttribute('aria-invalid', 'false');

    await startDateInput.press('Enter');
    await expect(startDateInput).toHaveAttribute('aria-invalid', 'false');
    // Start and end now both hold the typed date: a one-day range, well inside the cap.
    await expect(startDateInput).toHaveValue(new RegExp(String(tooFarBack.getDate()) + '\\b'));
    await expect(endDateInput).toHaveValue(new RegExp(String(tooFarBack.getDate()) + '\\b'));
    await expect(applyButton).toBeEnabled();

    // An end that would stretch that range past the cap is still refused, and says why.
    await endDateInput.fill(typedDate(new Date()));
    await expect(endDateInput).toHaveAttribute('aria-invalid', 'true');
    await endDateInput.press('Enter');
    await expect(endDateInput).toHaveAttribute('aria-invalid', 'true');
    expect(await errorText(endDateInput)).toBe('Range can be at most 7 days.');
    await expect(applyButton).toBeDisabled();

    // A span inside the limit still commits, so the guard is not simply rejecting everything.
    const withinLimit = new Date(tooFarBack);
    withinLimit.setDate(withinLimit.getDate() + 3);
    await endDateInput.fill(typedDate(withinLimit));
    await expect(endDateInput).toHaveAttribute('aria-invalid', 'false');
    await endDateInput.press('Enter');
    await expect(endDateInput).toHaveValue(new RegExp(String(withinLimit.getDate()) + '\\b'));
    await expect(applyButton).toBeEnabled();
  });
});
