import type { Snippet } from 'svelte';
import type { HTMLSelectAttributes } from 'svelte/elements';

/**
 * Corner the dropdown anchors to. Mirrors `MenuPlacement` so the two components
 * that open a panel from a trigger describe placement the same way.
 */
export type SelectPlacement = 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'auto';

export type SelectProperties = MandatorySelectProperties &
  OptionalSelectProperties &
  SelectEventProperties;

export type SelectItem = {
  id: string;
  label: string;
  /** Compact visual label; full label remains in options/search and accessible text. */
  displayLabel?: string;
  /** Optional per-option test id, emitted as `data-pw` on the option element. */
  testId?: string;
  /**
   * Optional image src (URL or data URI) rendered at the left of the option row,
   * before the label — for icon pickers and any list whose options carry a glyph.
   * Size is controlled by the `--select-option-icon-size` CSS variable (default 16px).
   * An SVG source is inlined, so an icon drawn with `currentColor` inherits the
   * option row's text colour; anything else renders as a plain `<img>`.
   * Pair with the trigger's `leftIcon` (driven by the selected option's icon) to show
   * the current selection in the closed trigger.
   */
  icon?: string;
  /**
   * When `true`, the option is rendered non-interactive (dimmed, `aria-disabled`)
   * and cannot be chosen by click or Enter/Space. `Home` and `End` skip past
   * disabled options to land on the nearest selectable row at each end of the
   * list — mirroring `ComboboxItem.disabled`.
   */
  disabled?: boolean;
};

export type MandatorySelectProperties = {
  items: SelectItem[] | string[];
};

export type SelectHierarchy = 'default' | 'ghost';

/** Placement of the `searchable` filter input. See `searchPosition`. */
export type SelectSearchPosition = 'trigger' | 'menu';

export type OptionalSelectProperties = {
  /** Native select rendering for browser form validation and mobile pickers. */
  native?: boolean;
  /** Native option/optgroup content for Svelte consumers. */
  children?: Snippet;
  /** Requires at least one selected item for native form submission. */
  required?: boolean;
  id?: string;
  element?: HTMLSelectElement | null;
  nativeAttrs?: Omit<
    HTMLSelectAttributes,
    'value' | 'class' | 'onchange' | 'multiple' | 'required' | 'disabled'
  >;
  value?: string[];
  multiple?: boolean;
  searchable?: boolean;
  /**
   * Where the `searchable` filter input lives. `'trigger'` (the default) keeps
   * today's behaviour: the input replaces the trigger's label and is focused
   * automatically on open.
   *
   * `'menu'` puts it inside the open dropdown instead, which is what the
   * design-system keyboard contract specifies — the trigger stays a plain
   * combobox, and the search box is reached by Tab AFTER opening rather than
   * by being focused for you. That difference is the point: with the input in
   * the trigger there is no way to open the menu and keep focus on the
   * combobox, so a keyboard user who wanted to arrow through the options had
   * to type first.
   *
   * No effect unless `searchable` is also set.
   */
  searchPosition?: SelectSearchPosition;
  placeholder?: string;
  /**
   * Names the field for assistive tech, as `aria-label` on the combobox trigger
   * (and on the text input inside it for `searchable` with the input in the
   * trigger, which is the control that actually takes focus there, and on the
   * open listbox). The placeholder and the selected option are the value, not
   * the field's identity, so a Select with neither visible label text nor this
   * announces only "Choose a fruit, combobox" or "Apple, combobox".
   * The name does not change with the selection, so it stays meaningful when
   * the Select is empty, selected, invalid or disabled.
   */
  ariaLabel?: string;
  /**
   * Ids of the elements that name the field (`aria-labelledby`), for a label that is
   * already on screen. `ariaLabel` wins if both are given. Ids resolve in the same
   * DOM root as the Select; for `<sui-select>` the wrapper resolves them from the
   * host's root, because an id reference does not cross a shadow boundary.
   */
  ariaLabelledby?: string;
  disabled?: boolean;
  /**
   * Renders the error treatment on the trigger — a red border that outranks
   * the hover and focus border colours, so the field still reads as invalid
   * while the user is in it. Independent of any validation the consumer runs;
   * this is the server- or form-driven flag, matching `Input.forceError`.
   */
  error?: boolean;
  /**
   * Message shown below the trigger while `error` is true, in a `role="alert"`
   * region wired to the combobox through `aria-describedby`. A string rather
   * than a snippet, following `Input`'s `onErrorMessage`: the content is a
   * sentence, and making it a snippet would mean every consumer rebuilds the
   * alert semantics that make it announce.
   */
  errorMessage?: string;
  /**
   * Adds a clear (×) button to the trigger whenever there is a selection. It
   * resets the value WITHOUT opening the menu, which is the whole point —
   * clearing through the menu costs an open, a hunt and a second click.
   * Hidden while `disabled`, and never rendered when nothing is selected.
   */
  clearable?: boolean;
  bottomContent?: Snippet;
  /**
   * Snippet for rendering a custom multi-select option indicator, receiving `{ checked, indeterminate }`.
   * `indeterminate` is `true` only for the `showSelectAll` row when some — but not all — listed options
   * are selected; it is always `false` for individual option rows. When omitted, multiple-mode options
   * render a design-system checkbox box (bordered
   * square that fills and shows a checkmark when selected, or a centred dash when indeterminate),
   * themeable via the `--select-option-indicator-*` CSS variables: `-size` (18px), `-border`,
   * `-border-radius`, `-background`, `-checked-background`, `-checked-border-color`, `-check-size`,
   * `-check-color`, `-dash-size`, `-dash-thickness`, `-dash-color`. Provide this snippet to fully
   * replace the indicator (e.g. to restore the legacy ☑/☐ glyph).
   */
  optionIndicator?: Snippet<[{ checked: boolean; indeterminate?: boolean }]>;
  /**
   * Multiple mode only. When `true`, renders a "Select all" row at the top of the dropdown that
   * toggles every currently-listed (search-filtered) option. The row shows an indeterminate
   * indicator when only some of the listed options are selected. No effect outside `multiple` mode.
   */
  showSelectAll?: boolean;
  /** Label for the `showSelectAll` row. Defaults to `'Select all'`. */
  selectAllLabel?: string;
  /**
   * Single-select only: when `true`, the currently selected option shows a
   * checkmark at its right edge. No effect in `multiple` mode (which already
   * renders a checkbox indicator). Themeable via `--select-option-tick-size`
   * and `--select-option-tick-color`. Defaults to `false`.
   */
  showSelectedTick?: boolean;
  testId?: string;
  /** Fallback per-option test id prefix. Each option emits `data-pw="{itemTestId}-{id}"` when its own `item.testId` is not set. */
  itemTestId?: string;
  classes?: string;
  /** Bindable. Controls whether the dropdown is open; the component writes back on open/close so parents can `bind:open` to observe or drive it. Unbound, the component manages its own state. */
  open?: boolean;
  /**
   * @deprecated Use `placement`, which controls both axes. `dropdownAlign: 'left'`
   * is `placement: 'bottom-left'` and `'right'` is `'bottom-right'`. Still honoured
   * when `placement` is not set; scheduled for removal in 5.0.0.
   */
  dropdownAlign?: 'left' | 'right';
  /**
   * Corner the dropdown panel anchors to, matching `Menu`'s prop of the same name.
   * `'auto'` resolves the best-fitting corner against the viewport on open, so a
   * Select sitting just above a sticky footer opens upward instead of into it.
   *
   * Unset is the pre-5.0 contract and is what `dropdownAlign` still drives: the
   * in-flow panel always opens downward, and a portaled one flips up only when it
   * cannot fit below. Setting `placement` opts both paths into the same resolved
   * corner, so an in-flow Select can finally open upward.
   */
  placement?: SelectPlacement;
  /** Snippet for rendering a compact trigger summary in multiple mode instead of one Pill per selected value. Receives `{ value, items }` so the consumer can compute e.g. "All" / "3 selected". When not provided the default Pill-per-value behaviour is used. */
  triggerSummary?: import('svelte').Snippet<[{ value: string[]; items: SelectItem[] }]>;
  /**
   * Text shown before the selected label (or the placeholder) in the closed trigger of a
   * single-choice Select, joined with a colon: `triggerPrefix="Status"` with "Active" selected
   * reads "Status: Active". For a filter that must say what it filters by while showing its
   * current value, without the consumer writing a `triggerSummary`. A single-choice, non-searchable
   * Select only; `triggerSummary` still owns the trigger in `multiple` mode, and a searchable
   * trigger is an input, so it ignores this. The accessible name is unchanged (use `ariaLabel`).
   */
  triggerPrefix?: string;
  /** Visual hierarchy of the trigger. `'ghost'` renders a transparent, borderless trigger — useful when the Select is embedded in a toolbar or header where a full bordered input would be visually heavy. Defaults to `'default'`. */
  hierarchy?: SelectHierarchy;
  /**
   * Optional image src (URL or data URI) rendered at the left of the trigger.
   * Size is controlled by the `--select-left-icon-size` CSS variable (default 16px).
   * An SVG source is inlined, so an icon drawn with `currentColor` inherits the
   * trigger's text colour; anything else renders as a plain `<img>`.
   */
  leftIcon?: string;
  /** `data-pw` test id forwarded to the leading icon `<Img>` element. */
  leftIconTestId?: string;
  /**
   * When `true`, the dropdown panel is portaled to `document.body` and positioned
   * `fixed` relative to the trigger, so an ancestor with `overflow: hidden` or a
   * scroll container (e.g. a table cell) cannot clip it. Placement follows the
   * trigger on scroll/resize and flips above the trigger when there is no room
   * below. Defaults to `false` (in-flow `position: absolute`), which preserves the
   * existing behaviour — including any consumer CSS that targets `.select-dropdown`
   * via an ancestor selector, since that only resolves while the panel stays inside
   * the `.select` container. Opt in for Selects rendered inside clipping containers.
   * When portaled the panel defaults to `z-index: 1000` (top-layer band); raise
   * `--select-dropdown-z-index` if it must sit above an even higher overlay.
   */
  usePortal?: boolean;
  /**
   * Native form field name. Submits one entry for each selected ID, in
   * selection order. Omit it or pass an empty string to skip serialization.
   */
  name?: string;
};

export type SelectEventProperties = {
  onchange?: (value: string[]) => void;
  /** @deprecated Use `onchange` instead. */
  onChange?: (value: string[]) => void;
  /**
   * Fires when the clear button empties the selection, after `onchange` has
   * already reported the new empty value. Use it to distinguish "cleared" from
   * "deselected the last item", which `onchange` alone cannot tell apart.
   */
  onclear?: () => void;
  onopen?: () => void;
  /** @deprecated Use `onopen` instead. */
  onOpen?: () => void;
  onclose?: () => void;
  /** @deprecated Use `onclose` instead. */
  onClose?: () => void;
};
