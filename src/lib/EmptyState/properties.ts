import type { Snippet } from 'svelte';

export type EmptyStateProperties = MandatoryEmptyStateProperties & OptionalEmptyStateProperties;

export type MandatoryEmptyStateProperties = {
  /**
   * Fallback text title rendered when `titleSnippet` is not provided.
   * This prop is required for backward-compatibility. When `titleSnippet` is supplied,
   * `title` is still required by TypeScript but its value is not rendered — the snippet
   * takes priority. Pass an empty string (`title=""`) as the minimal valid value when
   * using `titleSnippet`.
   */
  title: string;
};

export type OptionalEmptyStateProperties = {
  /** Render caller-owned layout and named snippets without styled slot wrappers.
   * Fallback title/description semantics and root test hooks remain available.
   * Omit to retain the existing styled EmptyState layout. */
  unstyled?: boolean;
  description?: string;
  icon?: Snippet;
  children?: Snippet;
  classes?: string;
  testId?: string;
  /**
   * Sets sane padding/gap defaults for the placeholder's context, without
   * requiring a wrapper class. Omit for today's default sizing (unchanged).
   * `'page'` is roomier, for a full route/view standing in for its content.
   * `'panel'` is tighter, for a constrained panel, popover, or rail.
   * Exposed on the root element as `data-density` so a consumer's own CSS can
   * target it too. Either default can still be overridden per-instance with
   * `--empty-state-padding` / `--empty-state-gap`, which always take priority.
   */
  density?: 'page' | 'panel';
  /**
   * Renders the title as a real heading, `<h1>`-`<h6>`, for a page outline.
   * Omitted -- or anything but an integer 1-6, e.g. from a web-component
   * attribute -- keeps the plain `<div>` title every version before this
   * rendered. The heading keeps the title's own size, weight, colour and
   * (via `--empty-state-title-line-height`, default `inherit`) line height,
   * so a global `h1..h6` rule doesn't restyle it.
   */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * Optional snippet that replaces the `title` string at render time.
   * When provided, the mandatory `title` prop is still required for backward-compatibility
   * but its value is not rendered — the snippet takes full priority.
   * Use this when the title needs rich markup (e.g. formatted text, icons inline).
   */
  titleSnippet?: Snippet;
  /**
   * Applies the "no data" look for a page or panel that stands in for missing content:
   * roomier vertical padding, a centred column of actions, a spaced title, and a
   * description capped to a readable width. Omit it for today's look, unchanged.
   * Exposed on the root element as `data-variant`. Every value it sets is a
   * `--empty-state-nodata-*` token, so it can be tuned per instance. It does not read the
   * plain `--empty-state-padding` or `--empty-state-description-max-width`, and it replaces the
   * actions area's `display`, `flex-direction` and `align-items` tokens (the other
   * `--empty-state-actions-*` tokens still apply). Its padding replaces `density`'s padding,
   * but `density`'s gap still applies.
   */
  variant?: 'nodata';
  /**
   * Source of a picture drawn above the title. When set it replaces the `icon` snippet (styled mode only; ignored when `unstyled`); a
   * custom element always passes an icon slot, so the picture has to win for it to show
   * there. Omit it for no picture, as before.
   */
  illustration?: string;
  /** Alternative text for `illustration`. Defaults to empty, which marks the picture as decoration. */
  illustrationAlt?: string;
  /**
   * The picture's own width in pixels. With `illustrationHeight` it reserves the picture's
   * box before the file arrives, so the page does not jump when it loads. Ignored unless
   * both are positive whole numbers.
   */
  illustrationWidth?: number;
  /** The picture's own height in pixels. See `illustrationWidth`. */
  illustrationHeight?: number;
  /**
   * Optional snippet that replaces the `description` string at render time.
   * When provided, `description` is silently discarded — only one is rendered.
   * Use this when the description needs rich markup (e.g. links, emphasis).
   */
  descriptionSnippet?: Snippet;
};
