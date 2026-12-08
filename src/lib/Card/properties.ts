import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { AttrsEscapeHatch, LegacyAttrs } from '../types';

export type CardProperties = OptionalCardProperties;

/**
 * The attributes Card writes on its own root, named so each carries the prop to
 * use instead. Card spreads `attrs` first and these after, so an entry for one
 * of these keys has never reached the DOM — declaring them optional and
 * `string`-valued keeps that code compiling, and the `@deprecated` tag is what
 * makes the discard visible at the point it is written.
 */
type CardManagedAttrs = {
  /** @deprecated Card writes its own `class`. Use `classes`; this entry is discarded. */
  class?: string;
  /** @deprecated Card writes its own `style`. Use `cssVars`; this entry is discarded. */
  style?: string;
  /**
   * @deprecated Card derives `role` from `onclick`/`href` and writes it (or removes
   * it) itself. There is no prop for it; this entry is discarded.
   */
  role?: string;
  /**
   * @deprecated Card derives `tabindex` from `onclick`/`href` and writes it (or
   * removes it) itself. There is no prop for it; this entry is discarded.
   */
  tabindex?: string;
  /** @deprecated Card writes its own `href`. Use `href`; this entry is discarded. */
  href?: string;
  /** @deprecated Card writes its own `target`. Use `target`; this entry is discarded. */
  target?: string;
  /** @deprecated Card writes its own `rel`. Use `rel`; this entry is discarded. */
  rel?: string;
  /** @deprecated Card writes its own `onclick`. Use `onclick`; this entry is discarded. */
  onclick?: string;
  /**
   * @deprecated Card binds its own `onkeydown` on an interactive card, to make
   * Enter and Space activate it. There is no prop for it; this entry is discarded.
   */
  onkeydown?: string;
  /** @deprecated Card writes its own `data-pw`. Use `testId`; this entry is discarded. */
  'data-pw'?: string;
  /** @deprecated Card writes its own `testID`. Use `testId`; this entry is discarded. */
  testID?: string;
};

/**
 * `attrs` with Card's managed attributes rejected instead of deprecated — the
 * shape the prop takes in the next major (#576). Annotate an object with it to
 * get the compile error today.
 */
export type CardStrictAttrs = AttrsEscapeHatch<Extract<keyof CardManagedAttrs, string>>;

export type MandatoryCardProperties = Record<string, never>;

export type OptionalCardProperties = {
  /** Keep host-authored card composition without default appearance/content wrappers. */
  unstyled?: boolean;
  /** Explicitly keyboard-interactive even when interaction is focus/key driven. */
  interactive?: boolean;
  nativeAttrs?: Omit<
    HTMLAttributes<HTMLElement>,
    'class' | 'style' | 'role' | 'tabindex' | 'onclick' | 'onkeydown'
  >;
  onkeydown?: (event: KeyboardEvent) => void;
  /**
   * Main content body of the card. Rendered inside the `.card-content` container.
   */
  children?: Snippet;
  title?: string;
  description?: string;
  /**
   * Optional snippet rendered in place of the `title` string, inside the same
   * `.card-title` container. When provided, `title` is not rendered — the snippet
   * takes priority — and the header row is shown even if `title` is omitted
   * entirely. Use this when the title needs markup a string prop cannot carry:
   * rich text, an inline icon, or a test hook such as `data-pw` /
   * `use:testAttributes` that must sit on the title element itself.
   */
  titleSnippet?: Snippet;
  /**
   * Optional snippet rendered in place of the `description` string, inside the
   * same `.card-description` container. When provided, `description` is not
   * rendered. Like `titleSnippet`, this exists for descriptions that need markup
   * or a test hook on the element itself.
   */
  descriptionSnippet?: Snippet;
  classes?: string;
  /** Renders as `data-pw` on the root element for Playwright test selection. */
  testId?: string;
  /**
   * When provided (and `href` is not) the root element becomes an interactive `<div>`:
   * `role="button"`, `tabindex=0`, and keydown (Enter/Space) triggers the handler.
   * When `href` is also provided, the root renders as a native `<a>` instead (see
   * `href`) and this synthetic role/tabindex/keydown shim is skipped, since anchor
   * semantics already cover focus and Enter-activation; `onclick` still fires either
   * way. When neither `onclick` nor `href` is provided the root is a plain `<div>`
   * with no interactive attributes, so existing consumers see zero behaviour change.
   */
  onclick?: (event: MouseEvent) => void;
  /**
   * Render the card root as an `<a>` styled identically, instead of a `<div>`. Use
   * for card-styled links/navigation. When set, the root is natively focusable and
   * Enter-activates, so the `role="button"`/`tabindex`/keydown shim used for a
   * clickable `<div>` (see `onclick`) is not applied. `onclick` (if also provided)
   * still fires alongside navigation. Omitted by default, so existing consumers are
   * unaffected.
   */
  href?: string;
  /** Anchor target (only applied when `href` is set), e.g. `_blank`. */
  target?: string;
  /** Anchor rel (only applied when `href` is set). Defaults to `noopener noreferrer` when `target="_blank"`. */
  rel?: string;
  /**
   * Snippet rendered at the top-right of the header row, alongside title/description.
   * When omitted the header row is unchanged (title block takes full width).
   */
  headerRight?: Snippet;
  /**
   * Snippet rendered in a `<footer class="card-footer">` element below the content area.
   * When omitted no footer element is rendered.
   */
  footer?: Snippet;
  /**
   * When true, the root `.card` element gets `height: 100%` and becomes a flex column
   * so the content area grows to fill the remaining space. Defaults to false.
   */
  stretch?: boolean;
  /**
   * `'raised'` lifts the card onto a surface with a soft shadow, so a page does not copy
   * `--card-background` and `--card-box-shadow` onto each card. Omit it for today's flat
   * card, unchanged. Reflected on the root element as `data-variant`. Set the look once
   * with `--card-raised-background` and `--card-raised-box-shadow`; an explicit
   * `--card-background` or `--card-box-shadow` still wins.
   */
  variant?: 'raised';
  /**
   * When true, the `.card-content` area becomes vertically scrollable with a
   * configurable `max-height` (default 400px via `--card-content-max-height`).
   * The content div receives `role="region"`, `aria-label="Scrollable card content"`,
   * and `tabindex="0"` so keyboard users can focus and scroll the overflowing region.
   * Defaults to false.
   */
  scrollable?: boolean;
  /**
   * Per-instance CSS custom properties applied as inline style on the root `.card`.
   * Keys must be CSS variable names (e.g. `--bottom-sections-count`); values are
   * emitted verbatim. This lets a consumer feed a dynamic, per-instance value into a
   * recipe class whose selectors or media queries read that variable — something a
   * static `classes` string cannot express. When omitted, no `style` attribute is
   * rendered, so existing consumers are unchanged.
   */
  cssVars?: Record<string, string | number>;
  /**
   * Arbitrary attributes spread onto the card root — `data-*`/`aria-*` (or any
   * other) attribute names mapped to string values. For consumers that key
   * off attribute-selector CSS (`[data-state="waiting"]`, `[data-density]`,
   * `[data-offline]`) the way the rest of their app does, instead of adding a
   * second `classes` modifier for the same state. Applied before Card's own
   * `class`/`style`/`data-pw`/`testID`/`role`/`tabindex`/`href`/`target`/`rel`/
   * `onclick`/`onkeydown` attributes, so an entry here can never override one
   * of those. Those keys are deprecated rather than rejected, so code that
   * passes one keeps compiling exactly as before while saying, where it is
   * written, that it has no effect. `CardStrictAttrs` rejects them outright
   * for consumers who want that today. Omitted by default, so existing
   * consumers render exactly the same attributes as before.
   */
  attrs?: LegacyAttrs<CardManagedAttrs>;
  /**
   * Overrides the tag `svelte:element` renders for the card root — e.g.
   * `'figure'` for a card whose root needs real `<figure>` sectioning-content
   * semantics, without a separate wrapper element around a `<div>`-rooted
   * Card.
   *
   * This does NOT provide a place for a `<figcaption>`: `children` is always
   * wrapped in an inner `.card-content` div (and `title`/`headerRight` in
   * `.card-header`, `footer` in a `<footer>` element), so a `<figcaption>`
   * passed through any of those slots is not a direct child of the `<figure>`
   * root and per spec is not exposed as its caption by any browser or
   * assistive technology — do not put one there. If a `<figure>` needs a real
   * caption today, wrap a plain (non-`as="figure"`) Card in your own
   * `<figure>`/`<figcaption>` pair instead; Card has no caption slot.
   *
   * When omitted, the root keeps its existing behaviour exactly: `'a'` when
   * `href` is set, `'div'` otherwise. Setting `as` to anything other than
   * `'a'` renders that tag instead and suppresses the anchor
   * attributes/behaviour — `href`/`target`/`rel` are not rendered on it, and
   * the synthetic `role="button"`/`tabindex`/keydown shim applies instead
   * when `onclick` is provided, the same as a plain interactive `<div>`.
   * Setting `as="a"` renders an `<a>` with `href`/`target`/`rel` when `href`
   * is also set; with `as="a"` but no `href` there is nothing to navigate
   * to, so the element gets the same interactive-div keyboard shim an
   * `onclick`-only `<div>` gets instead of anchor semantics it can't have.
   */
  as?: 'div' | 'a' | 'figure';
};
