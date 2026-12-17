import type { Snippet } from 'svelte';

/**
 * The compare range a `compareCalendar` snippet edits before Apply commits it. A plain
 * reactive object, so a Calendar can bind to its fields.
 */
export type DateRangeCompareDraft = {
  start: Date | null;
  end: Date | null;
};

export type DateRangePreset = {
  label: string;
  getValue: () => { start: Date; end: Date };
  /**
   * Optional group key. Consecutive presets sharing the same group key are
   * visually grouped together. A thin divider (and optional group label) is
   * rendered whenever the group key changes between two consecutive presets.
   * Presets without a group field render exactly as before.
   */
  group?: string;
};

export type DateRangePickerMode = 'range' | 'single';
export type DateRangePickerAlign = 'left' | 'right';
export type DateRangePickerPresetsPosition = 'side' | 'top';
export type DateRangePickerTimeLayout = 'toggle' | 'inline';
export type TimeDisplayBoundary = 'start' | 'end';

export type OptionalDateRangePickerProperties = {
  /** Currently selected start of range (bindable). */
  rangeStart?: Date | null;
  /** Currently selected end of range (bindable). */
  rangeEnd?: Date | null;
  /** Selected date when mode='single' (bindable). */
  value?: Date | null;
  /** Whether the picker operates in range or single-date mode. Default: 'range'. */
  mode?: DateRangePickerMode;
  /** Earliest selectable date. */
  minDate?: Date | null;
  /** Latest selectable date. */
  maxDate?: Date | null;
  /** Specific dates to disable, or a predicate. */
  disabledDates?: Date[] | ((date: Date) => boolean);
  /** Maximum number of days a selected range may span, inclusive of both endpoints (range mode only). Once a start date is picked, dates that would exceed this span are disabled until the range is completed. Omit for no limit. */
  maxRangeDays?: number | null;
  /** Preset options shown in the sidebar. Omit to hide the sidebar. */
  presets?: DateRangePreset[] | null;
  /**
   * Show a trailing checkmark on the active preset in the sidebar. Opt-in, so
   * existing layouts are unchanged; the active preset is always distinguished by
   * its highlighted background regardless of this flag. Default: false.
   */
  presetCheckmark?: boolean;
  /**
   * Show typeable start/end date boxes at the top of the calendar area (range mode).
   * Each box seeds from the current draft selection and can be edited directly by
   * typing a date; the typed text is parsed and committed on blur or Enter. Accepts
   * the component's own display format ("Jul 10, 2026"), numeric "M/D/YYYY", or ISO
   * "YYYY-MM-DD". Unparseable, out-of-range (minDate/maxDate), disabled, or
   * boundary-crossing (start after end, or vice versa) input is rejected — the field
   * reverts to its last valid value instead of committing garbage. Opt-in. Default: false.
   */
  showDateInputs?: boolean;
  /**
   * Show built-in time-of-day selection (range mode): a clock toggle in the date-input
   * row that reveals start/end time inputs ("HH:MM AM/PM"). On Apply the entered times
   * are folded onto the committed range's start/end. Implies the date-input row.
   * Opt-in. Default: false.
   */
  showTimeSelection?: boolean;
  /**
   * How the time-of-day inputs are presented when showTimeSelection is on (range mode):
   * 'toggle' (default) shows a clock button that reveals a collapsible start/end time
   * row below the dates; 'inline' renders each time input beside its date input on the
   * same row, always visible, with no toggle. Has no effect unless showTimeSelection is
   * true. Default: 'toggle'.
   */
  timeSelectionLayout?: DateRangePickerTimeLayout;
  /**
   * Make presets toggle instead of being one-way: clicking the already-selected
   * preset deselects it and reverts the draft to the committed selection. Lets a
   * toggle-style preset such as "No Comparison" be switched back off without having
   * to pick a calendar date. Opt-in. Default: false.
   */
  presetToggle?: boolean;
  /** Placeholder shown when no range is selected. */
  placeholder?: string;
  /** Show two months side by side. Defaults to true for range mode, false for single. */
  dualMonth?: boolean;
  /** Align the dropdown panel to the left or right edge of the trigger. Default: 'left'. */
  align?: DateRangePickerAlign;
  /**
   * Where the presets sit. 'side' (default) puts them in a column beside the calendars;
   * 'top' lays them out as a wrapping row above the calendars, which suits a panel that
   * cannot be wide. Group dividers are hidden while the presets are on top.
   */
  presetsPosition?: DateRangePickerPresetsPosition;
  /**
   * Opt-in viewport awareness. At or below 1023px in range mode, or 688px in single
   * mode, the panel becomes a fixed sheet confined to the viewport (inset by the
   * --drp-sheet-* tokens) with the presets on top. At or below 688px it also shows one
   * month and stacks the date and time inputs. The breakpoints are fixed because a media
   * query cannot read a custom property. Default: false, which leaves the panel exactly
   * as it was.
   */
  responsiveLayout?: boolean;
  /** Snippet rendered in the time-picker slot. Consumer controls all time UI. */
  timePicker?: Snippet;
  /** Start of compare range (bindable). Used when compareCalendar snippet is provided. */
  compareStart?: Date | null;
  /** End of compare range (bindable). Used when compareCalendar snippet is provided. */
  compareEnd?: Date | null;
  /**
   * Snippet rendered in the compare-calendar slot. Consumer controls all compare UI.
   *
   * It receives the compare draft, a reactive `{ start, end }` that Apply commits and that
   * Cancel, Escape and an outside press discard. Bind a Calendar to it:
   * `bind:rangeStart={draft.start} bind:rangeEnd={draft.end}`. A snippet that takes no
   * argument and edits `compareStart`/`compareEnd` directly still works: Apply keeps what
   * it wrote, and Cancel restores the range the session opened with.
   */
  compareCalendar?: Snippet<[DateRangeCompareDraft]>;
  /** Which day of the week starts the calendar. 0=Sunday, 1=Monday. */
  weekStartsOn?: 0 | 1;
  /** BCP-47 locale string for date formatting. */
  locale?: string;
  /** Test ID placed on the root wrapper element. */
  testId?: string;
  /** Extra CSS classes applied to the root wrapper. */
  classes?: string;
  /** Custom trigger content snippet. Receives the current label string as its argument. */
  triggerSnippet?: Snippet<[string]>;
  /** Custom icon snippet for the trigger button. */
  triggerIcon?: Snippet;
  /**
   * `'calendar'` draws a calendar glyph in the trigger in place of the default chevron, in
   * the text colour. A `triggerIcon` snippet still wins. Omit it for the chevron, unchanged.
   */
  triggerGlyph?: 'calendar';
  /**
   * When true (and mode='single'), shows a Clear button in the footer whenever a
   * date is committed. Clicking Clear resets value to null and fires onclear.
   * Has no effect in range mode. Default: false.
   */
  clearable?: boolean;
  /**
   * Label of the preset that should appear active on mount, without firing onapply.
   * The matching preset's date range is seeded into the draft and the trigger shows
   * the preset label. If no preset matches the string exactly, the prop is ignored.
   * Only takes effect once on mount; subsequent prop changes are not tracked.
   */
  initialPresetLabel?: string;
  /**
   * Snippet rendered as the standalone compare-period trigger. When provided,
   * the component renders this snippet in its own wrapper div
   * (.drp-compare-trigger-wrapper) adjacent to the main trigger. Clicking the
   * wrapper toggles openCompare. Receives the current compare trigger label
   * string as its argument (formatted "start – end" or placeholder).
   */
  compareTrigger?: Snippet<[string]>;
  /**
   * Bindable. Controls whether the compare-period picker panel is open.
   * The component writes back on open/close, so `bind:openCompare` lets a
   * parent open/close it programmatically or observe the state. When
   * compareTrigger is not provided this prop is still functional — the parent
   * can drive it without a built-in trigger element.
   * Default: false.
   */
  openCompare?: boolean;
};

export type DateRangePickerEventProperties = {
  /** Fired when the user clicks Apply in range mode. presetLabel is the sidebar preset name if one was active, or null for a custom calendar selection. */
  onapply?: (event: { rangeStart: Date; rangeEnd: Date; presetLabel: string | null }) => void;
  /** @deprecated Use `onapply` instead. */
  onApply?: (event: { rangeStart: Date; rangeEnd: Date; presetLabel: string | null }) => void;
  /** Fired when the user clicks Apply in single mode. presetLabel is the sidebar preset name if one was active, or null for a custom calendar selection. */
  onapplysingle?: (event: { date: Date; presetLabel: string | null }) => void;
  /** @deprecated Use `onapplysingle` instead. */
  onApplySingle?: (event: { date: Date; presetLabel: string | null }) => void;
  /** Fired when the compare range is applied. presetLabel is the sidebar preset name if one was active, or null for a custom calendar selection. */
  onapplycompare?: (event: {
    compareStart: Date;
    compareEnd: Date;
    presetLabel: string | null;
  }) => void;
  /** @deprecated Use `onapplycompare` instead. */
  onApplyCompare?: (event: {
    compareStart: Date;
    compareEnd: Date;
    presetLabel: string | null;
  }) => void;
  /** Fired when the user dismisses without applying. */
  oncancel?: () => void;
  /** @deprecated Use `oncancel` instead. */
  onCancel?: () => void;
  /** Fired whenever the picker opens or closes. */
  onopentoggle?: (event: { open: boolean }) => void;
  /** @deprecated Use `onopentoggle` instead. */
  onOpenToggle?: (event: { open: boolean }) => void;
  /**
   * Fired when the user clicks the Clear button in single mode (requires clearable=true).
   * value is reset to null before this callback is invoked.
   */
  onclear?: () => void;
  /** @deprecated Use `onclear` instead. */
  onClear?: () => void;
};

export type DateRangePickerProperties = OptionalDateRangePickerProperties &
  DateRangePickerEventProperties;
