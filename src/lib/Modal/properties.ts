import type { ScrollContainer } from '#lib/types.js';
import type { ButtonProperties } from '#lib/Button/properties.js';
import type { ModalTransition } from '#lib/types.js';
import type { Snippet } from 'svelte';

export type ModalSize = 'large' | 'medium' | 'small' | 'fit-content';
export type ModalAlign = 'top' | 'center' | 'bottom';
/**
 * Overrides ModalAnimation's default per-align entry transition ('top'/'bottom'
 * fly, 'center' fade). 'slide-up' and 'slide-down' reuse the same fly
 * distance/duration constants as bottom/top alignment respectively, so e.g. a
 * centered modal can slide up like a bottom sheet instead of just fading in.
 * Leave unset to keep the existing per-align default.
 */
export type ModalEntryAnimation = 'fade' | 'slide-up' | 'slide-down';

/**
 * 'alertdialog' is for a dialog that interrupts to demand an immediate
 * response (e.g. a destructive confirmation) -- semantically distinct from an
 * ordinary 'dialog' in how assistive tech announces it. See the `role` prop.
 */
export type ModalRole = 'dialog' | 'alertdialog';

export type ModalProperties = OptionalModalProperties & ModalEventProperties;

export type OptionalModalProperties = {
  /**
   * Focus destination snapshotted once per mounted open. Omit to restore the
   * previously focused element unchanged. A getter resolves once at actual
   * teardown, after dismissal/scroll cleanup; it must only return a target.
   * Explicit null, a null/throwing getter, or a disconnected/foreign-document
   * element skips restoration without falling back. Changes while mounted
   * apply to the next mount. Custom elements accept property assignment only.
   */
  restoreFocusTo?: HTMLElement | (() => HTMLElement | null) | null;
  /** Pull programmatic/background focus back into this modal while it owns the foreground. */
  containFocus?: boolean;
  /** Scroll owner, resolved once per open span. Omit for the overlay's ownerDocument.body.
   * Supply the embedded scroll element or a getter; explicit null means no lock.
   * Changing ownership while open takes effect on the next open, and teardown
   * always releases the originally acquired container. */
  scrollContainer?: ScrollContainer;
  /**
   * When true, a click or Enter/Space on the header's right image also calls `ondismiss`,
   * so one `ondismiss` handler covers the overlay, Escape, back-press and the header close
   * image. `onheaderrightimageclick` still fires first. Omit it for today's behaviour,
   * where the image calls only `onheaderrightimageclick`.
   */
  dismissOnHeaderRightImage?: boolean;
  size?: ModalSize;
  align?: ModalAlign;
  showOverlay?: boolean;
  supportHardwareBackPress?: boolean;
  enableTransition?: boolean;
  transitionType?: ModalTransition;
  /** Overrides the default per-align entry transition. See ModalEntryAnimation. Default: unset (per-align behavior). */
  entryAnimation?: ModalEntryAnimation;
  header?: {
    leftImage?: string;
    rightImage?: string;
    text?: string;
    testId?: string;
    buttonTestId?: string;
    /** Accessible name for the right header image's role="button" wrapper (e.g. a close control). Rendered as aria-label. */
    buttonAriaLabel?: string;
  };
  footer?: {
    primaryButton?: ButtonProperties;
    secondaryButton?: ButtonProperties;
  };
  /**
   * Milliseconds during which a repeat dismissal (overlay click, Escape, hardware
   * back-press) is dropped after one has fired. One window is shared by all three
   * paths. Read when each dismissal arrives, so a value changed while the modal
   * is open applies to the next one, without forgetting when the last fired.
   * Default: 700.
   */
  debounceTime?: number;
  leftImageTestId?: string;
  /** Accessible name for the left header image's role="button" wrapper (e.g. a back control). Rendered as aria-label. */
  leftImageAriaLabel?: string;
  /**
   * Accessible name for the independent native backdrop button, rendered as
   * `aria-label` -- same pattern as `leftImageAriaLabel` and
   * `header.buttonAriaLabel`. Only meaningful when the overlay is dismissible
   * (an `onoverlayclick` or `ondismiss` handler is supplied), which is the
   * only state where a backdrop action exists. Named dialogs keep that action
   * outside their Tab cycle; generic panels retain Enter/Space activation.
   * Default: "Dismiss modal".
   */
  overlayAriaLabel?: string;
  testId?: string;
  content?: Snippet;
  footerSnippet?: Snippet;
  classes?: string;
  /** CSS value applied to backdrop-filter on the overlay (e.g. "blur(6px)"). Exposed as --modal-overlay-backdrop-filter CSS var. Default: none (no blur). */
  overlayBackdropFilter?: string;
  /** When true, the overlay backdrop fades in on mount instead of appearing instantly. Pairs well with entryAnimation="slide-up" for a softer combined entrance. Default: false (current instant-appear behavior). */
  overlayFadeIn?: boolean;
  /** When true, mounts the overlay at document.body to escape clipping/stacking contexts. Default: false. */
  usePortal?: boolean;
  /** When true, locks the selected scrollContainer (default: ownerDocument.body) while the modal is mounted, restoring it on unmount. Default: true (matches prior unconditional behavior). Set false for a non-blocking modal that should allow background scroll. */
  lockScroll?: boolean;
  /** Milliseconds after mount to automatically fire onclose, e.g. for a transient success/confirmation modal. null (default) disables auto-dismiss. */
  autoDismissAfter?: number | null;
  /**
   * Accessible name for the modal, rendered as `aria-label` on the modal
   * content panel (the element carrying `role`/`aria-modal` when `role` is
   * set). Without it a screen reader announces an unnamed dialog. Default:
   * unset (no aria-label) -- matches today's behavior, where the panel has no
   * accessible name at all.
   */
  ariaLabel?: string;
  /**
   * `id` of the element that describes the modal, rendered as `aria-describedby`
   * on the modal content panel (the element carrying `role`/`aria-modal` when
   * `role` is set). An `alertdialog`'s message belongs here: without it a screen
   * reader announces the name and role but not what the dialog is asking.
   * Default: unset -- no `aria-describedby` is rendered, so an existing consumer
   * sees no DOM/ARIA change.
   *
   * The browser resolves the id inside the panel's own root, so the described
   * element must live in the same tree as the panel. In the web-component build
   * that means content supplied through the `content` snippet property, not
   * light-DOM content passed through the default `<slot>`, which sits outside
   * the shadow root and cannot be reached by id.
   */
  ariaDescribedby?: string;
  /**
   * ARIA role for the modal content panel. Default: unset -- the panel
   * renders no `role` and no `aria-modal` at all, byte-for-byte matching
   * behavior prior to this prop's introduction, so an existing consumer who
   * never touches `role` sees no panel role/aria-modal change. Set it explicitly (e.g.
   * `'dialog'` or `'alertdialog'`) to opt in: the panel then also carries
   * `aria-modal="true"`, since a role without aria-modal is not a complete
   * dialog announcement.
   */
  role?: ModalRole;
};

export type ModalEventProperties = {
  onclose?: () => void;
  /** @deprecated Use `onclose` instead. */
  onClose?: () => void;
  onheaderrightimageclick?: (event: MouseEvent) => void;
  /** @deprecated Use `onheaderrightimageclick` instead. */
  onHeaderRightImageClick?: (event: MouseEvent) => void;
  /** @deprecated Use `onheaderrightimageclick` instead. */
  onheaderRightImageClick?: (event: MouseEvent) => void;
  onheaderleftimageclick?: (event: MouseEvent) => void;
  /** @deprecated Use `onheaderleftimageclick` instead. */
  onHeaderLeftImageClick?: (event: MouseEvent) => void;
  /** @deprecated Use `onheaderleftimageclick` instead. */
  onheaderLeftImageClick?: (event: MouseEvent) => void;
  onprimarybuttonclick?: (event: MouseEvent) => void;
  /** @deprecated Use `onprimarybuttonclick` instead. */
  onPrimaryButtonClick?: (event: MouseEvent) => void;
  /** @deprecated Use `onprimarybuttonclick` instead. */
  onprimaryButtonClick?: (event: MouseEvent) => void;
  onsecondarybuttonclick?: (event: MouseEvent) => void;
  /** @deprecated Use `onsecondarybuttonclick` instead. */
  onSecondaryButtonClick?: (event: MouseEvent) => void;
  /** @deprecated Use `onsecondarybuttonclick` instead. */
  onsecondaryButtonClick?: (event: MouseEvent) => void;
  onoverlayclick?: () => void;
  /** @deprecated Use `onoverlayclick` instead. */
  onOverlayClick?: () => void;
  /** @deprecated Use `onoverlayclick` instead. */
  onoverlayClick?: () => void;
  onkeydown?: (event: KeyboardEvent) => void;
  /**
   * Fires on every path that dismisses the modal from the OUTSIDE: an overlay
   * click, the Escape key, and a hardware back-press. A superset of
   * onoverlayclick (backdrop click + Escape only) and onclose (hardware
   * back-press + autoDismissAfter only) -- wire this single callback instead
   * of both when all a consumer needs is "the modal wants to close". Both
   * existing events keep firing unchanged alongside it; autoDismissAfter's
   * timer still fires only onclose, not ondismiss, since that path is the
   * modal closing itself rather than something dismissing it.
   */
  ondismiss?: () => void;
};
