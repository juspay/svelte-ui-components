import type { Snippet } from 'svelte';
import type { OptionalInputProperties, InputEventProperties } from '../Input/properties';

export type ComboboxItem = {
  id: string;
  label: string;
  disabled?: boolean;
};

/** A persistent custom action row rendered at the foot of the dropdown. */
export type ComboboxAction = {
  label: string;
  onClick: () => void;
  /** Keep the dropdown open after the action runs. Defaults to `false`. */
  keepOpen?: boolean;
};

export type ComboboxProperties = MandatoryComboboxProperties &
  OptionalComboboxProperties &
  ComboboxEventProperties;

export type MandatoryComboboxProperties = {
  items: ComboboxItem[];
};

export type OptionalComboboxProperties = {
  value?: string;
  inputValue?: string;
  open?: boolean;
  highlightedIndex?: number;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  /** Submit committed option IDs and require a selection. */
  requireSelection?: boolean;
  testId?: string;
  classes?: string;
  noResultsText?: string;
  ariaLabel?: string;
  filterFn?: (item: ComboboxItem, query: string) => boolean;
  inputProperties?: OptionalInputProperties;
  inputEventProperties?: InputEventProperties;
  itemSnippet?: Snippet<[ComboboxItem, boolean]>;
  emptySnippet?: Snippet;
  inputPrefix?: Snippet;
  inputSuffix?: Snippet;
  dropdownHeader?: Snippet;
  dropdownFooter?: Snippet;

  // ── Multi-select (pill typeahead) ─────────────────────────────────────────
  /** Enable multi-select: picked options become removable pills inside the control. */
  multiple?: boolean;
  /** Bindable array of selected ids (multi-select mode). */
  selected?: string[];
  /** Cap the number of selections (multi-select mode). */
  maxSelected?: number;
  /**
   * Message shown in the dropdown once `maxSelected` is reached (option/create rows are hidden).
   * Defaults to "You can select up to {maxSelected}.".
   */
  maxSelectedText?: string;
  /** Custom pill renderer; receives `(value, remove, disabled)`. */
  pillSnippet?: Snippet<[string, () => void, boolean]>;

  // ── Create + custom action rows ───────────────────────────────────────────
  /** Show a "Create …" row when the query has no exact match. Default `false`. */
  allowCreate?: boolean;
  /** Build the create-row label from the current query. */
  createLabel?: (query: string) => string;
  /** A persistent custom action row shown at the foot of the dropdown. */
  action?: ComboboxAction;
  /** Custom leading icon for the persistent action row. */
  actionIcon?: Snippet;

  // ── Validity messaging ────────────────────────────────────────────────────
  /**
   * Text shown, and announced, when the control is in error. Referenced by
   * `aria-describedby` on a group wrapping the control, and sets `aria-invalid`
   * while present.
   *
   * Placed on the group rather than on the `role="combobox"` element itself:
   * that element is rendered by `Input`, which derives its own description from
   * its own `onErrorMessage` / `infoMessage` props and exposes no seam for an
   * outside one. A group description is announced on entering the group rather
   * than on the control, which is weaker; pass `inputProperties.onErrorMessage`
   * instead when you want the message bound to the text field itself.
   */
  errorMessage?: string | null;
  /**
   * Persistent helper text describing the control. Referenced the same way, so
   * it is read before the user trips an error rather than only after.
   */
  infoMessage?: string | null;
  /**
   * Marks the control invalid without supplying a message, for a consumer
   * driving validity from a server or its own rules.
   */
  invalid?: boolean;
};

export type ComboboxEventProperties = {
  onselect?: (item: ComboboxItem) => void;
  /** @deprecated Use `onselect` instead. */
  onSelect?: (item: ComboboxItem) => void;
  oninput?: (value: string) => void;
  /** @deprecated Use `oninput` instead. */
  onInput?: (value: string) => void;
  onopen?: () => void;
  /** @deprecated Use `onopen` instead. */
  onOpen?: () => void;
  onclose?: () => void;
  /** @deprecated Use `onclose` instead. */
  onClose?: () => void;
  onkeydown?: (event: KeyboardEvent) => void;
  onfocus?: (event: FocusEvent) => void;
  onblur?: (event: FocusEvent) => void;
  /** Multi-select: fires whenever the selection changes (add, remove, or create). */
  onchange?: (selected: string[]) => void;
  /** @deprecated Use `onchange` instead. */
  onChange?: (selected: string[]) => void;
  /** Multi-select: fires when a value is added. */
  onadd?: (value: string) => void;
  /** @deprecated Use `onadd` instead. */
  onAdd?: (value: string) => void;
  /** Multi-select: fires when a value is removed. */
  onremove?: (value: string) => void;
  /** @deprecated Use `onremove` instead. */
  onRemove?: (value: string) => void;
  /** Fires when the create row is chosen, with the trimmed query. */
  oncreate?: (value: string) => void;
  /** @deprecated Use `oncreate` instead. */
  onCreate?: (value: string) => void;
};
