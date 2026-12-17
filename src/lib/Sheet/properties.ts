import type { ScrollContainer } from '#lib/types.js';
import type { Snippet } from 'svelte';

export type SheetSide = 'left' | 'right' | 'top' | 'bottom' | 'center';

export type SheetProperties = MandatorySheetProperties &
  OptionalSheetProperties &
  SheetEventProperties;

export type MandatorySheetProperties = {
  content: Snippet;
};

export type OptionalSheetProperties = {
  /** Scroll owner, resolved once per open span. Omit for the overlay's ownerDocument.body.
   * Supply the embedded scroll element or a getter; explicit null means no lock.
   * Changing ownership while open takes effect on the next open, and teardown
   * always releases the originally acquired container. */
  scrollContainer?: ScrollContainer;
  open?: boolean;
  side?: SheetSide;
  title?: string;
  showOverlay?: boolean;
  /**
   * Whether clicking outside the panel dismisses the sheet, independent of
   * `showOverlay`'s visual tint. Defaults to mirroring `showOverlay`, so
   * existing behavior is unchanged unless this is set explicitly. Set this to
   * `true` alongside `showOverlay={false}` for a dismissible sheet with no
   * dimming backdrop — e.g. an anchored dropdown-style panel.
   */
  dismissOnOutsideClick?: boolean;
  /**
   * Accessible name (rendered as `aria-label`) for the overlay's `role="button"`
   * wrapper. Only meaningful when the overlay is dismissible
   * (`dismissOnOutsideClick`) — that's the only state where the overlay is
   * announced as a button at all (see Accessibility below). Defaults to
   * `"Close sheet"`; override for a more specific or localized wording.
   */
  overlayAriaLabel?: string;
  showCloseButton?: boolean;
  /**
   * Renders `title` through a real `<h1>`-`<h6>` heading element instead of
   * the default `<span>`. Omit to keep the existing `<span>` markup
   * unchanged — the default when this prop is not set. Set it to the level
   * that is correct in the surrounding document outline (a sheet opened from
   * a page whose top-level heading is an `<h1>` typically wants `2`).
   */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  testId?: string;
  footer?: Snippet;
  classes?: string;
};

export type SheetEventProperties = {
  onclose?: () => void;
  /** @deprecated Use `onclose` instead. */
  onClose?: () => void;
  /** Called once after the open transition has fully completed. */
  onafteropen?: () => void;
  /** @deprecated Use `onafteropen` instead. */
  onAfterOpen?: () => void;
  /** Called once after the close transition has fully completed. */
  onafterclose?: () => void;
  /** @deprecated Use `onafterclose` instead. */
  onAfterClose?: () => void;
};
