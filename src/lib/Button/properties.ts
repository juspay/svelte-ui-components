import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

export type LoaderType = 'Circular' | 'ProgressBar';

/** Visual style of the button. Maps to a built-in palette via `--button-*` variables. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'brand';

/** Size preset controlling padding/height/font-size. */
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProperties = OptionalButtonProperties & ButtonEventProperties;

export type OptionalButtonProperties = {
  /** Render only the native element, without component appearance or layout wrappers. */
  unstyled?: boolean;
  /** Extra native attributes on the actual control, never the wrapper.
   * Dedicated props retain precedence for managed behavior and accessibility. */
  nativeAttrs?: Omit<
    HTMLButtonAttributes & HTMLAnchorAttributes,
    'class' | 'onclick' | 'disabled' | 'href' | 'type' | 'target' | 'rel'
  >;
  /** Bindable reference to the actual button or anchor. */
  element?: HTMLButtonElement | HTMLAnchorElement | null;
  /** Class names applied to the actual control rather than its wrapper. */
  elementClasses?: string;
  text?: string;
  /**
   * Visual style: `primary` (default, filled), `secondary` (outlined), `ghost`
   * (transparent), `destructive` (danger), `brand` (transparent chassis for gradient CTAs —
   * pair with a `--button-background` gradient). Each maps to the `--button-*` variables, so an
   * explicit `--button-color` / `classes` override always wins over the variant default.
   */
  variant?: ButtonVariant;
  /** Size preset: `sm` / `md` (default) / `lg`. Controls padding, height, and font size. */
  size?: ButtonSize;
  /** Square padding for an icon-only button. Pair with `ariaLabel` for accessibility. */
  iconOnly?: boolean;
  /** Stretch the button to the full width of its container. */
  fullWidth?: boolean;
  /**
   * Let the button be narrower than its label. By default a button is as wide as its label
   * (which does not wrap), so inside a parent narrower than the label (a flex row, a grid cell or
   * a plain block) it can never give width back and a long label overflows its parent. With
   * `shrinkable` the button still hugs a label that fits, but a label that does not is truncated
   * with an ellipsis inside whatever width the parent offers. The button is capped at
   * `var(--button-max-width, 100%)` of that width.
   *
   * Only the `text` label is truncated: custom `children` content has to manage its own overflow.
   * Wrapping with `--button-white-space: normal` works without this prop; with it, a single word
   * wider than the parent is clipped instead of overflowing. On an `iconOnly` button it changes
   * nothing while the square fits; in a narrower parent the padding gives way before the glyph does.
   */
  shrinkable?: boolean;
  /**
   * Render the button as an `<a>` styled identically. Use for button-styled links/navigation.
   * When set, `type` is ignored; a disabled link is rendered inert via `aria-disabled`.
   */
  href?: string;
  /** Anchor target (only with `href`), e.g. `_blank`. */
  target?: string;
  /** Anchor rel (only with `href`). Defaults to `noopener noreferrer` when `target="_blank"`. */
  rel?: string;
  /**
   * Show a loading state: renders the circular loader, sets `aria-busy`, and disables the
   * button. Preferred over the legacy `showLoader`/`loaderType` pair.
   */
  loading?: boolean;
  /**
   * Render the `text` as raw HTML. Defaults to `false` (safe plain-text rendering). Only enable
   * for trusted, non-user-derived markup.
   */
  allowHtml?: boolean;
  /** @deprecated Use `disabled` instead. Retained for backward compatibility. */
  enable?: boolean;
  /** @deprecated Prefer `loading`. Shows a loader; pair with `loaderType`. */
  showLoader?: boolean;
  /**
   * @deprecated Used with `showLoader`. `'Circular'` or `'ProgressBar'`. Accepts `null`, the 1.x
   * default; see `legacyLoaderDisables`.
   */
  loaderType?: LoaderType | null;
  /**
   * 1.x and 2.x behaviour for `showLoader` without a `loaderType` (unset or `null`): the
   * button is disabled, without a spinner and without dimming. Defaults to `true`, so an
   * upgrading consumer keeps it. Pass `false` for the 4.0 to 4.65 behaviour, where such a
   * `showLoader` has no effect.
   */
  legacyLoaderDisables?: boolean;
  /**
   * Opt in to 1.x behaviour for a disabled button's font: keep the button's own size and weight
   * instead of its container's (`--disabled-font-*` otherwise default to `inherit`). Defaults to
   * `false`. For consumers moving from 1.x.
   */
  disabledKeepsFont?: boolean;
  /** @deprecated Drives the progress-bar animation when `loaderType='ProgressBar'`. */
  showProgressBar?: boolean;
  type?: 'submit' | 'reset' | 'button';
  testId?: string;
  icon?: Snippet;
  /**
   * Source of a monochrome `.svg` drawn before the label in the text colour, so a page does
   * not build an `Img` inside an `icon` snippet. It is decoration: empty alternative text.
   * When set it replaces the `icon` snippet (a custom element always passes an icon slot, so
   * the source has to win for it to show there). Sized by `--button-icon-size`, 16px by
   * default. Omit it for no picture, as before.
   */
  iconSrc?: string;
  children?: Snippet;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  /**
   * `aria-controls`: the id of the region this button governs. Pair with
   * `ariaExpanded` on a disclosure button so assistive tech can reach what it opens.
   */
  ariaControls?: string;
  /**
   * Native `aria-haspopup`. Needed when the button is the trigger for a menu, listbox or
   * dialog — Menu hands exactly this to its `trigger` snippet.
   */
  ariaHaspopup?: 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog' | boolean;
  ariaSelected?: boolean;
  /**
   * Native `aria-pressed`, for a toggle button (a chip that stays on once
   * picked). `aria-selected` only means something on option/tab/row roles, so a
   * plain button that toggles wants this instead.
   */
  ariaPressed?: boolean;
  /**
   * Native `aria-busy`, for a control that stays usable while related data loads.
   * Deliberately separate from `loading`, which also renders the spinner and
   * disables the button — a trigger whose *contents* are still loading must stay
   * clickable, so it cannot express that state through `loading`.
   */
  ariaBusy?: boolean;
  role?: string;
  /**
   * Native `title`, rendered as the browser's own hover tooltip. Distinct from
   * `ariaLabel`, which names the control for assistive tech without any visible
   * affordance; an icon-only button generally wants both.
   */
  title?: string;
  /**
   * Opt-in sr-only status region (`role="status" aria-live="polite"`) rendered
   * beside the button, never around it -- e.g. "Copied" after a copy button's
   * click, announced without re-announcing the button itself. Rendered only
   * when set (an empty string still renders an emptied region, which is how a
   * caller keeps it mounted before the first announcement, as a live region
   * must be). The sentence is the caller's; nothing is hardcoded here.
   */
  statusText?: string;
  /** Test id on the status region (see `statusText`). */
  statusTestId?: string;
  /**
   * Opt-in: track an async `onclick`. When `true` and the handler returns a Promise, the button
   * shows the loader (`aria-busy`, disabled) and ignores clicks until the Promise settles, so a
   * caller needs no in-flight flag of its own. A Promise that resolves `false`, or rejects,
   * counts as a failure: with `errorMessage` set an error toast shows; without it a rejection is
   * re-thrown and `false` is ignored. Off by default, so a handler that awaits a modal or a
   * navigation leaves the button enabled exactly as it always did.
   */
  trackPending?: boolean;
  /**
   * Error toast text for a tracked async `onclick` that resolves `false` or rejects (see
   * `trackPending`; it has no effect without it).
   * Unset shows no toast.
   */
  errorMessage?: string;
  disabled?: boolean;
  classes?: string;
  /**
   * Inline style applied to the outer `.button-container`. Use for per-instance
   * dynamic values a static class can't express — e.g. a CSS custom property
   * driven by runtime state (`--offset: {n}px`). Prefer `classes` / `--button-*`
   * tokens for anything static.
   */
  style?: string;
};

export type ButtonEventProperties = {
  /**
   * Click handler. With `trackPending` set, a handler that returns a Promise puts the button in
   * its busy state until the Promise settles (see `trackPending`). Without it the return value is
   * ignored, as before. The type is `unknown` so a handler such as `() => list.push(x)` keeps
   * compiling.
   */
  onclick?: (event: MouseEvent) => unknown;
  /** Fires when a key is pressed down while the button has focus. */
  onkeydown?: (event: KeyboardEvent) => void;
  /** Fires when a key is released while the button has focus. */
  onkeyup?: (event: KeyboardEvent) => void;
  /** Fires when a mouse button is pressed down on the button. */
  onmousedown?: (event: MouseEvent) => void;
  /** Fires when a mouse button is released over the button. */
  onmouseup?: (event: MouseEvent) => void;
  /** Fires when the pointer leaves the button area. */
  onmouseleave?: (event: MouseEvent) => void;
  /** Fires when a touch point is placed on the button. */
  ontouchstart?: (event: TouchEvent) => void;
  /** Fires when a touch point is removed from the button. */
  ontouchend?: (event: TouchEvent) => void;
};
