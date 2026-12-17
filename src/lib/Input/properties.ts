import type {
  CustomValidator,
  InputDataType,
  TextTransformer,
  ValidationState
} from '#lib/types.js';
import type { HTMLInputAttributes } from 'svelte/elements';
import type { Snippet } from 'svelte';

export type InputProperties = OptionalInputProperties &
  InputEventProperties &
  MandatoryInputProperties;

export type MandatoryInputProperties = {
  value: string;
};

export type OptionalInputProperties = {
  /** Preserve browser input/paste behavior and delegate validation/error state to
   * the host. The default keeps the existing library validation/phone formatting. */
  native?: boolean;
  /** Render only the native element, without component appearance or layout wrappers. */
  unstyled?: boolean;
  /** Native constraints and accessibility metadata on the actual field.
   * State/value/events remain owned by the component's dedicated props. */
  nativeAttrs?: Omit<
    HTMLInputAttributes,
    | Extract<keyof HTMLInputAttributes, `on${string}`>
    | 'class'
    | 'value'
    | 'oninput'
    | 'onchange'
    | 'onfocus'
    | 'onblur'
    | 'onfocusout'
    | 'onpaste'
    | 'onclick'
    | 'onkeydown'
    | 'type'
    | 'disabled'
    | 'required'
  >;
  /** Bindable reference to the actual input or textarea. */
  element?: HTMLInputElement | HTMLTextAreaElement | null;
  placeholder?: string | null;
  /**
   * Native input type, and the switch `validateInput` runs on.
   *
   * **Only `text`, `tel`, `password` and `email` are validated.** `number`,
   * `time`, `date`, `search` and `url` have no branch at all: they are always
   * reported Valid, `onErrorMessage` never shows for them, and the browser's own
   * constraint validation (`min`/`max`/`step`, the type's own parsing) is the
   * only thing checking the value. Supply `validators` if you need more.
   *
   * `tel` with no `validationPattern` checks only the characters a phone number
   * may contain -- digits, spaces, `+`, `-`, `.`, `()` -- and nothing about any
   * national format, so `+33 6 12 34 56 78` and `(555) 123-4567` are accepted.
   * Before 4.20 it silently required a ten-digit Indian mobile number. To ask for
   * that rule, or any other market's, pass the preset's patterns:
   *
   * ```svelte
   * <Input
   *   dataType="tel"
   *   validationPattern={TEL_PRESET_IN_MOBILE.valid}
   *   inProgressPattern={TEL_PRESET_IN_MOBILE.inProgress}
   * />
   * ```
   */
  dataType?: InputDataType;
  label?: string | null;
  /**
   * Rendered beside the label, right-aligned (a status Pill, a character
   * count, a short hint). It sits outside the `<label>`, so it never joins the
   * field's accessible name, but it stays readable to assistive tech. Mark a
   * purely decorative suffix `aria-hidden` yourself. Ignored without a
   * visible `label` (there is no label row for it to sit in).
   */
  labelSuffix?: Snippet;
  /**
   * Focuses the field once it exists, via a plain native `.focus()` —
   * deliberately not the exported `focus()` method, which also
   * `scrollIntoView`s smoothly; a field that already exists to be typed
   * into (a single-field dialog, say) does not need to scroll to itself.
   */
  autofocus?: boolean;
  onErrorMessage?: string | null;
  infoMessage?: string | null;
  validators?: CustomValidator[];
  disable?: boolean;
  /**
   * Renders the field read-only: the value can be focused, selected and copied but not
   * edited. Deliberately distinct from `disable`, which also removes the element from
   * the focus order and so cannot serve a select-all-to-copy affordance.
   */
  readonly?: boolean;
  /**
   * Native `spellcheck`. Defaults to `null`, which Svelte renders as "attribute
   * absent", so the browser default is unchanged for every existing consumer.
   * Pass `false` for fields holding code, JSON or identifiers, where red
   * squiggles are noise.
   */
  spellcheck?: boolean | null;
  validationPattern?: RegExp | null;
  inProgressPattern?: RegExp | null;
  addFocusColor?: boolean;
  /**
   * Native `maxlength`. Defaults to 1000. Pass `null` for no limit — a composer or
   * paste target that silently truncates long input is worse than an unbounded one,
   * and the attribute is rendered unconditionally otherwise.
   */
  maxLength?: number | null;
  minLength?: number;
  min?: number;
  max?: number;
  actionInput?: boolean;
  useTextArea?: boolean;
  /** Initial visible rows for the textarea (only applies when `useTextArea`). */
  rows?: number;
  /**
   * Grow/shrink the textarea to fit its content between `minRows` and `maxRows`
   * (only when `useTextArea`). Disables manual resizing while active.
   */
  autoResize?: boolean;
  /** Lower bound (in rows) when `autoResize` is on. Defaults to `rows`. */
  minRows?: number;
  /** Upper bound (in rows) when `autoResize` is on; beyond this the textarea scrolls. */
  maxRows?: number;
  /**
   * Manual resize-handle behaviour for the textarea. Defaults to `'none'` (unchanged from
   * before); forced to `'none'` when `autoResize` is on.
   */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  /** Show a live `current / maxLength` character counter beneath the field. */
  showCount?: boolean;
  autoComplete?: HTMLInputAttributes['autocomplete'];
  /**
   * Virtual-keyboard hint rendered as the native `inputmode` attribute
   * (e.g. `'numeric'` for OTP/PIN fields). Left off by default.
   */
  inputMode?: HTMLInputAttributes['inputmode'];
  name?: string;
  /** Field id, applied to the rendered `<input>`/`<textarea>` so the visible
   *  `<label>` can reference it. Wins over the auto-derived id. Omitting it is
   *  safe: the fallback appends a per-instance suffix from `$props.id()`, so
   *  fields that share a `name` (radio groups, repeated rows) still get unique
   *  ids. Note this names the FIELD, not the wrapper `<div>`. */
  id?: string;
  textTransformers?: TextTransformer[];
  textViewPresentation?: TextTransformer[];
  testId?: string;
  classes?: string;
  role?: string;
  /** Accessible name applied to the native input/textarea (aria-label). */
  ariaLabel?: string | null;
  ariaExpanded?: boolean;
  ariaAutocomplete?: 'none' | 'inline' | 'list' | 'both';
  ariaControls?: string | null;
  ariaActivedescendant?: string | null;
  /** Passive/clickable icon rendered inside the field on the leading edge (e.g. a search icon). */
  leftIcon?: Snippet;
  /** Passive/clickable icon rendered inside the field on the trailing edge (e.g. a clear button). */
  rightIcon?: Snippet;
  /**
   * Draws a built-in search glyph on the leading edge, in the text colour. A `leftIcon`
   * snippet wins when both are given. Omit it for no glyph, as before. Decoration only: it
   * does not change the input type, so pass `nativeAttrs={{ type: 'search' }}` yourself
   * if you want the native clear behaviour. Has no effect when `unstyled` is set.
   */
  searchable?: boolean;
  /**
   * Draws a clear button on the trailing edge while the field holds text and is neither
   * disabled nor read-only. Clicking empties the field, returns focus to it and calls
   * `oninput('')`, and dispatches a native `input` event on the field so listeners on the
   * element see it. A `rightIcon` snippet wins when both are given. The field keeps one
   * wrapper element and always reserves room on the trailing edge while `clearable` is on,
   * so text does not shift as the button appears. Has no effect when `unstyled` is set. Omit
   * it for no button, as before.
   */
  clearable?: boolean;
  /** Accessible name of the `clearable` button. Defaults to "Clear". */
  clearLabel?: string;
  /**
   * Waits this many milliseconds after the last keystroke before calling `oninput`. The
   * field and its bound `value` still update on every keystroke; only the callback is
   * delayed, so a search box can wait for a pause. Clearing through `clearable` calls
   * `oninput` at once. A queued call is dropped if the field's value changes by other means
   * (a parent resets it, a form reset) or if `debounceMs` changes. The `Event` passed to a
   * delayed call has already finished dispatching, so its `currentTarget` is null. Native
   * `input` events on the element are not delayed. Whole numbers above zero only; omit it for
   * a call on every keystroke, as before.
   */
  debounceMs?: number;
  /** When set, the leftIcon becomes a focusable button invoking this handler. */
  onlefticonclick?: () => void;
  /** @deprecated Use `onlefticonclick` instead. */
  onLeftIconClick?: () => void;
  /** When set, the rightIcon becomes a focusable button invoking this handler. */
  onrighticonclick?: () => void;
  /** @deprecated Use `onrighticonclick` instead. */
  onRightIconClick?: () => void;
  /** Accessible label for the clickable leftIcon button (defaults to a generic label). */
  leftIconLabel?: string;
  /** Accessible label for the clickable rightIcon button (defaults to a generic label). */
  rightIconLabel?: string;
  /**
   * Appends a required asterisk beside the label and sets `aria-required` and the
   * native `required` attribute on the field. This is the platform's own name and the
   * one every other form control in this library uses, so it is the spelling to reach
   * for. Wins over `mandatory` when both are supplied.
   */
  required?: boolean;
  /**
   * @deprecated Use `required`. This is the original spelling of the same concept and
   * keeps working unchanged, but the library settled on the platform's name once the
   * other form controls gained it. The `--input-mandatory-*` tokens and the
   * `.input-mandatory-asterisk` class keep their names: those are a separate public
   * surface, and renaming them would break every consumer theming the asterisk.
   */
  mandatory?: boolean;
  /** Forces the error border independent of validationPattern (server/runtime-driven errors). */
  forceError?: boolean;
};

export type InputEventProperties = {
  oninput?: (value: string, event: Event) => void;
  /** @deprecated Use `oninput` instead. */
  onInput?: (value: string, event: Event) => void;
  onfocus?: (event: FocusEvent) => void;
  /** @deprecated Use `onfocus` instead. */
  onFocus?: (event: FocusEvent) => void;
  onfocusout?: (event: FocusEvent) => void;
  /** @deprecated Use `onfocusout` instead. */
  onFocusout?: (event: FocusEvent) => void;
  onblur?: (event: FocusEvent) => void;
  /** @deprecated Use `onblur` instead. */
  onBlur?: (event: FocusEvent) => void;
  onpaste?: (event: ClipboardEvent) => void;
  /** @deprecated Use `onpaste` instead. */
  onPaste?: (event: ClipboardEvent) => void;
  onclick?: (event: MouseEvent) => void;
  /** @deprecated Use `onclick` instead. */
  onClick?: (event: MouseEvent) => void;
  onstatechange?: (state: ValidationState) => void;
  /** @deprecated Use `onstatechange` instead. */
  onStateChange?: (state: ValidationState) => void;
  onkeydown?: (event: KeyboardEvent) => void;
  /** @deprecated Use `onkeydown` instead. */
  onKeyDown?: (event: KeyboardEvent) => void;
};
