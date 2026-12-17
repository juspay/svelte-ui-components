import type { Snippet } from 'svelte';
import type { AttrsEscapeHatch, LegacyAttrs } from '../types';

export type PillProperties = MandatoryPillProperties & OptionalPillProperties & PillEventProperties;

/**
 * The attributes Pill writes on its own root, named so each carries the prop to
 * use instead. Pill spreads `attrs` first and these after, so an entry for one
 * of these keys has never reached the DOM — declaring them optional and
 * `string`-valued keeps that code compiling, and the `@deprecated` tag is what
 * makes the discard visible at the point it is written.
 */
type PillManagedAttrs = {
  /** @deprecated Pill writes its own `class`. Use `classes`; this entry is discarded. */
  class?: string;
  /**
   * @deprecated Pill always supplies `type="button"` on a `<button>` root, so a
   * pill never submits a form by accident. There is no prop for it; this entry
   * is discarded.
   */
  type?: string;
  /** @deprecated Pill writes its own `data-pw`. Use `testId`; this entry is discarded. */
  'data-pw'?: string;
  /** @deprecated Pill writes its own `testID`. Use `testId`; this entry is discarded. */
  testID?: string;
  /**
   * @deprecated Pill derives `role` from whether it is interactive on a
   * non-button root. There is no prop for it; this entry is discarded.
   */
  role?: string;
  /**
   * @deprecated Pill derives `tabindex` from whether it is interactive on a
   * non-button root. There is no prop for it; this entry is discarded.
   */
  tabindex?: string;
  /** @deprecated Pill writes its own `title`. Use `title`; this entry is discarded. */
  title?: string;
  /** @deprecated Pill derives `aria-disabled` from `disabled`; this entry is discarded. */
  'aria-disabled'?: string;
  /** @deprecated Pill derives `aria-expanded` from `ariaExpanded`; this entry is discarded. */
  'aria-expanded'?: string;
  /** @deprecated Pill derives `aria-pressed` from `ariaPressed`; this entry is discarded. */
  'aria-pressed'?: string;
  /** @deprecated Pill writes its own `onclick`. Use `onclick`; this entry is discarded. */
  onclick?: string;
  /**
   * @deprecated Pill binds its own `onkeydown` on an interactive non-button
   * root, to make Enter and Space activate it. There is no prop for it; this
   * entry is discarded.
   */
  onkeydown?: string;
};

/**
 * `attrs` with Pill's managed attributes rejected instead of deprecated — the
 * shape the prop takes in the next major (#576). Annotate an object with it to
 * get the compile error today.
 */
export type PillStrictAttrs = AttrsEscapeHatch<Extract<keyof PillManagedAttrs, string>>;

export type MandatoryPillProperties = {
  text: string;
};

/**
 * Semantic tone for a status/category chip. Each tone maps to a
 * `--pill-tone-{tone}-background` / `--pill-tone-{tone}-color` pair (documented, with a built-in
 * default) instead of a hand-rolled `tone-*` class repeated at every call site. An explicit
 * `--pill-background` / `--pill-color` (set directly or via `classes`) always wins over the tone
 * default — the same precedence Button's `variant` already uses relative to `--button-color`.
 */
export type PillTone = 'accent' | 'ok' | 'warn' | 'danger' | 'muted';

/**
 * Root element for a label or single-action pill. The default div is a label,
 * or a keyboard-operable button role when onclick is supplied. A button root
 * uses native activation. Interactive dismissible pills use a neutral container
 * with independent native primary and dismiss buttons.
 */
export type PillRootTag = 'div' | 'button';

export type OptionalPillProperties = {
  /** Opt-in inline root without widening the released as discriminator. */
  inline?: boolean;
  /** Retain host-authored tag/control appearance without default pill styling. */
  unstyled?: boolean;
  dismissible?: boolean;
  disabled?: boolean;
  /**
   * Semantic tone applied via themeable `--pill-tone-{tone}-background` / `-color` CSS
   * variables. Unset by default, which renders exactly as before — no tone class, no CSS
   * variable set. See `PillTone` for the mapping and override precedence.
   */
  tone?: PillTone;
  /**
   * Root element for a label or single action. Defaults to 'div'; 'button' uses
   * native keyboard activation and focus. Dismissible pills use a neutral div
   * container. When onclick is supplied, that container holds independent native
   * primary and dismiss buttons, including when as='button'.
   */
  as?: PillRootTag;
  /**
   * Expanded state of a disclosure chip, rendered as `aria-expanded`. Applied only when the
   * pill is interactive (a `button` root, or a `div` with `onclick`), since the attribute is
   * meaningless on a plain label. Omitted by default.
   */
  ariaExpanded?: boolean;
  /**
   * Pressed state of a toggle chip, rendered as `aria-pressed`. Applied only when the pill
   * is interactive, for the same reason as `ariaExpanded`. Omitted by default.
   */
  ariaPressed?: boolean;
  testId?: string;
  title?: string;
  dismissIcon?: Snippet;
  /**
   * Accessible name of the dismiss control. Defaults to "Dismiss"; pass a translated
   * string for localised products. Blank values fall back to the default.
   */
  dismissLabel?: string;
  /**
   * A Svelte snippet rendered immediately before the text label inside a
   * `<span class="pill-leading-icon">` wrapper. Use for icons, logos, or any
   * inline decoration. The wrapper does not receive `aria-hidden` — leave
   * accessibility attributes on the icon itself.
   */
  leadingIcon?: Snippet;
  classes?: string;
  /**
   * Arbitrary attributes spread onto the pill root — `data-*`/`aria-*` (or any
   * other) attribute names mapped to string values. For consumers that key off
   * attribute-selector CSS (`[data-state="waiting"]`, `[data-density]`) the way
   * the rest of their app does, instead of wrapping Pill in an extra element
   * just to hold the attribute, or adding a second `classes` modifier for the
   * same state. Applied before Pill's own `class`/`onclick`/`onkeydown`/
   * `role`/`tabindex`/`aria-disabled`/`data-pw`/`title`/`testID` attributes, so
   * an entry here can never override one of those. Those keys are deprecated
   * rather than rejected, so code that passes one keeps compiling exactly as
   * before while saying, where it is written, that it has no effect.
   * `PillStrictAttrs` rejects them outright for consumers who want that today.
   * Omitted by default, so existing consumers render exactly the same
   * attributes as before.
   */
  attrs?: LegacyAttrs<PillManagedAttrs>;
};

export type PillEventProperties = {
  onclick?: (event: MouseEvent) => void;
  ondismiss?: () => void;
  /** @deprecated Use `ondismiss` instead. */
  onDismiss?: () => void;
};
