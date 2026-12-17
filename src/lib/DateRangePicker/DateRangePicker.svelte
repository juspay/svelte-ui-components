<script lang="ts">
  import type {
    DateRangeCompareDraft,
    DateRangePickerProperties,
    DateRangePreset,
    TimeDisplayBoundary
  } from './properties';
  import { onDestroy, tick, untrack } from 'svelte';
  import { SvelteDate } from 'svelte/reactivity';
  import Calendar from '../Calendar/Calendar.svelte';
  import Button from '../Button/Button.svelte';
  import { focusTrapTabTarget, getFocusTrapBoundary } from '../_interaction/focus';
  import { getActiveElement } from '../_interaction/focus';
  import { registerDismissible } from '../_interaction/dismissal';
  import { findInteractive } from '../_interaction/focusable';
  import { describeField } from '../_field/description';
  import calendarSvg from '#lib/assets/calendar.svg?raw';
  import chevronDownSvg from '#lib/assets/chevron-down.svg?raw';
  import checkmarkSvg from '#lib/assets/checkmark.svg?raw';
  import chevronRightSvg from '#lib/assets/chevron-right.svg?raw';
  import {
    TIME_DISPLAY_PATTERN,
    applyTimeDisplay,
    formatTimeDisplay,
    parseDateDisplay,
    toMinutesOfDay
  } from './timeUtils';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  const clockSvg =
    '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.25 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  let {
    rangeStart = $bindable(null),
    rangeEnd = $bindable(null),
    value = $bindable(null),
    mode = 'range',
    minDate = null,
    maxDate = null,
    disabledDates = [],
    maxRangeDays = null,
    presets = null,
    presetCheckmark = false,
    showDateInputs = false,
    showTimeSelection = false,
    timeSelectionLayout = 'toggle',
    presetToggle = false,
    placeholder = 'Select date',
    dualMonth,
    timePicker,
    align = 'left',
    presetsPosition = 'side',
    responsiveLayout = false,
    compareStart = $bindable(null),
    compareEnd = $bindable(null),
    compareCalendar,
    weekStartsOn = 0,
    locale,
    testId,
    classes,
    triggerSnippet,
    triggerIcon,
    triggerGlyph,
    clearable = false,
    initialPresetLabel,
    compareTrigger,
    openCompare = $bindable(false),
    onapply: onapplyProp,
    onApply: onApplyLegacy,
    onapplysingle: onapplysingleProp,
    onApplySingle: onApplySingleLegacy,
    onapplycompare: onapplycompareProp,
    onApplyCompare: onApplyCompareLegacy,
    oncancel: oncancelProp,
    onCancel: onCancelLegacy,
    onopentoggle: onopentoggleProp,
    onOpenToggle: onOpenToggleLegacy,
    onclear: onclearProp,
    onClear: onClearLegacy
  }: DateRangePickerProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onapply = $derived(
    resolveDeprecatedProp('DateRangePicker', 'onApply', 'onapply', onApplyLegacy, onapplyProp)
  );
  const onapplysingle = $derived(
    resolveDeprecatedProp(
      'DateRangePicker',
      'onApplySingle',
      'onapplysingle',
      onApplySingleLegacy,
      onapplysingleProp
    )
  );
  const onapplycompare = $derived(
    resolveDeprecatedProp(
      'DateRangePicker',
      'onApplyCompare',
      'onapplycompare',
      onApplyCompareLegacy,
      onapplycompareProp
    )
  );
  const oncancel = $derived(
    resolveDeprecatedProp('DateRangePicker', 'onCancel', 'oncancel', onCancelLegacy, oncancelProp)
  );
  const onopentoggle = $derived(
    resolveDeprecatedProp(
      'DateRangePicker',
      'onOpenToggle',
      'onopentoggle',
      onOpenToggleLegacy,
      onopentoggleProp
    )
  );
  const onclear = $derived(
    resolveDeprecatedProp('DateRangePicker', 'onClear', 'onclear', onClearLegacy, onclearProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onapply, onapplysingle, onapplycompare, oncancel, onopentoggle, onclear);
  });

  const isDualMonth: boolean = $derived(
    typeof dualMonth === 'boolean' ? dualMonth : mode === 'range'
  );

  // A media query cannot read a custom property, so the breakpoints are literals. The
  // layout classes and the month count both follow these two queries, which keeps the
  // JS-driven layout and the CSS that styles it from disagreeing about where it flips.
  const SHEET_QUERY = '(max-width: 1023px)';
  const NARROW_QUERY = '(max-width: 688px)';

  let isWithinSheetWidth: boolean = $state(false);
  let isWithinNarrowWidth: boolean = $state(false);

  const isNarrow: boolean = $derived(responsiveLayout && isWithinNarrowWidth);
  // A single-month picker is already compact, so it only needs the sheet once it is
  // narrow; a range picker needs it as soon as two months no longer fit beside presets.
  const isSheet: boolean = $derived(
    responsiveLayout && (mode === 'range' ? isWithinSheetWidth : isWithinNarrowWidth)
  );
  const showDualMonth: boolean = $derived(isDualMonth && !isNarrow);
  const isPresetsTop: boolean = $derived(presetsPosition === 'top' || isSheet);

  // Draft state — only committed on Apply
  let draftStart: Date | null = $state(null);
  let draftEnd: Date | null = $state(null);
  let draftValue: Date | null = $state(null);
  // The compare range is a draft too. It is handed to `compareCalendar` so a consumer's calendar
  // has somewhere to write that Apply commits and Cancel discards; `compareSnapshot` is what the
  // committed range was when the session opened, which is what Cancel restores.
  const compareDraft: DateRangeCompareDraft = $state({ start: null, end: null });
  let compareSnapshot: DateRangeCompareDraft = $state({ start: null, end: null });

  // Tracks the label of the currently active preset, or null when the user
  // made a custom calendar selection (or before any selection is made).
  let selectedPresetLabel: string | null = $state(null);

  // Built-in time-of-day selection (opt-in via showTimeSelection). Display strings
  // are 12-hour ("02:30 PM"); they seed from the draft dates when the picker opens
  // and are combined back onto the committed range in handleApply. showTimeRow drives
  // the collapsible time inputs, toggled by the clock button in the date-input row.
  let startTimeDisplay: string = $state('12:00 AM');
  let endTimeDisplay: string = $state('11:59 PM');
  let showTimeRow: boolean = $state(false);

  // Typed text for the built-in date inputs (showDateInputs, range mode). The displayed
  // text is *derived* from draftStart/draftEnd — the single source of truth — so it can
  // never go stale relative to a draft change made elsewhere (preset pick, calendar
  // click, the initialPresetLabel seed effect, ...). While the user is actively editing
  // a field, its edit buffer holds the in-progress text instead (a half-typed string
  // must never reach the calendar grid or Apply's canApply check); the buffer resets to
  // null — falling back to the canonical formatted date — on every successful or
  // rejected commit, see commitTypedDate.
  let startDateEditBuffer: string | null = $state(null);
  let endDateEditBuffer: string | null = $state(null);
  const startDateInputText: string = $derived(
    startDateEditBuffer ?? (draftStart !== null ? formatDate(draftStart) : '')
  );
  const endDateInputText: string = $derived(
    endDateEditBuffer ?? (draftEnd !== null ? formatDate(draftEnd) : '')
  );

  // Inline time layout (timeSelectionLayout="inline"): the start/end time inputs
  // render beside their date inputs on the same row, always visible — no clock
  // toggle and no collapsible row. All seeding/validation/fold logic is shared
  // with the default toggle layout (it keys off showTimeSelection, not the layout).
  const isInlineTime: boolean = $derived(
    showTimeSelection && timeSelectionLayout === 'inline' && mode === 'range'
  );

  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  // Whole calendar days from one date to another, ignoring the time of day. A boundary
  // can carry a time while a clicked or typed date is midnight, and rounding the elapsed
  // time then miscounts: from 13:00, midnight of the same day rounds to a day away and
  // midnight of the next day to none. Date.UTC also keeps a daylight-saving change from
  // shortening or lengthening a day.
  function calendarDaysBetween(from: Date, to: Date): number {
    const fromDay = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
    const toDay = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
    return (toDay - fromDay) / MS_PER_DAY;
  }

  function isBaseDisabledDate(date: Date): boolean {
    if (typeof disabledDates === 'function') {
      return disabledDates(date);
    }
    return disabledDates.some((disabled) => isSameDay(disabled, date));
  }

  // When maxRangeDays is set, disable any date whose span from the in-progress
  // start would exceed the limit (inclusive of both ends), until the range is
  // completed. Falls back to the raw disabledDates otherwise. Always returns a
  // callable predicate (rather than sometimes the raw Date[]/predicate union) so
  // it can be called directly — by both the Calendar grid and dateLimitRefusal's
  // typed-date validation — without a union-type call-signature error.
  const rangeConstrainedDisabledDates = $derived.by(() => {
    const limit = maxRangeDays;
    if (limit === null) {
      return (date: Date): boolean => isBaseDisabledDate(date);
    }
    const anchor = draftStart;
    const selecting = anchor !== null && draftEnd === null;
    return (date: Date): boolean => {
      if (isBaseDisabledDate(date)) {
        return true;
      }
      if (!selecting || anchor === null) {
        return false;
      }
      const diffDays = Math.abs(calendarDaysBetween(anchor, date));
      return diffDays > limit - 1;
    };
  });

  let isOpen: boolean = $state(false);
  let panelRef: HTMLDivElement | null = $state(null);
  let triggerRef: HTMLDivElement | null = $state(null);
  // The trigger, compare trigger, and both panels are all un-portaled descendants
  // of this one root, so it alone is the dismissible layer's "inside" boundary --
  // see the registration effect below.
  let drpRootEl: HTMLDivElement | null = $state(null);
  // The panel anchors below the trigger by default. When the trigger sits low in
  // the viewport there is no room for it there, and because the panel is
  // position:absolute (not portaled, not fixed) it simply extends past the fold
  // and the lower weeks become unreachable without scrolling whatever container
  // it happens to live in. Flipping it above the trigger keeps it on screen.
  let opensUpward: boolean = $state(false);
  let comparePanelRef: HTMLDivElement | null = $state(null);
  let compareTriggerRef: HTMLDivElement | null = $state(null);
  // Stores the element that opened the compare panel so focus can be restored on close.
  let compareFocusReturnEl: HTMLElement | null = null;
  // Same bookkeeping for the main panel — both panels declare aria-modal="true", so both
  // need to return focus to whatever opened them once they close.
  let panelFocusReturnEl: HTMLElement | null = null;

  // Tracks the active preset label for the trigger display (seeded from initialPresetLabel on mount)
  const resolvedInitialPresetLabel: string | null = untrack(() => {
    if (
      typeof initialPresetLabel === 'string' &&
      initialPresetLabel !== '' &&
      presets !== null &&
      presets.length > 0
    ) {
      const matched = presets.find((preset) => preset.label === initialPresetLabel);
      return matched ? matched.label : null;
    }
    return null;
  });

  let activePresetLabel: string | null = $state(resolvedInitialPresetLabel);

  // The preset whose range is currently committed (seeded from initialPresetLabel,
  // updated on every Apply). Unlike activePresetLabel — which is cleared the moment
  // the user interacts so the trigger can fall back to a date range — this survives
  // the open/apply cycle so re-opening the picker re-highlights the committed preset
  // by label instead of date-matching (which lights up every same-day preset at once).
  let committedPresetLabel: string | null = $state(resolvedInitialPresetLabel);

  // Seed draft from initialPresetLabel whenever presets become available so
  // the calendar shows the preset's date selection when the picker is first
  // opened — even if presets arrive asynchronously after initial render.
  // The draftStart/draftEnd/draftValue guards prevent re-seeding once the
  // user has made a custom selection.
  $effect.pre(() => {
    if (
      resolvedInitialPresetLabel !== null &&
      presets !== null &&
      draftStart === null &&
      draftEnd === null &&
      draftValue === null
    ) {
      const matchedPreset = presets.find((p) => p.label === resolvedInitialPresetLabel) ?? null;
      if (matchedPreset !== null) {
        const { start, end } = matchedPreset.getValue();
        if (mode === 'single') {
          draftValue = start;
        } else {
          draftStart = start;
          draftEnd = end;
        }
      }
    }
  });

  const now = new SvelteDate();

  // Dual-month navigation: track the year+month of the left calendar
  let leftYear: number = $state(now.getFullYear());
  let leftMonth: number = $state(now.getMonth());

  // A key counter — incrementing forces Calendar to re-mount with new initialMonth
  let calendarKey: number = $state(0);

  const leftInitialMonth: Date = $derived(new SvelteDate(leftYear, leftMonth, 1));
  const rightInitialMonth: Date = $derived(new SvelteDate(leftYear, leftMonth + 1, 1));

  // Right calendar header label (derived from leftInitialMonth)
  const rightMonthLabel: string = $derived(
    rightInitialMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  );
  const leftMonthLabel: string = $derived(
    leftInitialMonth.toLocaleDateString(locale, { month: 'long', year: 'numeric' })
  );

  function formatDate(d: Date): string {
    return d.toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  const isStartTimeValid: boolean = $derived(TIME_DISPLAY_PATTERN.test(startTimeDisplay.trim()));
  const isEndTimeValid: boolean = $derived(TIME_DISPLAY_PATTERN.test(endTimeDisplay.trim()));
  // Apply is blocked while a time is malformed, or while both ends fall on the same
  // calendar day and the start time is after the end time. Different days are fine.
  const isTimeRangeValid: boolean = $derived.by(() => {
    if (!showTimeSelection) {
      return true;
    }
    if (!isStartTimeValid || !isEndTimeValid) {
      return false;
    }
    if (draftStart === null || draftEnd === null || !isSameDay(draftStart, draftEnd)) {
      return true;
    }
    const startMinutes = toMinutesOfDay(startTimeDisplay);
    const endMinutes = toMinutesOfDay(endTimeDisplay);
    return startMinutes === null || endMinutes === null || startMinutes <= endMinutes;
  });

  const triggerLabel: string = $derived.by(() => {
    // If an initial preset label is active (seeded on mount, not yet overridden), show it
    if (activePresetLabel !== null) {
      return activePresetLabel;
    }
    if (mode === 'single') {
      return value !== null ? formatDate(value) : placeholder;
    }
    if (rangeStart !== null && rangeEnd !== null) {
      return `${formatDate(rangeStart)} – ${formatDate(rangeEnd)}`;
    }
    if (rangeStart !== null) {
      return `${formatDate(rangeStart)} – ...`;
    }
    return placeholder;
  });

  const compareTriggerLabel: string = $derived.by(() => {
    if (compareStart !== null && compareEnd !== null) {
      return `${formatDate(compareStart)} – ${formatDate(compareEnd)}`;
    }
    return placeholder;
  });

  // Shared focus-trap plumbing for both aria-modal="true" panels (main and compare).
  // Originally written once, inline, for the compare panel only, then reimplemented
  // a third time for the main panel; both now delegate to the same module Modal and
  // Sheet use (src/lib/_interaction/focus.ts) instead of carrying their own copy.

  // Moves focus to the first focusable descendant of an open panel, so a keyboard user
  // lands inside the modal content instead of on whatever was focused before it opened.
  // Uses the boundary directly rather than focusEntryPoint's container fallback: this
  // panel has never focused itself when empty, and preserving that (unlikely, since a
  // dialog with no focusable content isn't a case this component has) is simpler than
  // auditing whether the fallback is safe everywhere this is called.
  function focusFirstElement(panelNode: HTMLElement | null): void {
    const { first } = getFocusTrapBoundary(panelNode);
    first?.focus();
  }

  // Keeps Tab/Shift+Tab cycling within an open panel — required by aria-modal="true":
  // focus must never leave the panel via keyboard until it closes.
  function trapFocus(panelNode: HTMLElement | null, event: KeyboardEvent): void {
    if (event.key !== 'Tab') {
      return;
    }
    const target = focusTrapTabTarget({
      container: panelNode,
      activeElement: getActiveElement(panelNode),
      shiftKey: event.shiftKey
    });
    if (target !== null) {
      event.preventDefault();
      target.focus();
    }
  }

  const sameInstant = (a: Date | null, b: Date | null): boolean =>
    (a === null ? null : a.getTime()) === (b === null ? null : b.getTime());

  // The compare calendar lives in the main panel unless a standalone `compareTrigger` gives it
  // its own panel and its own Apply/Cancel.
  const compareInMain: boolean = $derived(
    typeof compareCalendar === 'function' && typeof compareTrigger !== 'function'
  );

  function seedCompareSession(): void {
    compareSnapshot = { start: compareStart, end: compareEnd };
    compareDraft.start = compareStart;
    compareDraft.end = compareEnd;
  }

  // What Apply commits. A calendar bound to `compareDraft` edits the draft. A calendar bound
  // straight to `compareStart`/`compareEnd` (how this component's docs wired it before the draft
  // was exposed) edits the committed values in place and leaves the draft at its seed; Apply used
  // to write that stale seed back over the pick, and could not be pressed at all on first use.
  const pendingCompare = $derived.by(() => {
    const edited =
      !sameInstant(compareDraft.start, compareSnapshot.start) ||
      !sameInstant(compareDraft.end, compareSnapshot.end);
    return edited
      ? { start: compareDraft.start, end: compareDraft.end }
      : { start: compareStart, end: compareEnd };
  });
  const canApplyCompare: boolean = $derived(
    pendingCompare.start !== null && pendingCompare.end !== null
  );

  function commitCompare(): void {
    const { start, end } = pendingCompare;
    if (start === null || end === null) {
      return;
    }
    compareStart = start;
    compareEnd = end;
    onapplycompare?.({ compareStart: start, compareEnd: end, presetLabel: selectedPresetLabel });
  }

  // Cancel, Escape and an outside press all land here: whatever the session did to the draft or
  // to the committed range goes back to what it was when the session opened.
  function discardCompare(): void {
    if (!sameInstant(compareStart, compareSnapshot.start)) {
      compareStart = compareSnapshot.start;
    }
    if (!sameInstant(compareEnd, compareSnapshot.end)) {
      compareEnd = compareSnapshot.end;
    }
    compareDraft.start = compareSnapshot.start;
    compareDraft.end = compareSnapshot.end;
  }

  function abandonPicker(): void {
    if (compareInMain) {
      discardCompare();
    }
    closePicker();
  }

  function openPicker(): void {
    // Pointer activation need not focus a button in WebKit. Return to the
    // invoking control, not an unrelated previously focused field or body.
    panelFocusReturnEl = triggerRef ? findInteractive(triggerRef) : null;
    // Seed draft from current committed values
    draftStart = rangeStart;
    draftEnd = rangeEnd;
    draftValue = value;
    if (compareInMain) {
      seedCompareSession();
    }

    // Re-seed the session from the committed preset so the sidebar re-highlights it
    // by label. A direct calendar click later clears this, reverting to date matching.
    selectedPresetLabel = committedPresetLabel;

    // Discard any in-progress typed text from a previous session — the date-input
    // display text is derived from draftStart/draftEnd above, so it already reflects
    // whatever draft this open seeds (including a later re-seed from initialPresetLabel,
    // which runs in an $effect.pre after this synchronous assignment).
    startDateEditBuffer = null;
    endDateEditBuffer = null;

    // Seed the time inputs from the committed range's time-of-day, and collapse the
    // time row so each open starts from the date view.
    if (showTimeSelection) {
      startTimeDisplay = draftStart !== null ? formatTimeDisplay(draftStart) : '12:00 AM';
      endTimeDisplay = draftEnd !== null ? formatTimeDisplay(draftEnd) : '11:59 PM';
      showTimeRow = false;
    }

    // Navigate left calendar so it shows the committed start month (or today)
    const anchor = rangeStart !== null ? rangeStart : value !== null ? value : now;
    leftYear = anchor.getFullYear();
    leftMonth = anchor.getMonth();
    calendarKey++;

    isOpen = true;
    onopentoggle?.({ open: true });
    tick().then(() => focusFirstElement(panelRef));
  }

  function closePicker(): void {
    isOpen = false;
    opensUpward = false;
    onopentoggle?.({ open: false });
    const returnEl = panelFocusReturnEl;
    panelFocusReturnEl = null;
    tick().then(() => {
      returnEl?.focus();
    });
  }

  /**
   * Decide which side of the trigger the panel should open on, by measuring
   * rather than guessing: flip up only when the panel genuinely does not fit
   * below AND fits better above. A panel that overflows in both directions
   * stays below, where its first weeks are at least readable.
   */
  function positionPanel(panelNode: HTMLDivElement | null = panelRef): void {
    if (panelNode === null || triggerRef === null || typeof window === 'undefined') {
      return;
    }
    // A sheet is pinned to the viewport rather than to the trigger, so there is no
    // side of the trigger to flip to.
    if (isSheet) {
      opensUpward = false;
      return;
    }
    const trigger = triggerRef.getBoundingClientRect();
    const panelHeight = panelNode.offsetHeight;
    const offset = 6;
    const roomBelow = window.innerHeight - trigger.bottom - offset;
    const roomAbove = trigger.top - offset;
    opensUpward = panelHeight > roomBelow && roomAbove > roomBelow;
  }

  function positionPanelWhileMounted(panelNode: HTMLDivElement): { destroy: () => void } {
    const updatePanelPosition = () => positionPanel(panelNode);
    updatePanelPosition();
    tick().then(updatePanelPosition);
    window.addEventListener('resize', updatePanelPosition);
    // Scrolling moves the trigger relative to the viewport, so the side that had
    // room when the panel opened may not have it a moment later.
    window.addEventListener('scroll', updatePanelPosition, true);
    return {
      destroy: () => {
        window.removeEventListener('resize', updatePanelPosition);
        window.removeEventListener('scroll', updatePanelPosition, true);
      }
    };
  }

  // Reads and subscribes only while responsiveLayout is on, so a picker that never asks
  // for the layout never touches matchMedia. Every access is guarded: matchMedia is
  // absent during SSR and in jsdom, and a partial stand-in can lack addEventListener;
  // in both cases the unconfined layout is the right answer.
  function trackViewportQuery(query: string, apply: (matches: boolean) => void): () => void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return () => {};
    }
    const mediaQueryList: MediaQueryList | null = window.matchMedia(query) ?? null;
    if (mediaQueryList === null) {
      return () => {};
    }
    apply(mediaQueryList.matches === true);
    if (typeof mediaQueryList.addEventListener !== 'function') {
      return () => {};
    }
    const handleChange = (event: MediaQueryListEvent): void => {
      // A flip can destroy the focused calendar day (two months become one), which
      // drops focus to the body and leaves the panel's Tab trap with nothing to catch.
      const hadFocusInPanel = panelRef !== null && panelRef.contains(getActiveElement(panelRef));
      apply(event.matches);
      tick().then(() => {
        // The panel changes between anchored and fixed with the layout, so the
        // above/below decision made for the old layout no longer holds.
        positionPanel();
        if (
          hadFocusInPanel &&
          panelRef !== null &&
          !panelRef.contains(getActiveElement(panelRef))
        ) {
          focusFirstElement(panelRef);
        }
      });
    };
    mediaQueryList.addEventListener('change', handleChange);
    return () => mediaQueryList.removeEventListener('change', handleChange);
  }

  function followViewportWhileEnabled(
    _node: HTMLElement,
    enabled: boolean
  ): { update: (nextEnabled: boolean) => void; destroy: () => void } {
    let stopTracking: () => void = () => {};
    const sync = (shouldFollow: boolean): void => {
      stopTracking();
      stopTracking = () => {};
      if (!shouldFollow) {
        return;
      }
      const stopSheetQuery = trackViewportQuery(SHEET_QUERY, (matches) => {
        isWithinSheetWidth = matches;
      });
      const stopNarrowQuery = trackViewportQuery(NARROW_QUERY, (matches) => {
        isWithinNarrowWidth = matches;
      });
      stopTracking = () => {
        stopSheetQuery();
        stopNarrowQuery();
      };
    };
    sync(enabled);
    return { update: sync, destroy: () => sync(false) };
  }

  // The trigger toggles: clicking it while the panel is already open dismisses
  // the picker instead of re-opening it onto itself. The open-only handler left
  // a second click feeling dead — the panel could only be closed by clicking away.
  function togglePicker(): void {
    if (isOpen) {
      abandonPicker();
    } else {
      openPicker();
    }
  }

  function openComparePicker(): void {
    compareFocusReturnEl = compareTriggerRef ? findInteractive(compareTriggerRef) : null;
    seedCompareSession();
    openCompare = true;
    tick().then(() => focusFirstElement(comparePanelRef));
  }

  function closeComparePicker(): void {
    openCompare = false;
    const returnEl = compareFocusReturnEl;
    compareFocusReturnEl = null;
    tick().then(() => {
      returnEl?.focus();
    });
  }

  function handleApplyCompare(): void {
    commitCompare();
    closeComparePicker();
  }

  function handleCancelCompare(): void {
    discardCompare();
    closeComparePicker();
  }

  function navigateDualMonths(delta: number): void {
    const next = new SvelteDate(leftYear, leftMonth + delta, 1);
    leftYear = next.getFullYear();
    leftMonth = next.getMonth();
    calendarKey++;
  }

  function handleApply(): void {
    if (mode === 'range') {
      commitTypedDate('start');
      commitTypedDate('end');
    }
    if (!canApply) {
      return;
    }
    // Once the user explicitly applies, clear the initial-preset display label
    activePresetLabel = null;
    if (mode === 'range') {
      if (draftStart !== null && draftEnd !== null) {
        // Fold the time-of-day inputs onto the committed dates when time selection is on.
        const appliedStart = showTimeSelection
          ? (applyTimeDisplay(draftStart, startTimeDisplay, 'start') ?? draftStart)
          : draftStart;
        const appliedEnd = showTimeSelection
          ? (applyTimeDisplay(draftEnd, endTimeDisplay, 'end') ?? draftEnd)
          : draftEnd;
        rangeStart = appliedStart;
        rangeEnd = appliedEnd;
        committedPresetLabel = selectedPresetLabel;
        onapply?.({
          rangeStart: appliedStart,
          rangeEnd: appliedEnd,
          presetLabel: selectedPresetLabel
        });
      }
      if (typeof compareCalendar === 'function') {
        commitCompare();
      }
    } else {
      if (draftValue !== null) {
        value = draftValue;
        committedPresetLabel = selectedPresetLabel;
        onapplysingle?.({ date: draftValue, presetLabel: selectedPresetLabel });
      }
    }
    closePicker();
  }

  function handleClear(): void {
    value = null;
    draftValue = null;
    committedPresetLabel = null;
    onclear?.();
    closePicker();
  }

  function handleCancel(): void {
    oncancel?.();
    abandonPicker();
  }

  function handlePreset(preset: DateRangePreset): void {
    // presetToggle: clicking the already-selected preset deselects it and reverts the
    // draft to the committed selection (mirrors openPicker). Lets a toggle-style preset
    // such as "No Comparison" be switched back off without having to pick a calendar
    // date, instead of being a one-way radio choice.
    if (presetToggle && selectedPresetLabel === preset.label) {
      draftStart = rangeStart;
      draftEnd = rangeEnd;
      draftValue = value;
      selectedPresetLabel = committedPresetLabel;
      startDateEditBuffer = null;
      endDateEditBuffer = null;
      const anchor = rangeStart !== null ? rangeStart : value !== null ? value : now;
      leftYear = anchor.getFullYear();
      leftMonth = anchor.getMonth();
      calendarKey++;
      return;
    }
    // User explicitly picked a preset — clear the initial-preset display label
    activePresetLabel = null;
    const { start, end } = preset.getValue();
    selectedPresetLabel = preset.label;
    if (mode === 'range') {
      draftStart = start;
      draftEnd = end;
      // Discard any in-progress typed text — the date-input display text is derived
      // from draftStart/draftEnd, so it already reflects the preset's own start/end.
      startDateEditBuffer = null;
      endDateEditBuffer = null;
      // Reseed the time-of-day inputs from the preset's own start/end so a
      // time-bearing preset (e.g. "Last 30 minutes" / "Last 12 Hours") is not
      // silently overwritten by a stale display string in handleApply's
      // applyTimeDisplay. Without this, the committed range snaps back to the
      // previous display time (often 12:00 AM) instead of the preset's window.
      if (showTimeSelection) {
        startTimeDisplay = formatTimeDisplay(start);
        endTimeDisplay = formatTimeDisplay(end);
      }
      // Navigate left calendar to show the preset's start month
      leftYear = start.getFullYear();
      leftMonth = start.getMonth();
      calendarKey++;
    } else {
      draftValue = start;
    }
  }

  function handleRangeSelect(event: { rangeStart: Date; rangeEnd: Date }): void {
    draftStart = event.rangeStart;
    draftEnd = event.rangeEnd;
    // A direct calendar click is not a preset selection.
    selectedPresetLabel = null;
    // Discard any in-progress typed text in favor of the calendar's own selection.
    startDateEditBuffer = null;
    endDateEditBuffer = null;
    if (showTimeSelection) {
      startTimeDisplay = '12:00 AM';
      endTimeDisplay = isSameDay(event.rangeEnd, now) ? formatTimeDisplay(now) : '11:59 PM';
    }
  }

  function handleSingleSelect(event: { date: Date }): void {
    draftValue = event.date;
    // A direct calendar click is not a preset selection.
    selectedPresetLabel = null;
  }

  // Why a typed date can never be selected, whatever the other boundary is: it sits
  // outside minDate/maxDate, is disabled, or (while a range is mid-selection) would
  // stretch the open range past maxRangeDays. A typed date must never commit somewhere
  // the calendar grid would have refused to let the user click, so this uses
  // rangeConstrainedDisabledDates, not just the raw disabledDates.
  function dateLimitRefusal(date: Date): 'outside-limits' | 'too-long' | null {
    if (minDate !== null) {
      const normalizedMinDate = new SvelteDate(
        minDate.getFullYear(),
        minDate.getMonth(),
        minDate.getDate()
      );
      if (date.getTime() < normalizedMinDate.getTime()) {
        return 'outside-limits';
      }
    }
    if (maxDate !== null) {
      const normalizedMaxDate = new SvelteDate(
        maxDate.getFullYear(),
        maxDate.getMonth(),
        maxDate.getDate()
      );
      if (date.getTime() > normalizedMaxDate.getTime()) {
        return 'outside-limits';
      }
    }
    if (isBaseDisabledDate(date)) {
      return 'outside-limits';
    }
    return rangeConstrainedDisabledDates(date) ? 'too-long' : null;
  }

  type TypedDateRefusal = 'unreadable' | 'outside-limits' | 'too-long' | 'crosses-boundary';
  type TypedDateOutcome =
    | { kind: 'accept' }
    | { kind: 'restart' }
    | { kind: 'refuse'; reason: TypedDateRefusal };

  // The single rule for a typed date, shared by the live invalid-border feedback and
  // by commitTypedDate (one predicate, so the border can never stay clean for a date
  // that commit then silently rejects). Three outcomes:
  //   refuse  - the date can never be selected (limits), or it crosses the other
  //             boundary, or it would make an end date more than maxRangeDays after the
  //             start. Each carries its own reason so the message can say which;
  //   restart - a typed *start* that is fine on its own and is blocked only because the
  //             range it would make with the current end is longer than maxRangeDays.
  //             That is how a short range far in the past is typed from a Today range:
  //             the selection starts again from the typed date, as a calendar click on
  //             a finished range does, and the end is typed next. The cap still holds,
  //             because the end is then checked against the new start;
  //   accept  - the date fits with the other boundary as it is.
  // The span rule against an already-complete range is not covered by
  // rangeConstrainedDisabledDates, which only applies while `selecting` is true.
  function typedDateOutcome(boundary: TimeDisplayBoundary, candidate: Date): TypedDateOutcome {
    const limitRefusal = dateLimitRefusal(candidate);
    if (limitRefusal !== null) {
      return { kind: 'refuse', reason: limitRefusal };
    }
    const otherBoundaryDate = boundary === 'start' ? draftEnd : draftStart;
    if (otherBoundaryDate === null) {
      return { kind: 'accept' };
    }
    // A typed date has no time of day, so a same-day range with times (an hour preset,
    // 06:00 to 18:00) parses its end to midnight, before the start. With the time inputs
    // showing, isTimeRangeValid already keeps a same-day start time at or before the end
    // time, so the date only crosses the other boundary when it is a different day.
    // Without them the draft's own time is the only one there is, so it is compared too.
    const isSameDayWithTimeInputs = showTimeSelection && isSameDay(candidate, otherBoundaryDate);
    const crossesOtherBoundary =
      !isSameDayWithTimeInputs &&
      (boundary === 'start'
        ? candidate.getTime() > otherBoundaryDate.getTime()
        : candidate.getTime() < otherBoundaryDate.getTime());
    if (crossesOtherBoundary) {
      return { kind: 'refuse', reason: 'crosses-boundary' };
    }
    if (
      maxRangeDays !== null &&
      Math.abs(calendarDaysBetween(otherBoundaryDate, candidate)) + 1 > maxRangeDays
    ) {
      return boundary === 'start' ? { kind: 'restart' } : { kind: 'refuse', reason: 'too-long' };
    }
    return { kind: 'accept' };
  }

  function typedDateRefusal(
    boundary: TimeDisplayBoundary,
    editBuffer: string | null
  ): TypedDateRefusal | null {
    if (editBuffer === null) {
      return null;
    }
    const parsedDate = parseDateDisplay(editBuffer);
    if (parsedDate === null) {
      return 'unreadable';
    }
    const outcome = typedDateOutcome(boundary, parsedDate);
    return outcome.kind === 'refuse' ? outcome.reason : null;
  }

  // Validate pending edits. The formatted display of a committed date can omit
  // its time, so reparsing that display could invalidate an otherwise valid range.
  const startDateRefusal: TypedDateRefusal | null = $derived(
    typedDateRefusal('start', startDateEditBuffer)
  );
  const endDateRefusal: TypedDateRefusal | null = $derived(
    typedDateRefusal('end', endDateEditBuffer)
  );
  const isStartDateValid: boolean = $derived(startDateRefusal === null);
  const isEndDateValid: boolean = $derived(endDateRefusal === null);

  /* These four flags already drove `aria-invalid`, and nothing else. A
     control that announces it is invalid while linking nothing that says why
     tells a screen-reader user only that they are stuck. Each field now names
     the message that explains it, and the message is rendered only while the
     field is actually invalid so the reference never dangles.

     The two layout branches below (`isInlineTime` and its `{:else}`) are
     mutually exclusive, so the same four ids are never in the document twice. */
  const drpFieldUid = $props.id();
  const triggerId = `${drpFieldUid}-trigger`;
  const compareTriggerId = `${drpFieldUid}-compare-trigger`;
  const DATE_HINT = 'Enter a date this picker accepts, like 12 Mar 2025.';
  const TIME_HINT = 'Enter a time like 12:00 AM.';
  // One message per refusal reason, so the text says why the date was refused instead
  // of calling a readable date unreadable.
  function dateRefusalMessage(boundary: TimeDisplayBoundary, reason: TypedDateRefusal): string {
    switch (reason) {
      case 'outside-limits':
        return 'That date is outside the dates this picker allows.';
      case 'too-long':
        return maxRangeDays === null
          ? DATE_HINT
          : `Range can be at most ${maxRangeDays} ${maxRangeDays === 1 ? 'day' : 'days'}.`;
      case 'crosses-boundary':
        return boundary === 'start'
          ? 'Start must be on or before the end date.'
          : 'End must be on or after the start date.';
      case 'unreadable':
        return DATE_HINT;
    }
  }
  const startDateError: string = $derived(
    startDateRefusal === null ? DATE_HINT : dateRefusalMessage('start', startDateRefusal)
  );
  const endDateError: string = $derived(
    endDateRefusal === null ? DATE_HINT : dateRefusalMessage('end', endDateRefusal)
  );
  const startDateField = $derived(
    describeField(`${drpFieldUid}-start-date`, {
      error: startDateRefusal === null ? null : startDateError
    })
  );
  const startTimeField = $derived(
    describeField(`${drpFieldUid}-start-time`, { error: isStartTimeValid ? null : TIME_HINT })
  );
  const endDateField = $derived(
    describeField(`${drpFieldUid}-end-date`, {
      error: endDateRefusal === null ? null : endDateError
    })
  );
  const endTimeField = $derived(
    describeField(`${drpFieldUid}-end-time`, { error: isEndTimeValid ? null : TIME_HINT })
  );

  // True when date's month is already one of the two visible calendar months (or the
  // single visible month outside dual-month mode) — used to avoid an unnecessary
  // re-navigation/remount when a typed date is already on screen.
  function isMonthVisible(date: Date): boolean {
    const isLeftMonthVisible = date.getFullYear() === leftYear && date.getMonth() === leftMonth;
    if (!showDualMonth) {
      return isLeftMonthVisible;
    }
    const rightMonth = new SvelteDate(leftYear, leftMonth + 1, 1);
    const isRightMonthVisible =
      date.getFullYear() === rightMonth.getFullYear() && date.getMonth() === rightMonth.getMonth();
    return isLeftMonthVisible || isRightMonthVisible;
  }

  // The single-month Calendar navigates itself, so its month is mirrored back here:
  // isMonthVisible and every later remount seed from leftYear/leftMonth.
  function handleSingleMonthChange(event: { year: number; month: number }): void {
    leftYear = event.year;
    leftMonth = event.month;
  }

  function navigateCalendarTo(date: Date): void {
    if (isMonthVisible(date)) {
      return;
    }
    leftYear = date.getFullYear();
    leftMonth = date.getMonth();
    calendarKey++;
  }

  // Normalize the display after a successful typed commit.
  function clearDateEditBuffer(boundary: TimeDisplayBoundary): void {
    if (boundary === 'start') {
      startDateEditBuffer = null;
    } else {
      endDateEditBuffer = null;
    }
  }

  // Record the in-progress typed text for one date-input boundary as the user types.
  function handleDateInputChange(event: Event, boundary: TimeDisplayBoundary): void {
    if (!(event.currentTarget instanceof HTMLInputElement)) {
      return;
    }
    if (boundary === 'start') {
      startDateEditBuffer = event.currentTarget.value;
    } else {
      endDateEditBuffer = event.currentTarget.value;
    }
  }

  // Parse and commit the typed text for one date-input boundary (called on blur and on
  // Enter). Invalid text (unparseable, outside minDate/maxDate, disabled, exceeding
  // maxRangeDays, or crossing the other boundary) stays visible for correction,
  // while draftStart/draftEnd retain their last accepted dates. A no-op
  // when the field was never edited (buffer already null — nothing to commit).
  function commitTypedDate(boundary: TimeDisplayBoundary): void {
    const editBuffer = boundary === 'start' ? startDateEditBuffer : endDateEditBuffer;
    if (editBuffer === null) {
      return;
    }
    const parsedDate = parseDateDisplay(editBuffer);
    if (parsedDate === null) {
      return;
    }
    const outcome = typedDateOutcome(boundary, parsedDate);

    if (outcome.kind === 'refuse') {
      return;
    }

    if (outcome.kind === 'restart') {
      // A typed start further back than maxRangeDays allows from the current end: start
      // the selection again from it, as a calendar click on a finished range would.
      draftStart = parsedDate;
      draftEnd = parsedDate;
      startDateEditBuffer = null;
      endDateEditBuffer = null;
      if (showTimeSelection) {
        startTimeDisplay = '12:00 AM';
        endTimeDisplay = isSameDay(parsedDate, now) ? formatTimeDisplay(now) : '11:59 PM';
      }
    } else {
      if (boundary === 'start') {
        draftStart = parsedDate;
      } else {
        draftEnd = parsedDate;
      }
      clearDateEditBuffer(boundary);
    }
    // A typed date is a custom selection, same as a direct calendar click.
    selectedPresetLabel = null;
    navigateCalendarTo(parsedDate);
  }

  function handleDateInputKeyDown(event: KeyboardEvent, boundary: TimeDisplayBoundary): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      commitTypedDate(boundary);
    }
  }

  /* Escape closes the compare panel first, matching the original priority: with
     both surfaces open, compare is the one the user opened most recently (it can
     only ever open while the main panel already is), so it is the one Escape
     should answer. Unlike outside-press below, this goes through handleCancel /
     handleCancelCompare rather than closePicker / closeComparePicker directly --
     preserving the original's asymmetry where Escape fires `oncancel` and an
     outside click does not. */
  function handleDismissEscape(): void {
    if (openCompare) {
      handleCancelCompare();
    } else if (isOpen) {
      handleCancel();
    }
  }

  /* Two independent ifs, not else-if: the original closed whichever of the two
     surfaces the click landed outside of, and a press outside drp-root is
     outside both at once. */
  function handleDismissOutside(): void {
    if (isOpen) {
      abandonPicker();
    }
    if (openCompare) {
      discardCompare();
      closeComparePicker();
    }
  }

  let releaseDismissible: (() => void) | null = null;

  /* Main panel and compare panel are two separately-toggleable surfaces sharing
     one un-portaled root (drp-root), so a single registration -- rather than one
     per panel -- reproduces the original four-way "clicked inside any of the two
     triggers or two panels" boundary check in one go, while handleDismissEscape /
     handleDismissOutside above keep their original mutual precedence.
     registerDismissible has no notion of "this layer's boundary changed shape,
     keep the same slot" -- release+register is the only way to update it, and
     that always re-adds at the top of the stack. Guarding on an actual
     unregistered->registered (or reverse) transition, rather than registering
     fresh on every read of isOpen/openCompare, matters because opening the
     compare panel while the main panel is already open reads openCompare without
     isOpen changing -- naively re-registering there would pop this layer and
     push it back on top, wrongly promoting it above an unrelated layer (e.g. a
     Modal) that opened in between and should stay topmost. $effect is the
     sanctioned reactive escape hatch here, as elsewhere in this library, for
     reacting to a boolean that two independent, bindable pieces of state
     jointly drive. */
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const shouldBeRegistered = isOpen || openCompare;
    if (shouldBeRegistered && releaseDismissible === null) {
      releaseDismissible = registerDismissible({
        element: () => drpRootEl,
        onEscape: handleDismissEscape,
        onOutside: handleDismissOutside
      });
    } else if (!shouldBeRegistered && releaseDismissible !== null) {
      releaseDismissible();
      releaseDismissible = null;
    }
  });

  // Safety net for unmounting while still open — the effect above only reacts to
  // isOpen/openCompare transitions, not to the component going away mid-open.
  onDestroy(() => {
    releaseDismissible?.();
    releaseDismissible = null;
  });

  const canApply: boolean = $derived.by(() => {
    if (mode === 'range') {
      return (
        draftStart !== null &&
        draftEnd !== null &&
        isTimeRangeValid &&
        isStartDateValid &&
        isEndDateValid
      );
    }
    return draftValue !== null;
  });

  function isPresetActive(preset: DateRangePreset): boolean {
    // When an initial preset label is active and the user hasn't picked anything yet,
    // highlight the matching preset in the sidebar by label match
    if (
      activePresetLabel !== null &&
      draftStart === null &&
      draftEnd === null &&
      draftValue === null
    ) {
      return preset.label === activePresetLabel;
    }
    // A preset was explicitly chosen this session — match it by label, not by date.
    // Several presets can share a calendar day (e.g. "Today", "Last 30 minutes" and
    // "Last 12 hours" all start today), so same-day matching would light up all of
    // them at once. selectedPresetLabel is cleared on a direct calendar click, so the
    // date-based fallbacks below still drive highlighting for manual selections.
    if (selectedPresetLabel !== null) {
      return preset.label === selectedPresetLabel;
    }
    if (mode === 'single') {
      if (draftValue === null) {
        return false;
      }
      const { start } = preset.getValue();
      return isSameDay(draftValue, start);
    }
    if (draftStart === null || draftEnd === null) {
      return false;
    }
    const { start, end } = preset.getValue();
    return isSameDay(draftStart, start) && isSameDay(draftEnd, end);
  }

  function isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }
</script>

{#snippet drpFieldError(id: string, show: boolean, message: string)}
  {#if show}
    <span {id} class="drp-field-error" role="alert">{message}</span>
  {/if}
{/snippet}

<div
  class="drp-root {classes ?? ''}"
  bind:this={drpRootEl}
  use:followViewportWhileEnabled={responsiveLayout}
  data-pw={testId}
  testID={testId}
>
  <!-- Trigger wrapper — bind:this here for panel positioning and focus-return -->
  <div bind:this={triggerRef} class="drp-trigger-wrapper">
    <!-- Name the button from its rendered label (including consumer snippets) followed by its
         own action label. The self-reference keeps an icon-only trigger named as well. -->
    <Button
      nativeAttrs={{ id: triggerId, 'aria-labelledby': `${triggerId}-label ${triggerId}` }}
      ariaExpanded={isOpen}
      ariaHaspopup="dialog"
      onclick={togglePicker}
      ariaLabel={isOpen ? 'Close date picker' : 'Open date picker'}
      classes="drp-trigger {isOpen ? 'drp-trigger-open' : ''}"
      {...typeof testId === 'string' ? { testId: `${testId}-trigger` } : {}}
    >
      {#if typeof triggerSnippet === 'function'}
        <span id={`${triggerId}-label`} class="drp-snippet-label">
          {@render triggerSnippet(triggerLabel)}
        </span>
      {:else}
        <span id={`${triggerId}-label`} class="drp-trigger-label">{triggerLabel}</span>
        <span class="drp-trigger-icon" aria-hidden="true">
          {#if typeof triggerIcon === 'function'}
            {@render triggerIcon()}
          {:else}
            <!-- eslint-disable svelte/no-at-html-tags -->
            {@html triggerGlyph === 'calendar' ? calendarSvg : chevronDownSvg}
          {/if}
        </span>
      {/if}
    </Button>
  </div>

  <!-- Compare trigger wrapper (standalone): position:relative so the compare panel
       anchors below this trigger rather than the drp-root corner. -->
  {#if typeof compareTrigger === 'function'}
    <div bind:this={compareTriggerRef} class="drp-compare-trigger-wrapper">
      <Button
        nativeAttrs={{
          id: compareTriggerId,
          'aria-labelledby': `${compareTriggerId}-label ${compareTriggerId}`
        }}
        ariaExpanded={openCompare}
        ariaHaspopup="dialog"
        onclick={openComparePicker}
        ariaLabel="Open compare period picker"
        classes="drp-compare-trigger {openCompare ? 'drp-compare-trigger-open' : ''}"
      >
        <span id={`${compareTriggerId}-label`} class="drp-snippet-label">
          {@render compareTrigger(compareTriggerLabel)}
        </span>
      </Button>

      <!-- Compare period picker panel (standalone): nested here so position:absolute
           resolves against .drp-compare-trigger-wrapper, not .drp-root. -->
      {#if openCompare}
        <div
          bind:this={comparePanelRef}
          class="drp-compare-panel"
          role="dialog"
          aria-label="Compare period picker"
          aria-modal="true"
          tabindex="-1"
          onkeydown={(event) => trapFocus(comparePanelRef, event)}
        >
          {#if typeof compareCalendar === 'function'}
            <div class="drp-compare-panel-body">
              {@render compareCalendar(compareDraft)}
            </div>
          {/if}
          <div class="drp-footer">
            <Button
              onclick={handleCancelCompare}
              ariaLabel="Cancel compare selection"
              classes="drp-btn-cancel">Cancel</Button
            >
            <Button
              onclick={handleApplyCompare}
              ariaLabel="Apply compare selection"
              classes="drp-btn-apply"
              disabled={!canApplyCompare}>Apply</Button
            >
          </div>
        </div>
      {/if}
    </div>
  {/if}

  <!-- Dropdown panel -->
  {#if isOpen}
    <div
      use:positionPanelWhileMounted
      bind:this={panelRef}
      class="drp-panel"
      class:drp-panel-above={opensUpward}
      class:drp-panel-align-left={align === 'left'}
      class:drp-panel-align-right={align === 'right'}
      class:drp-panel-presets-top={isPresetsTop}
      class:drp-panel-sheet={isSheet}
      class:drp-panel-narrow={isNarrow}
      role="dialog"
      aria-label="Date range picker"
      aria-modal="true"
      tabindex="-1"
      onkeydown={(event) => trapFocus(panelRef, event)}
      data-pw={typeof testId === 'string' ? `${testId}-panel` : null}
      testID={typeof testId === 'string' ? `${testId}-panel` : null}
    >
      <div class="drp-panel-inner">
        <!-- Preset sidebar -->
        {#if presets !== null && presets.length > 0}
          <div class="drp-sidebar" role="listbox" aria-label="Date presets">
            {#each presets as preset, presetIndex (preset.label)}
              {@const previousPreset = presetIndex > 0 ? presets[presetIndex - 1] : null}
              {@const groupChanged =
                presetIndex > 0 && (previousPreset?.group ?? '') !== (preset.group ?? '')}
              {#if groupChanged}
                <div class="drp-preset-divider" role="separator" aria-hidden="true">
                  {#if preset.group !== ''}
                    <span class="drp-preset-group-label">{preset.group}</span>
                  {/if}
                </div>
              {/if}
              <button
                type="button"
                class="drp-preset-item"
                class:drp-preset-active={isPresetActive(preset)}
                class:drp-preset-checkable={presetCheckmark}
                role="option"
                aria-selected={isPresetActive(preset)}
                onclick={() => handlePreset(preset)}
                data-pw={typeof testId === 'string' ? `${testId}-preset-${preset.label}` : null}
                testID={typeof testId === 'string' ? `${testId}-preset-${preset.label}` : null}
              >
                {preset.label}
                {#if presetCheckmark && isPresetActive(preset)}
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                  <span
                    class="drp-preset-check"
                    aria-hidden="true"
                    data-pw={typeof testId === 'string' ? `${testId}-preset-check` : null}
                    testID={typeof testId === 'string' ? `${testId}-preset-check` : null}
                    >{@html checkmarkSvg}</span
                  >
                {/if}
              </button>
            {/each}
          </div>
        {/if}

        <!-- Calendar area -->
        <div class="drp-calendars">
          {#if (showDateInputs || showTimeSelection) && mode === 'range'}
            <div class="drp-datetime-header" class:drp-datetime-header-inline={isInlineTime}>
              <div class="drp-date-input-row">
                {#if isInlineTime}
                  <div class="drp-date-time-group drp-date-time-group-start">
                    <div class="drp-date-input" class:drp-date-input-invalid={!isStartDateValid}>
                      <input
                        type="text"
                        class="drp-date-input-value"
                        value={startDateInputText}
                        oninput={(event) => handleDateInputChange(event, 'start')}
                        maxlength="32"
                        placeholder="Start date"
                        aria-label="Start date"
                        aria-invalid={!isStartDateValid}
                        aria-describedby={startDateField.describedBy}
                        onblur={() => commitTypedDate('start')}
                        onkeydown={(event) => handleDateInputKeyDown(event, 'start')}
                        data-pw={testId ? `${testId}-start-date` : null}
                        testID={testId ? `${testId}-start-date` : null}
                      />
                    </div>
                    <div
                      class="drp-time-input drp-time-input-inline"
                      class:drp-time-input-invalid={!isStartTimeValid}
                    >
                      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                      <span class="drp-time-input-icon" aria-hidden="true">{@html clockSvg}</span>
                      <input
                        type="text"
                        class="drp-time-field"
                        bind:value={startTimeDisplay}
                        maxlength="8"
                        placeholder="12:00 AM"
                        aria-label="Start time"
                        aria-invalid={!isStartTimeValid}
                        aria-describedby={startTimeField.describedBy}
                        data-pw={testId ? `${testId}-start-time` : null}
                        testID={testId ? `${testId}-start-time` : null}
                      />
                    </div>
                    <!-- In the start group, so the group centres it on the boxes' line even while an
                         error adds a line beneath them. -->
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    <span
                      class="drp-datetime-arrow"
                      aria-hidden="true"
                      data-pw={testId ? `${testId}-datetime-arrow` : null}
                      testID={testId ? `${testId}-datetime-arrow` : null}
                      >{@html chevronRightSvg}</span
                    >
                    {@render drpFieldError(
                      startDateField.errorId,
                      startDateField.showsError,
                      startDateError
                    )}
                    {@render drpFieldError(
                      startTimeField.errorId,
                      startTimeField.showsError,
                      TIME_HINT
                    )}
                  </div>
                  <div class="drp-date-time-group">
                    <div class="drp-date-input" class:drp-date-input-invalid={!isEndDateValid}>
                      <input
                        type="text"
                        class="drp-date-input-value"
                        value={endDateInputText}
                        oninput={(event) => handleDateInputChange(event, 'end')}
                        maxlength="32"
                        placeholder="End date"
                        aria-label="End date"
                        aria-invalid={!isEndDateValid}
                        aria-describedby={endDateField.describedBy}
                        onblur={() => commitTypedDate('end')}
                        onkeydown={(event) => handleDateInputKeyDown(event, 'end')}
                        data-pw={testId ? `${testId}-end-date` : null}
                        testID={testId ? `${testId}-end-date` : null}
                      />
                    </div>
                    <div
                      class="drp-time-input drp-time-input-inline"
                      class:drp-time-input-invalid={!isEndTimeValid}
                    >
                      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                      <span class="drp-time-input-icon" aria-hidden="true">{@html clockSvg}</span>
                      <input
                        type="text"
                        class="drp-time-field"
                        bind:value={endTimeDisplay}
                        maxlength="8"
                        placeholder="11:59 PM"
                        aria-label="End time"
                        aria-invalid={!isEndTimeValid}
                        aria-describedby={endTimeField.describedBy}
                        data-pw={testId ? `${testId}-end-time` : null}
                        testID={testId ? `${testId}-end-time` : null}
                      />
                    </div>
                    {@render drpFieldError(
                      endDateField.errorId,
                      endDateField.showsError,
                      endDateError
                    )}
                    {@render drpFieldError(
                      endTimeField.errorId,
                      endTimeField.showsError,
                      TIME_HINT
                    )}
                  </div>
                {:else}
                  <div class="drp-date-input" class:drp-date-input-invalid={!isStartDateValid}>
                    <input
                      type="text"
                      class="drp-date-input-value"
                      value={startDateInputText}
                      oninput={(event) => handleDateInputChange(event, 'start')}
                      maxlength="32"
                      placeholder="Start date"
                      aria-label="Start date"
                      aria-invalid={!isStartDateValid}
                      aria-describedby={startDateField.describedBy}
                      onblur={() => commitTypedDate('start')}
                      onkeydown={(event) => handleDateInputKeyDown(event, 'start')}
                      data-pw={testId ? `${testId}-start-date` : null}
                      testID={testId ? `${testId}-start-date` : null}
                    />
                    {@render drpFieldError(
                      startDateField.errorId,
                      startDateField.showsError,
                      startDateError
                    )}
                  </div>
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                  <span class="drp-datetime-arrow" aria-hidden="true">{@html chevronRightSvg}</span>
                  <div class="drp-date-input" class:drp-date-input-invalid={!isEndDateValid}>
                    <input
                      type="text"
                      class="drp-date-input-value"
                      value={endDateInputText}
                      oninput={(event) => handleDateInputChange(event, 'end')}
                      maxlength="32"
                      placeholder="End date"
                      aria-label="End date"
                      aria-invalid={!isEndDateValid}
                      aria-describedby={endDateField.describedBy}
                      onblur={() => commitTypedDate('end')}
                      onkeydown={(event) => handleDateInputKeyDown(event, 'end')}
                      data-pw={testId ? `${testId}-end-date` : null}
                      testID={testId ? `${testId}-end-date` : null}
                    />
                    {@render drpFieldError(
                      endDateField.errorId,
                      endDateField.showsError,
                      endDateError
                    )}
                  </div>
                  {#if showTimeSelection}
                    <button
                      type="button"
                      class="drp-time-toggle"
                      class:drp-time-toggle-active={showTimeRow}
                      aria-label="Toggle time selection"
                      aria-pressed={showTimeRow}
                      data-pw={testId ? `${testId}-time-toggle` : null}
                      testID={testId ? `${testId}-time-toggle` : null}
                      onclick={() => (showTimeRow = !showTimeRow)}
                    >
                      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                      <span class="drp-time-toggle-icon" aria-hidden="true">{@html clockSvg}</span>
                    </button>
                  {/if}
                {/if}
              </div>
              {#if showTimeSelection && !isInlineTime && showTimeRow}
                <div class="drp-time-input-row">
                  <div class="drp-time-input" class:drp-time-input-invalid={!isStartTimeValid}>
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    <span class="drp-time-input-icon" aria-hidden="true">{@html clockSvg}</span>
                    <input
                      type="text"
                      class="drp-time-field"
                      bind:value={startTimeDisplay}
                      maxlength="8"
                      placeholder="12:00 AM"
                      aria-label="Start time"
                      aria-invalid={!isStartTimeValid}
                      aria-describedby={startTimeField.describedBy}
                      data-pw={testId ? `${testId}-start-time` : null}
                      testID={testId ? `${testId}-start-time` : null}
                    />
                    {@render drpFieldError(
                      startTimeField.errorId,
                      startTimeField.showsError,
                      TIME_HINT
                    )}
                  </div>
                  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                  <span class="drp-datetime-arrow" aria-hidden="true">{@html chevronRightSvg}</span>
                  <div class="drp-time-input" class:drp-time-input-invalid={!isEndTimeValid}>
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    <span class="drp-time-input-icon" aria-hidden="true">{@html clockSvg}</span>
                    <input
                      type="text"
                      class="drp-time-field"
                      bind:value={endTimeDisplay}
                      maxlength="8"
                      placeholder="11:59 PM"
                      aria-label="End time"
                      aria-invalid={!isEndTimeValid}
                      aria-describedby={endTimeField.describedBy}
                      data-pw={testId ? `${testId}-end-time` : null}
                      testID={testId ? `${testId}-end-time` : null}
                    />
                    {@render drpFieldError(
                      endTimeField.errorId,
                      endTimeField.showsError,
                      TIME_HINT
                    )}
                  </div>
                </div>
              {/if}
            </div>
          {/if}
          {#if showDualMonth}
            <!-- Dual-month layout with shared nav -->
            <div class="drp-dual-header">
              <button
                type="button"
                class="drp-nav-btn"
                onclick={() => navigateDualMonths(-1)}
                aria-label="Previous months"
              >
                <span class="drp-nav-chevron drp-nav-chevron-left" aria-hidden="true"></span>
              </button>
              <div class="drp-dual-month-labels">
                <span class="drp-month-label">{leftMonthLabel}</span>
                <span class="drp-month-label">{rightMonthLabel}</span>
              </div>
              <button
                type="button"
                class="drp-nav-btn"
                onclick={() => navigateDualMonths(1)}
                aria-label="Next months"
              >
                <span class="drp-nav-chevron drp-nav-chevron-right" aria-hidden="true"></span>
              </button>
            </div>

            <div class="drp-months-row">
              {#key calendarKey}
                <!-- Left month -->
                <Calendar
                  mode="range"
                  bind:rangeStart={draftStart}
                  bind:rangeEnd={draftEnd}
                  {weekStartsOn}
                  {locale}
                  {minDate}
                  {maxDate}
                  disabledDates={rangeConstrainedDisabledDates}
                  initialMonth={leftInitialMonth}
                  onrangeselect={handleRangeSelect}
                  classes="drp-calendar-embedded"
                />
                <!-- Right month -->
                <Calendar
                  mode="range"
                  bind:rangeStart={draftStart}
                  bind:rangeEnd={draftEnd}
                  {weekStartsOn}
                  {locale}
                  {minDate}
                  {maxDate}
                  disabledDates={rangeConstrainedDisabledDates}
                  initialMonth={rightInitialMonth}
                  onrangeselect={handleRangeSelect}
                  classes="drp-calendar-embedded"
                />
              {/key}
            </div>
          {:else}
            <!-- Single month -->
            {#key calendarKey}
              <Calendar
                mode={mode === 'range' ? 'range' : 'single'}
                bind:rangeStart={draftStart}
                bind:rangeEnd={draftEnd}
                bind:value={draftValue}
                {weekStartsOn}
                {locale}
                {minDate}
                {maxDate}
                disabledDates={mode === 'range' ? rangeConstrainedDisabledDates : disabledDates}
                initialMonth={leftInitialMonth}
                onrangeselect={handleRangeSelect}
                onselect={handleSingleSelect}
                onmonthchange={handleSingleMonthChange}
                classes="drp-calendar-embedded"
              />
            {/key}
          {/if}

          <!-- Time picker slot: consumer controls all time UI -->
          {#if typeof timePicker === 'function'}
            <div class="drp-time-row">
              {@render timePicker()}
            </div>
          {/if}

          <!-- Compare calendar slot: only rendered here when there is no standalone
               compareTrigger. When compareTrigger is provided the consumer uses the
               separate compare panel; rendering the same Snippet in two places at once
               causes a Svelte 5 runtime error. -->
          {#if typeof compareCalendar === 'function' && typeof compareTrigger !== 'function'}
            <div class="drp-compare-section">
              {@render compareCalendar(compareDraft)}
            </div>
          {/if}
        </div>
      </div>

      <!-- Footer -->
      <div class="drp-footer">
        {#if clearable && mode === 'single' && value !== null}
          <Button onclick={handleClear} ariaLabel="Clear date selection" classes="drp-btn-clear">
            Clear
          </Button>
        {/if}
        <Button onclick={handleCancel} ariaLabel="Cancel date selection" classes="drp-btn-cancel">
          Cancel
        </Button>
        <Button
          onclick={handleApply}
          ariaLabel="Apply date selection"
          classes="drp-btn-apply"
          disabled={!canApply}
        >
          Apply
        </Button>
      </div>
    </div>
  {/if}
</div>

<style>
  .drp-field-error {
    display: block;
    color: var(--drp-field-error-color, #b3261e);
    font-size: var(--drp-field-error-font-size, 11px);
    line-height: var(--drp-field-error-line-height, 1.4);
    margin-top: var(--drp-field-error-margin-top, 2px);
  }

  .drp-root {
    position: relative;
    display: var(--drp-root-display, inline-block);
  }

  /* Leave multi-part snippets in the button’s existing flex layout. */
  .drp-snippet-label {
    display: contents;
  }

  /* ── Trigger wrapper ── */
  .drp-trigger-wrapper {
    display: inline-block;
  }

  /* Bridge drp-trigger CSS vars to Button CSS vars on the wrapper */
  .drp-trigger-wrapper {
    --button-color: var(--drp-trigger-background, inherit);
    --button-border: var(--drp-trigger-border, 1px solid currentColor);
    --button-border-radius: var(--drp-trigger-border-radius, var(--radius, 4px));
    --button-text-color: var(--drp-trigger-color, inherit);
    --button-padding: var(--drp-trigger-padding, 8px 12px);
    --button-min-width: var(--drp-trigger-min-width, 200px);
    --button-gap: var(--drp-trigger-gap, 8px);
    --button-hover-border: var(
      --drp-trigger-hover-border,
      var(--drp-trigger-border, 1px solid currentColor)
    );
  }

  :global(.drp-trigger-wrapper .drp-trigger) {
    display: inline-flex;
    align-items: center;
    gap: var(--drp-trigger-gap, 8px);
    white-space: nowrap;
    min-width: var(--drp-trigger-min-width, 200px);
  }

  :global(.drp-trigger-wrapper .drp-trigger-open) {
    border-color: var(--drp-trigger-open-border-color, #000000);
    box-shadow: var(--drp-trigger-open-shadow, 0 0 0 2px rgba(0, 0, 0, 0.1));
  }

  .drp-trigger-label {
    flex: 1;
    text-align: left;
  }

  .drp-trigger-icon {
    display: inline-flex;
    align-items: center;
    color: var(--drp-trigger-icon-color, inherit);
    flex-shrink: 0;
  }

  /* ── Panel ── */
  .drp-panel {
    position: absolute;
    top: calc(100% + var(--drp-panel-offset, 6px));
    z-index: var(--drp-panel-z-index, 1000);
    background: var(--drp-panel-background, #ffffff);
    border: var(--drp-panel-border, 1px solid #e0e0e0);
    border-radius: var(--drp-panel-border-radius, var(--radius, 4px));
    box-shadow: var(--drp-panel-shadow, 0 8px 24px rgba(0, 0, 0, 0.12));
    display: flex;
    flex-direction: column;
    min-width: var(--drp-panel-min-width, 320px);
    max-width: var(--drp-panel-max-width, 760px);
    max-height: var(--drp-panel-max-height, calc(100dvh - 80px));
    overflow: hidden;
    /* A host may disable pointer events on an ancestor (a collapsing sidebar, say) and
       an open aria-modal panel must stay usable, as Modal's content does. */
    pointer-events: auto;
  }

  /* Set only when the panel would not fit below the trigger — see positionPanel(). */
  .drp-panel-above {
    top: auto;
    bottom: calc(100% + var(--drp-panel-offset, 6px));
  }

  .drp-panel-align-left {
    left: 0;
    right: auto;
  }

  .drp-panel-align-right {
    right: 0;
    left: auto;
  }

  /* Opt-in sheet (responsiveLayout): confine the panel to the viewport instead of the
     trigger. The insets are tokens because the free area differs per host (a fixed
     sidebar, an embedding shell, safe-area insets); the defaults suit a bare page. */
  .drp-panel.drp-panel-sheet {
    position: fixed;
    top: var(--drp-sheet-top, auto);
    right: var(--drp-sheet-right, 16px);
    bottom: var(--drp-sheet-bottom, 16px);
    left: var(--drp-sheet-left, 16px);
    z-index: var(--drp-sheet-z-index, var(--drp-panel-z-index, 1000));
    width: auto;
    min-width: 0;
    max-width: var(--drp-sheet-max-width, 48rem);
    max-height: var(--drp-sheet-max-height, calc(100dvh - 2rem));
    margin-inline: auto;
  }

  .drp-panel-inner {
    display: flex;
    flex-direction: row;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  /* ── Presets above the calendars (presetsPosition="top", and every sheet) ── */
  .drp-panel-presets-top .drp-panel-inner {
    flex-direction: column;
  }

  .drp-panel-presets-top .drp-sidebar {
    flex: none;
    flex-direction: row;
    flex-wrap: wrap;
    min-width: 0;
    max-height: none;
    overflow-y: visible;
    border-right: 0;
    border-bottom: var(--drp-sidebar-border, 1px solid #e8e8e8);
  }

  .drp-panel-presets-top .drp-preset-item {
    width: auto;
  }

  .drp-panel-presets-top .drp-preset-divider {
    display: none;
  }

  .drp-panel-presets-top .drp-calendars {
    flex: none;
  }

  .drp-panel-presets-top .drp-months-row {
    justify-content: center;
  }

  /* ── Narrow layout (responsiveLayout, <= 688px): one month, stacked inputs ── */
  .drp-panel-narrow .drp-calendars {
    padding: var(--drp-calendars-padding-narrow, 16px 8px);
  }

  .drp-panel-narrow :global(.drp-calendar-embedded) {
    max-width: 100%;
  }

  .drp-panel-narrow .drp-date-input-row,
  .drp-panel-narrow .drp-time-input-row {
    flex-direction: column;
    align-items: stretch;
  }

  .drp-panel-narrow .drp-datetime-arrow {
    display: none;
  }

  /* ── Sidebar ── */
  .drp-sidebar {
    display: flex;
    flex-direction: column;
    padding: var(--drp-sidebar-padding, 12px 8px);
    border-right: var(--drp-sidebar-border, 1px solid #e8e8e8);
    min-width: var(--drp-sidebar-min-width, 140px);
    gap: 2px;
    overflow-y: auto;
    max-height: var(--drp-sidebar-max-height, 400px);
  }

  .drp-preset-item {
    display: block;
    width: 100%;
    text-align: left;
    padding: var(--drp-preset-padding, 7px 12px);
    background: none;
    border: none;
    border-radius: var(--drp-preset-border-radius, var(--radius, 4px));
    color: var(--drp-preset-color, inherit);
    cursor: pointer;
    white-space: nowrap;
    transition: background var(--drp-preset-item-transition-duration, var(--motion-duration, 0.12s))
      var(--drp-preset-item-transition-easing, var(--motion-easing, ease));
  }

  .drp-preset-item:hover {
    background: var(--drp-preset-hover-background, #f5f5f5);
  }

  .drp-preset-active {
    background: var(--drp-preset-active-background, currentColor);
    color: var(--drp-preset-active-color, #ffffff);
  }

  .drp-preset-active:hover {
    background: var(--drp-preset-active-hover-background, #333333);
  }

  /* Opt-in checkmark layout: reserve a trailing slot so the active preset's tick
     sits flush-right while the label stays left. A preset with no tick (or a
     label-only preset) keeps its single flex child at the start, unchanged. */
  .drp-preset-checkable {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--drp-preset-check-gap, 8px);
  }

  .drp-preset-check {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--drp-preset-check-size, 16px);
    height: var(--drp-preset-check-size, 16px);
    color: var(--drp-preset-check-color, inherit);
  }

  .drp-preset-check :global(svg) {
    width: 100%;
    height: 100%;
  }

  /* ── Calendar area ── */
  .drp-calendars {
    display: flex;
    flex-direction: column;
    padding: var(--drp-calendars-padding, 16px);
    gap: var(--drp-calendars-gap, 16px);
    flex: 1;
  }

  /* Dual-month shared nav header */
  .drp-dual-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .drp-dual-month-labels {
    display: flex;
    flex: 1;
    justify-content: space-around;
  }

  .drp-month-label {
    color: var(--drp-month-label-color, inherit);
    text-transform: capitalize;
  }

  .drp-nav-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--drp-nav-btn-size, 32px);
    height: var(--drp-nav-btn-size, 32px);
    background: none;
    border: none;
    border-radius: var(--drp-nav-btn-border-radius, var(--radius, 4px));
    cursor: pointer;
    color: var(--drp-nav-btn-color, inherit);
    transition: background var(--drp-nav-btn-transition-duration, var(--motion-duration, 0.12s))
      var(--drp-nav-btn-transition-easing, var(--motion-easing, ease));
    padding: 0;
  }

  .drp-nav-btn:hover {
    background: var(--drp-nav-btn-hover-background, #f0f0f0);
  }

  /* CSS-only chevrons for the dual-nav */
  .drp-nav-chevron {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-right: var(--drp-nav-chevron-border, 2px solid currentColor);
    border-top: var(--drp-nav-chevron-border, 2px solid currentColor);
  }

  .drp-nav-chevron-left {
    transform: rotate(-135deg);
    margin-left: 2px;
  }

  .drp-nav-chevron-right {
    transform: rotate(45deg);
    margin-right: 2px;
  }

  .drp-months-row {
    display: flex;
    gap: var(--drp-months-gap, 24px);
  }

  /* Embedded calendar: strip outer chrome so only the grid shows */
  :global(.drp-calendar-embedded) {
    --calendar-border: none;
    --calendar-box-shadow: none;
    --calendar-background: transparent;
    --calendar-padding: 0;
  }

  /* Suppress Calendar's own header in dual-month mode; single mode keeps it for navigation */
  :global(.drp-months-row .drp-calendar-embedded) {
    --calendar-header-display: none;
  }

  /* ── Time picker slot ── */
  .drp-time-row {
    display: flex;
    align-items: center;
    gap: var(--drp-time-row-gap, 16px);
    padding-top: var(--drp-time-row-padding-top, 8px);
    border-top: var(--drp-time-divider, 1px solid #e8e8e8);
    flex-wrap: wrap;
  }

  /* ── Built-in date + time inputs (showDateInputs / showTimeSelection) ── */
  .drp-datetime-header {
    display: flex;
    flex-direction: column;
    gap: var(--drp-datetime-gap, 8px);
    padding-bottom: var(--drp-datetime-padding-bottom, 12px);
    margin-bottom: var(--drp-datetime-margin-bottom, 4px);
    border-bottom: var(--drp-datetime-divider, 1px solid #e8e8e8);
  }

  .drp-date-input-row,
  .drp-time-input-row {
    display: flex;
    align-items: center;
    gap: var(--drp-datetime-row-gap, 12px);
  }

  .drp-date-input {
    flex: 1;
    min-width: 0;
    padding: var(--drp-date-input-padding, 10px 14px);
    border: var(--drp-date-input-border, 1px solid #d4d4d4);
    border-radius: var(--drp-date-input-radius, var(--radius, 4px));
    background: var(--drp-date-input-background, #ffffff);
  }

  .drp-date-input-invalid {
    border-color: var(--drp-date-input-invalid-border, #e5484d);
  }

  /* .drp-date-input-value below sets outline: none with nothing standing in
     for it, so the visible replacement lives on the bordered wrapper instead
     -- :focus-within lights up whenever the text input inside is focused.
     class:drp-date-input-invalid sits alongside .drp-date-input on the same
     div (see markup), and :focus-within's extra pseudo-class outweighs that
     single class, so a focused invalid field shows the focus border, not the
     invalid one -- focus location is the more time-sensitive signal. */
  .drp-date-input:focus-within {
    border-color: var(--drp-date-input-focus-border, #2563eb);
    box-shadow: var(--drp-date-input-focus-shadow, 0 0 0 2px rgba(37, 99, 235, 0.2));
  }

  .drp-date-input-value {
    display: block;
    width: 100%;
    min-width: 0;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--drp-date-input-color, #333333);
    font-size: var(--drp-date-input-font-size, 13px);
    font-family: inherit;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .drp-date-input-value::placeholder {
    color: var(--drp-date-input-placeholder-color, #aaaaaa);
  }

  .drp-datetime-arrow {
    flex-shrink: 0;
    display: inline-flex;
    width: var(--drp-datetime-arrow-size, 16px);
    height: var(--drp-datetime-arrow-size, 16px);
    color: var(--drp-datetime-arrow-color, #888888);
  }

  .drp-datetime-arrow :global(svg) {
    width: 100%;
    height: 100%;
  }

  .drp-time-toggle {
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--drp-time-toggle-size, 40px);
    height: var(--drp-time-toggle-size, 40px);
    padding: 0;
    border: var(--drp-time-toggle-border, 1px solid #d4d4d4);
    border-radius: var(--drp-time-toggle-radius, var(--radius, 4px));
    background: var(--drp-time-toggle-background, #f6f7f9);
    color: var(--drp-time-toggle-color, #555555);
    cursor: pointer;
  }

  .drp-time-toggle-active {
    border-color: var(--drp-time-toggle-active-border, currentColor);
    color: var(--drp-time-toggle-active-color, #1b85ff);
  }

  .drp-time-toggle-icon {
    display: inline-flex;
    width: var(--drp-time-toggle-icon-size, 16px);
    height: var(--drp-time-toggle-icon-size, 16px);
  }

  .drp-time-toggle-icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .drp-time-input {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    border: var(--drp-time-input-border, 1px solid #d4d4d4);
    border-radius: var(--drp-time-input-radius, var(--radius, 4px));
    background: var(--drp-time-input-background, #ffffff);
  }

  .drp-time-input-invalid {
    border-color: var(--drp-time-input-invalid-border, #e5484d);
  }

  /* .drp-time-field below sets outline: none with nothing standing in for it;
     same fix as .drp-date-input:focus-within above, same specificity
     reasoning against .drp-time-input-invalid. */
  .drp-time-input:focus-within {
    border-color: var(--drp-time-input-focus-border, #2563eb);
    box-shadow: var(--drp-time-input-focus-shadow, 0 0 0 2px rgba(37, 99, 235, 0.2));
  }

  .drp-time-input-icon {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--drp-time-input-icon-size, 16px);
    height: var(--drp-time-input-icon-size, 16px);
    margin-left: var(--drp-time-input-icon-gap, 12px);
    color: var(--drp-time-input-icon-color, #888888);
    pointer-events: none;
  }

  .drp-time-input-icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .drp-time-field {
    flex: 1;
    min-width: 0;
    width: 100%;
    padding: var(--drp-time-field-padding, 10px 14px 10px 8px);
    border: none;
    outline: none;
    background: transparent;
    color: var(--drp-time-field-color, #333333);
    font-size: var(--drp-time-field-font-size, 13px);
    font-family: inherit;
  }

  .drp-time-field::placeholder {
    color: var(--drp-time-field-placeholder-color, #aaaaaa);
  }

  /* ── Inline time layout (timeSelectionLayout="inline") ── */
  /* Each date input is paired with its time input on the same row: the date box
     flexes to fill, the time input takes a fixed compact width beside it. */
  /* The date and time boxes share the first line; an error wraps onto a full-width line of its
     own beneath them. Left on the same line, the message took the width that the shrinkable
     date box gave up, and the date box collapsed to nothing while its text was invalid. */
  .drp-date-time-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    flex: 1;
    min-width: 0;
    column-gap: var(--drp-datetime-inline-gap, 8px);
  }

  .drp-date-time-group > .drp-field-error {
    flex: 0 0 100%;
  }

  /* An error makes its group taller than the other one, and centring the groups then dropped the
     boxes of the group without an error. While an error shows, the row stretches the groups to
     the same height and each group packs its lines at the top, so the start and end boxes stay
     level. Stretch also keeps groups that are stacked in a column (the narrow layout, or an app
     that stacks them itself) at full width. */
  .drp-datetime-header-inline .drp-date-input-row:has(.drp-field-error) {
    align-items: stretch;
  }

  .drp-datetime-header-inline .drp-date-input-row:has(.drp-field-error) .drp-date-time-group {
    align-content: flex-start;
  }

  /* The arrow sits at the end of the start group's first line, where the group centres it on the
     boxes whatever their padding or the arrow's size, with or without an error beneath them. The
     extra margin keeps the row gap on both sides of it, and the start group's flex-basis covers
     the arrow and that gap, so the start and end date boxes stay the same width. */
  .drp-date-time-group-start {
    flex-basis: calc(var(--drp-datetime-arrow-size, 16px) + var(--drp-datetime-row-gap, 12px));
  }

  .drp-date-time-group-start > .drp-datetime-arrow {
    /* Negative when the inline gap is the larger one, so the arrow still has the row gap on both
       sides. */
    margin-inline-start: calc(
      var(--drp-datetime-row-gap, 12px) - var(--drp-datetime-inline-gap, 8px)
    );
  }

  .drp-date-time-group .drp-date-input {
    flex: 1;
  }

  .drp-time-input.drp-time-input-inline {
    flex: 0 0 var(--drp-time-inline-width, 116px);
  }

  /* ── Compare calendar slot ── */
  .drp-compare-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: var(--drp-compare-padding-top, 12px);
    border-top: var(--drp-compare-divider, 1px solid #e8e8e8);
  }

  /* ── Footer ── */
  .drp-footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: var(--drp-footer-gap, 8px);
    padding: var(--drp-footer-padding, 12px 16px);
    border-top: var(--drp-footer-border, 1px solid #e8e8e8);
  }

  /* ── Preset group dividers ── */
  .drp-preset-divider {
    display: flex;
    align-items: center;
    gap: var(--drp-preset-divider-gap, 6px);
    margin: var(--drp-preset-divider-margin, 4px 0);
    padding: 0 var(--drp-preset-padding-left, 12px);
  }

  .drp-preset-divider::before {
    content: '';
    flex: 1;
    height: 0;
    border-top: var(--drp-preset-divider-border, 1px solid #e8e8e8);
  }

  .drp-preset-group-label {
    color: var(--drp-preset-group-label-color, #999999);
    white-space: nowrap;
    flex-shrink: 0;
  }

  .drp-preset-divider:has(.drp-preset-group-label) {
    padding-right: var(--drp-preset-padding-right, 12px);
  }

  .drp-preset-divider:has(.drp-preset-group-label)::before {
    flex: none;
    width: var(--drp-preset-divider-leader-width, 8px);
  }

  .drp-preset-divider:has(.drp-preset-group-label)::after {
    content: '';
    flex: 1;
    height: 0;
    border-top: var(--drp-preset-divider-border, 1px solid #e8e8e8);
  }

  /* The label colour Cancel and Clear fall back to. `inherit` as a var() fallback of a custom
     property inherits the ancestor's --button-text-color, never the text colour, so an unset
     token reached Button's white primary label on the white panel. Resolving it here, on the
     footer, keeps an ancestor's --button-text-color winning (it is read at this element, the
     buttons' parent) and ends the chain on the secondary button's label rather than on white. */
  :where(.drp-footer) {
    --_drp-footer-text-color: var(--button-text-color, var(--button-secondary-text-color, #3a4550));
  }

  /* Cancel button variant via Button's CSS vars. The label chain restates the secondary label
     after the footer's resolved colour, so its last literal sits beside a token the dark layer
     overrides; inside the footer the first link always resolves. */
  :global(.drp-btn-cancel) {
    --button-color: transparent;
    --button-border: 1px solid var(--drp-cancel-border-color, #d0d0d0);
    --button-text-color: var(
      --drp-cancel-color,
      var(--_drp-footer-text-color, var(--button-secondary-text-color, #3a4550))
    );
    --button-hover-color: var(--drp-cancel-hover-background, #f5f5f5);
  }

  /* Clear button variant (single-mode reset) */
  :global(.drp-btn-clear) {
    --button-color: transparent;
    --button-border: 1px solid var(--drp-clear-border-color, #d0d0d0);
    --button-text-color: var(
      --drp-clear-color,
      var(--_drp-footer-text-color, var(--button-secondary-text-color, #3a4550))
    );
    --button-hover-color: var(--drp-clear-hover-background, #f5f5f5);
    margin-right: auto;
  }

  /* Apply button variant */
  :global(.drp-btn-apply) {
    --button-color: var(--drp-apply-background, #3a4550);
    --button-border: none;
    --button-text-color: var(--drp-apply-color, #ffffff);
    --button-hover-color: var(--drp-apply-hover-background, #333333);
    --disabled-background-color: var(--drp-apply-disabled-background, #cccccc);
    --disabled-text-color: var(--drp-apply-disabled-color, #888888);
  }

  /* ── Compare standalone trigger ── */
  .drp-compare-trigger-wrapper {
    display: inline-block;
    position: relative;
    --button-color: var(--drp-compare-trigger-background, inherit);
    --button-border: var(--drp-compare-trigger-border, 1px solid currentColor);
    --button-border-radius: var(--drp-compare-trigger-border-radius, var(--radius, 4px));
    --button-text-color: var(--drp-compare-trigger-color, inherit);
    --button-padding: var(--drp-compare-trigger-padding, 8px 12px);
    --button-min-width: var(--drp-compare-trigger-min-width, 160px);
  }

  :global(.drp-compare-trigger-open) {
    border-color: var(--drp-trigger-open-border-color, #000000);
    box-shadow: var(--drp-trigger-open-shadow, 0 0 0 2px rgba(0, 0, 0, 0.1));
  }

  /* ── Compare standalone panel ── */
  .drp-compare-panel {
    position: absolute;
    top: calc(100% + var(--drp-panel-offset, 6px));
    left: var(--drp-compare-panel-left, 0);
    z-index: var(--drp-panel-z-index, 1000);
    background: var(--drp-panel-background, #ffffff);
    border: var(--drp-panel-border, 1px solid #e0e0e0);
    border-radius: var(--drp-panel-border-radius, var(--radius, 4px));
    box-shadow: var(--drp-panel-shadow, 0 8px 24px rgba(0, 0, 0, 0.12));
    display: flex;
    flex-direction: column;
    min-width: var(--drp-compare-panel-min-width, 280px);
    overflow: hidden;
    pointer-events: auto;
  }

  .drp-compare-panel-body {
    padding: var(--drp-calendars-padding, 16px);
  }
</style>
