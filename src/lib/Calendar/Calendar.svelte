<script lang="ts">
  import type { CalendarProperties } from './properties';
  import { SvelteDate } from 'svelte/reactivity';
  import { tick, untrack } from 'svelte';
  import chevronLeftSvg from '#lib/assets/chevron-left.svg?raw';
  import chevronRightSvg from '#lib/assets/chevron-right.svg?raw';
  import Button from '../Button/Button.svelte';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    value = $bindable(null),
    rangeStart = $bindable(null),
    rangeEnd = $bindable(null),
    mode = 'single',
    minDate = null,
    maxDate = null,
    disabledDates = [],
    weekStartsOn = 0,
    locale,
    testId,
    previousMonthIcon,
    nextMonthIcon,
    onselect: onselectProp,
    onSelect: onSelectLegacy,
    onrangeselect: onrangeselectProp,
    onRangeSelect: onRangeSelectLegacy,
    onmonthchange: onmonthchangeProp,
    onMonthChange: onMonthChangeLegacy,
    classes,
    initialMonth = null
  }: CalendarProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onselect = $derived(
    resolveDeprecatedProp('Calendar', 'onSelect', 'onselect', onSelectLegacy, onselectProp)
  );
  const onrangeselect = $derived(
    resolveDeprecatedProp(
      'Calendar',
      'onRangeSelect',
      'onrangeselect',
      onRangeSelectLegacy,
      onrangeselectProp
    )
  );
  const onmonthchange = $derived(
    resolveDeprecatedProp(
      'Calendar',
      'onMonthChange',
      'onmonthchange',
      onMonthChangeLegacy,
      onmonthchangeProp
    )
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onselect, onrangeselect, onmonthchange);
  });

  type DayInfo = {
    date: Date;
    day: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    isDisabled: boolean;
    isSelected: boolean;
    isRangeStart: boolean;
    isRangeEnd: boolean;
    isInRange: boolean;
  };

  // The grid is named by the visible month heading (aria-labelledby), and the heading
  // announces month changes. Per-instance, because two calendars on one page (the
  // DateRangePicker mounts two) would otherwise resolve to whichever matching id
  // comes first in the root.
  const uid = $props.id();
  const headerId = `calendar-heading-${uid}`;

  const now = new SvelteDate();
  // Intentionally read initialMonth once (untracked) — it seeds the display month at mount
  // and subsequent prop changes should not navigate the calendar (user navigates via the buttons).
  let displayDate = untrack(() => {
    const seed = initialMonth !== null ? initialMonth : now;
    return new SvelteDate(seed.getFullYear(), seed.getMonth(), 1);
  });
  let focusedDay: number | null = $state(null);

  let gridRef: HTMLElement | null = $state(null);

  async function focusDayCell(): Promise<void> {
    await tick();
    if (focusedDay !== null && gridRef !== null) {
      const btn = gridRef.querySelector(`[data-day="${focusedDay}"]`);
      if (btn instanceof HTMLElement) {
        btn.focus();
      }
    }
  }

  const dayNameFormatter = $derived(new Intl.DateTimeFormat(locale, { weekday: 'short' }));
  const fullDayNameFormatter = $derived(new Intl.DateTimeFormat(locale, { weekday: 'long' }));

  // `toLocaleDateString()` alone gives "6/15/2024" -- ambiguous between day-first and
  // month-first locales and with no weekday or month name for a screen reader to
  // anchor on. The long form names the weekday, month, day and year.
  const dateLabelFormatter = $derived(
    new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  );

  const monthYearFormatter = $derived(
    new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' })
  );

  let dayNames: { short: string; full: string }[] = $derived(
    Array.from({ length: 7 }, (_, i) => {
      const d = new SvelteDate(2024, 0, 7 + weekStartsOn + i);
      return { short: dayNameFormatter.format(d), full: fullDayNameFormatter.format(d) };
    })
  );

  let headerLabel: string = $derived(monthYearFormatter.format(displayDate));

  let calendarDays = $derived.by(() => {
    const displayYear = displayDate.getFullYear();
    const displayMonth = displayDate.getMonth();
    const firstOfMonth = new SvelteDate(displayYear, displayMonth, 1);
    const lastOfMonth = new SvelteDate(displayYear, displayMonth + 1, 0);

    let startDayOfWeek = firstOfMonth.getDay() - weekStartsOn;
    if (startDayOfWeek < 0) {
      startDayOfWeek += 7;
    }

    const totalDaysInMonth = lastOfMonth.getDate();
    const today = new SvelteDate();
    today.setHours(0, 0, 0, 0);

    const normStart = rangeStart !== null ? normalizeDate(rangeStart) : null;
    const normEnd = rangeEnd !== null ? normalizeDate(rangeEnd) : null;

    function fillerDay(year: number, month: number, day: number): DayInfo {
      const date = new SvelteDate(year, month, day);
      date.setHours(0, 0, 0, 0);
      return {
        date,
        day,
        isCurrentMonth: false,
        isToday: false,
        isDisabled: true,
        isSelected: false,
        isRangeStart: false,
        isRangeEnd: false,
        isInRange: false
      };
    }

    const days: DayInfo[] = [];

    const prevMonthDays = new SvelteDate(displayYear, displayMonth, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      days.push(fillerDay(displayYear, displayMonth - 1, prevMonthDays - i));
    }

    for (let day = 1; day <= totalDaysInMonth; day++) {
      const date = new SvelteDate(displayYear, displayMonth, day);
      date.setHours(0, 0, 0, 0);
      const time = date.getTime();

      days.push({
        date,
        day,
        isCurrentMonth: true,
        isToday: time === today.getTime(),
        isDisabled: isDateDisabled(date),
        isSelected: mode === 'single' && value !== null && isSameDay(date, value),
        isRangeStart: mode === 'range' && normStart !== null && isSameDay(date, normStart),
        isRangeEnd: mode === 'range' && normEnd !== null && isSameDay(date, normEnd),
        isInRange:
          mode === 'range' &&
          normStart !== null &&
          normEnd !== null &&
          time > normStart.getTime() &&
          time < normEnd.getTime()
      });
    }

    const remainder = days.length % 7;
    if (remainder > 0) {
      for (let i = 1; i <= 7 - remainder; i++) {
        days.push(fillerDay(displayYear, displayMonth + 1, i));
      }
    }

    return days;
  });

  // ARIA requires gridcells to sit in rows. Chunking the flat day list keeps the
  // arithmetic above untouched; the leading and trailing filler days already pad the
  // list to a multiple of seven, so every row is full.
  const weeks: DayInfo[][] = $derived(
    Array.from({ length: calendarDays.length / 7 }, (_, row) =>
      calendarDays.slice(row * 7, row * 7 + 7)
    )
  );

  // A calendar grid is one tab stop, the same roving-tabindex pattern Tabs uses: the
  // day being actively navigated while inside the grid, else the selected day, else
  // today if it's in view and enabled, else the first enabled day -- so a month with
  // no selection, or whose selection has scrolled out of view, is still reachable by
  // Tab. A fully disabled month in view resolves to null, and the grid container
  // becomes the fallback tab stop so the calendar can still be tabbed to.
  const tabStopDay: number | null = $derived(
    focusedDay ??
      calendarDays.find((d) => d.isCurrentMonth && (d.isSelected || d.isRangeStart || d.isRangeEnd))
        ?.day ??
      calendarDays.find((d) => d.isCurrentMonth && d.isToday && !d.isDisabled)?.day ??
      calendarDays.find((d) => d.isCurrentMonth && !d.isDisabled)?.day ??
      null
  );

  function normalizeDate(d: Date): Date {
    const n = new SvelteDate(d);
    n.setHours(0, 0, 0, 0);
    return n;
  }

  function endOfDay(d: Date): Date {
    const newDate = new SvelteDate(d);
    newDate.setHours(23, 59, 59, 999);
    return newDate;
  }

  function isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function isDateDisabled(date: Date): boolean {
    const time = date.getTime();

    if (minDate !== null && time < normalizeDate(minDate).getTime()) {
      return true;
    }
    if (maxDate !== null && time > normalizeDate(maxDate).getTime()) {
      return true;
    }
    if (typeof disabledDates === 'function') {
      return disabledDates(date);
    }
    if (Array.isArray(disabledDates)) {
      return disabledDates.some((d) => isSameDay(d, date));
    }

    return false;
  }

  // Bounds the prev/next month CONTROLS, distinct from isDateDisabled's per-day check
  // above: a month is only unreachable when every one of its days would fail that same
  // check, i.e. the whole month falls outside [minDate, maxDate] -- not merely when
  // today's selection or the currently displayed month does. Comparing the previous
  // month's LAST day against minDate (and the next month's FIRST day against maxDate)
  // is the correct boundary: any later/earlier day in that month is enabled already.
  const isPrevMonthDisabled = $derived(
    minDate !== null &&
      new SvelteDate(displayDate.getFullYear(), displayDate.getMonth(), 0).getTime() <
        normalizeDate(minDate).getTime()
  );

  const isNextMonthDisabled = $derived(
    maxDate !== null &&
      new SvelteDate(displayDate.getFullYear(), displayDate.getMonth() + 1, 1).getTime() >
        normalizeDate(maxDate).getTime()
  );

  function navigateMonth(delta: number): void {
    if (delta < 0 && isPrevMonthDisabled) {
      return;
    }
    if (delta > 0 && isNextMonthDisabled) {
      return;
    }
    displayDate.setMonth(displayDate.getMonth() + delta);
    focusedDay = null;
    onmonthchange?.({ year: displayDate.getFullYear(), month: displayDate.getMonth() });
  }

  function selectDate(date: Date): void {
    if (isDateDisabled(date)) {
      return;
    }

    focusedDay = date.getDate();

    if (mode === 'single') {
      value = date;
      onselect?.({ date });
    } else {
      if (rangeStart === null || rangeEnd !== null) {
        rangeStart = date;
        rangeEnd = null;
      } else {
        const start = rangeStart;
        if (date.getTime() < normalizeDate(start).getTime()) {
          rangeEnd = start;
          rangeStart = date;
        } else if (isSameDay(date, start)) {
          rangeEnd = endOfDay(date);
        } else {
          rangeEnd = date;
        }
        onrangeselect?.({ rangeStart, rangeEnd });
      }
    }
  }

  function dateAtDay(year: number, month: number, day: number): Date {
    const date = new SvelteDate(year, month, day);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  // disabledDates can be a predicate that disables every day it's asked about, so the
  // walk is capped rather than open-ended -- ~10 years of daily steps is far past any
  // realistic disabled range but still guarantees the keyboard handler terminates
  // instead of hanging when a whole month (or more) is disabled.
  const MAX_DAY_SKIP = 3660;

  function findEnabledDate(from: Date, stepDays: number): Date | null {
    const candidate = new SvelteDate(from);
    for (let i = 0; i < MAX_DAY_SKIP; i++) {
      candidate.setDate(candidate.getDate() + stepDays);
      candidate.setHours(0, 0, 0, 0);
      if (!isDateDisabled(candidate)) {
        return candidate;
      }
    }
    return null;
  }

  // Moves the roving tab stop to `date`, crossing into a different displayed month
  // (by any number of months, since findEnabledDate can skip past several) when the
  // target lands outside the currently visible one.
  function moveFocusTo(date: Date): void {
    const changesMonth =
      date.getFullYear() !== displayDate.getFullYear() ||
      date.getMonth() !== displayDate.getMonth();
    if (changesMonth) {
      displayDate.setFullYear(date.getFullYear(), date.getMonth(), 1);
      onmonthchange?.({ year: displayDate.getFullYear(), month: displayDate.getMonth() });
    }
    focusedDay = date.getDate();
    focusDayCell();
  }

  function handleKeyDown(event: KeyboardEvent): void {
    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowLeft':
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        // Nothing is focusable in the grid (a fully disabled month with no
        // selection or today in view) -- there's nowhere to move from.
        if (tabStopDay === null) {
          break;
        }
        const stepDays =
          event.key === 'ArrowRight'
            ? 1
            : event.key === 'ArrowLeft'
              ? -1
              : event.key === 'ArrowDown'
                ? 7
                : -7;
        const target = findEnabledDate(dateAtDay(year, month, tabStopDay), stepDays);
        if (target !== null) {
          moveFocusTo(target);
        }
        break;
      }
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (tabStopDay !== null) {
          selectDate(dateAtDay(year, month, tabStopDay));
        }
        break;
    }
  }
</script>

<div
  class="calendar {classes ?? ''}"
  data-pw={testId}
  testID={testId}
  role="application"
  aria-label="Calendar"
>
  <div class="header">
    <div class="nav-button nav-prev">
      <Button
        onclick={() => navigateMonth(-1)}
        ariaLabel="Previous month"
        disabled={isPrevMonthDisabled}
      >
        {#if typeof previousMonthIcon === 'function'}
          {@render previousMonthIcon()}
        {:else}
          <!-- eslint-disable svelte/no-at-html-tags -->
          {@html chevronLeftSvg}
        {/if}
      </Button>
    </div>
    <span class="header-label" id={headerId} aria-live="polite">{headerLabel}</span>
    <div class="nav-button nav-next">
      <Button
        onclick={() => navigateMonth(1)}
        ariaLabel="Next month"
        disabled={isNextMonthDisabled}
      >
        {#if typeof nextMonthIcon === 'function'}
          {@render nextMonthIcon()}
        {:else}
          <!-- eslint-disable svelte/no-at-html-tags -->
          {@html chevronRightSvg}
        {/if}
      </Button>
    </div>
  </div>

  <!--
    A valid ARIA grid is grid > row > (columnheader | gridcell). The weekday names live
    inside the grid as the first row, and every date sits in a gridcell inside a week row.
    The rows are real boxes (display: grid), never display: contents, which browsers have
    dropped from the accessibility tree before. Each gridcell wraps the date button
    rather than replacing it: a native <button> keeps its disabled and click behaviour,
    and aria-selected / aria-disabled belong on the cell because a button supports
    neither aria-selected nor a cell-level disabled state.
  -->
  <div
    class="grid"
    bind:this={gridRef}
    tabindex={tabStopDay === null ? 0 : -1}
    role="grid"
    aria-labelledby={headerId}
    aria-multiselectable={mode === 'range' ? 'true' : null}
    onkeydown={handleKeyDown}
  >
    <div class="row day-names" role="row">
      {#each dayNames as name, i (i)}
        <div class="day-name" role="columnheader" aria-label={name.full}>{name.short}</div>
      {/each}
    </div>
    {#each weeks as week (week[0].date.getTime())}
      <div class="row week" role="row">
        {#each week as dayInfo (dayInfo.date.getTime())}
          {#if dayInfo.isCurrentMonth}
            <div
              class="cell-slot"
              role="gridcell"
              aria-selected={dayInfo.isSelected ||
              dayInfo.isRangeStart ||
              dayInfo.isRangeEnd ||
              dayInfo.isInRange
                ? 'true'
                : 'false'}
              aria-disabled={dayInfo.isDisabled ? 'true' : null}
            >
              <button
                type="button"
                class="cell"
                class:today={dayInfo.isToday}
                class:selected={dayInfo.isSelected}
                class:range-start={dayInfo.isRangeStart}
                class:range-end={dayInfo.isRangeEnd}
                class:in-range={dayInfo.isInRange}
                class:disabled={dayInfo.isDisabled}
                data-day={dayInfo.day}
                disabled={dayInfo.isDisabled}
                tabindex={tabStopDay === dayInfo.day ? 0 : -1}
                aria-label={dateLabelFormatter.format(dayInfo.date)}
                aria-current={dayInfo.isToday ? 'date' : null}
                onclick={() => selectDate(dayInfo.date)}
              >
                {dayInfo.day}
              </button>
            </div>
          {:else}
            <div
              class="cell-slot"
              role="gridcell"
              aria-disabled="true"
              aria-label={dateLabelFormatter.format(dayInfo.date)}
            >
              <span class="cell outside-month">{dayInfo.day}</span>
            </div>
          {/if}
        {/each}
      </div>
    {/each}
  </div>
</div>

<style>
  .calendar {
    font-family: var(--calendar-font-family, inherit);
    width: var(--calendar-width, 280px);
    padding: var(--calendar-padding, 16px);
    background-color: var(--calendar-background, #ffffff);
    border: var(--calendar-border, 1px solid #e0e0e0);
    border-radius: var(--calendar-border-radius, var(--radius, 4px));
    box-shadow: var(--calendar-box-shadow, none);
    box-sizing: border-box;
    user-select: none;
  }

  .header {
    display: var(--calendar-header-display, flex);
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--calendar-header-margin-bottom, 12px);
  }

  .header-label {
    font-size: var(--calendar-header-font-size, 16px);
    font-weight: var(--calendar-header-font-weight, 600);
    color: var(--calendar-header-color, #000000);
    text-transform: capitalize;
  }

  .nav-button {
    display: flex;
    align-items: center;
    justify-content: center;

    --button-width: var(--calendar-nav-button-size, 32px);
    --button-height: var(--calendar-nav-button-size, 32px);
    --button-border: none;
    --button-color: transparent;
    --button-border-radius: var(--calendar-nav-button-border-radius, var(--radius, 4px));
    --button-text-color: var(--calendar-nav-button-color, #666666);
    --button-padding: 0;
    --button-hover-color: var(--calendar-nav-button-hover-background, #f0f0f0);
  }

  /* Size the columns to the cell, not 1fr, and centre the whole grid. With 1fr
     columns the fixed-width cells sat centred inside wider tracks, leaving
     horizontal gaps between days — which broke the range highlight into
     disconnected boxes instead of one continuous pill. The weekday-name row uses
     the same track sizing as the week rows so it stays aligned with the days below.
     Each row is its own grid (a real box, so the role="row" semantics survive); the
     .grid wrapper just stacks them.

     A host that wants the grid to fill a container sets both
     --calendar-grid-columns and --calendar-cell-width: fluid columns with the
     default fixed-width cells bring those gaps back, so the cells must be told
     to fill their tracks too. */
  .grid {
    display: flex;
    flex-direction: column;
  }

  .row {
    display: grid;
    grid-template-columns: var(--calendar-grid-columns, repeat(7, var(--calendar-cell-size, 36px)));
    justify-content: center;
  }

  .day-names {
    text-align: center;
  }

  .day-name {
    font-size: var(--calendar-day-name-font-size, 12px);
    font-weight: var(--calendar-day-name-font-weight, 600);
    color: var(--calendar-day-name-color, #595959);
    padding: var(--calendar-day-name-padding, 4px 0);
  }

  /* The gap between week rows. It was `row-gap: 2px` on the single day grid; with one
     element per row it is a margin between consecutive weeks, which leaves the
     weekday-name row flush against the first week exactly as before. */
  .week + .week {
    margin-top: 2px;
  }

  .cell {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--calendar-cell-width, var(--calendar-cell-size, 36px));
    height: var(--calendar-cell-size, 36px);
    font-family: inherit;
    font-size: var(--calendar-cell-font-size, 14px);
    border-radius: var(--calendar-cell-border-radius, 50%);
    color: var(--calendar-cell-color, #000000);
    border: none;
    background: none;
    cursor: pointer;
    padding: 0;
    outline: none;
  }

  .cell:hover:not(.disabled, .outside-month, .selected, .range-start, .range-end) {
    background-color: var(--calendar-cell-hover-background, #f0f0f0);
  }

  .cell:focus-visible {
    outline: 2px solid var(--calendar-focus-ring-color, #000000);
    outline-offset: -2px;
  }

  .today {
    border: var(--calendar-today-border, 1px solid #000000);
    font-weight: var(--calendar-today-font-weight, 700);
  }

  .selected {
    background-color: var(--calendar-selected-background, #000000);
    color: var(--calendar-selected-color, #ffffff);
  }

  .range-start {
    background-color: var(--calendar-range-start-background, #000000);
    color: var(--calendar-range-start-color, #ffffff);
    border-radius: 50% 0 0 50%;
  }

  .range-end {
    background-color: var(--calendar-range-end-background, #000000);
    color: var(--calendar-range-end-color, #ffffff);
    border-radius: 0 50% 50% 0;
  }

  .range-start.range-end {
    border-radius: var(--calendar-cell-border-radius, 50%);
  }

  .in-range {
    background-color: var(--calendar-range-background, #e8e8e8);
    border-radius: 0;
  }

  /* #cccccc (1.61:1 on white) read as blank space, not as a disabled digit --
     disabled controls are contrast-exempt under WCAG 1.4.3, but the demo's own
     disabledDates run (10th-15th) is information the user must be able to read,
     not just infer. #949494 lands near the 3:1 floor WCAG 1.4.11 uses elsewhere
     for "must stay perceivable" content, while staying well short of the 4.5:1
     enabled-text weight so disabled still reads as visually recessive. */
  .disabled {
    color: var(--calendar-disabled-color, #949494);
    cursor: var(--calendar-disabled-cursor, not-allowed);
  }

  .outside-month {
    color: var(--calendar-outside-month-color, #6b7280);
    cursor: default;
  }
</style>
