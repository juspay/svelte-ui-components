export type ChipInputProperties = MandatoryChipInputProperties &
  OptionalChipInputProperties &
  ChipInputEventProperties;

export type MandatoryChipInputProperties = {
  /**
   * The committed chips, in insertion order. Bindable. Dedup-only contract: the component's own
   * commit path (`addChip`) silently drops a value already present, so ChipInput never produces
   * duplicates itself. If a caller assigns a duplicate directly through the binding, dismiss
   * removes only the first matching occurrence rather than every occurrence with that text.
   */
  values: string[];
};

export type OptionalChipInputProperties = {
  /**
   * Names the draft field for assistive technology. ChipInput renders no visible label of its
   * own, so without this the control reaches the accessibility tree unnamed however the caption
   * beside it reads on screen. Pass the same words as that caption.
   */
  ariaLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  /**
   * Reach for this when a consumer's chips are prone to being ALMOST right -- a misspelled tag,
   * a near-correct email -- and forcing a delete-and-retype round trip for every small correction
   * would be annoying. When `true`, activating a committed chip (click, or Enter/Space once
   * tabbed to it) swaps it for an inline text field pre-filled with its current value: Enter or
   * blurring the field commits the edit back into `values`, Escape restores the original text and
   * leaves `values` untouched. An edit that comes back blank or duplicates another chip is
   * silently discarded, same as a blank/duplicate draft on add. Defaults to `false` -- chips stay
   * display-only and the only way to change one is still to delete it and retype it, unchanged
   * from before this prop existed.
   */
  editable?: boolean;
  testId?: string;
  classes?: string;
  /**
   * Text shown, and announced, when the chip collection is in error ("at most
   * five tags"). Referenced by `aria-describedby` on the group wrapping the
   * chips and the draft field, and sets `aria-invalid` while present.
   */
  errorMessage?: string | null;
  /**
   * Persistent helper text describing the whole control. Referenced the same
   * way, so it is read before the user trips an error rather than only after.
   */
  infoMessage?: string | null;
  /**
   * Marks the control invalid without supplying a message, for a consumer
   * driving validity from a server or its own rules.
   */
  invalid?: boolean;
};

export type ChipInputEventProperties = {
  onadd?: (value: string) => void;
  /** @deprecated Use `onadd` instead. */
  onAdd?: (value: string) => void;
  ondismiss?: (value: string) => void;
  /** @deprecated Use `ondismiss` instead. */
  onDismiss?: (value: string) => void;
  /**
   * Fires after an in-place edit (see `editable`) commits a value that actually changed. Not
   * fired when the edit is cancelled (Escape) or committed with the text unchanged.
   */
  onedit?: (value: string, previousValue: string) => void;
  /** @deprecated Use `onedit` instead. */
  onEdit?: (value: string, previousValue: string) => void;
  /** Fires alongside `onadd`/`ondismiss`/`onedit`, after any of them has already updated `values`. */
  onchange?: (values: string[]) => void;
  /** @deprecated Use `onchange` instead. */
  onChange?: (values: string[]) => void;
};
