<script lang="ts">
  import { getModalDefaults, resolveModalScrollContainer } from './modalDefaults';
  import type { ModalProperties } from './properties';
  import { onMount, onDestroy, tick } from 'svelte';
  import ModalAnimation from '#lib/Animations/ModalAnimation.svelte';
  import OverlayAnimation from '#lib/Animations/OverlayAnimation.svelte';
  import { createDebouncer, acquireScrollLock, resolveScrollContainer } from '../utils';
  import { focusEntryPoint, focusTrapTabTarget, getActiveElement } from '../_interaction/focus';
  import {
    registerDismissible,
    isTopmostDismissible,
    eventHitsInside
  } from '../_interaction/dismissal';
  import Button from '#lib/Button/Button.svelte';
  import Img from '#lib/Img/Img.svelte';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let overlayDiv: HTMLDivElement | null = $state(null);
  let overlayButton: HTMLButtonElement | null = $state(null);
  let modalContent: HTMLDivElement | null = $state(null);
  let backPressed = $state(false);
  // Captured in onMount right before focus moves in, restored in onDestroy.
  // Not $state: it's read-once bookkeeping for the mount/destroy pair, not
  // something the template reacts to.
  let previouslyFocusedElement: HTMLElement | null = null;
  let mountedRestoreFocusTo: ModalProperties['restoreFocusTo'];
  let restoreFocusDocument: Document | null = null;

  let {
    restoreFocusTo,
    containFocus = false,
    size = 'fit-content',
    align = 'center',
    showOverlay = true,
    supportHardwareBackPress = false,
    enableTransition = true,
    transitionType = 'ALL',
    entryAnimation,
    header = {},
    footer,
    debounceTime = 700,
    leftImageTestId,
    leftImageAriaLabel,
    testId,
    content,
    footerSnippet,
    onclose: oncloseProp,
    onClose: onCloseLegacy,
    onheaderrightimageclick: onheaderrightimageclickProp,
    onheaderRightImageClick: onheaderRightImageClickLegacy,
    onHeaderRightImageClick: onHeaderRightImageClickLegacy,
    onheaderleftimageclick: onheaderleftimageclickProp,
    onheaderLeftImageClick: onheaderLeftImageClickLegacy,
    onHeaderLeftImageClick: onHeaderLeftImageClickLegacy,
    onprimarybuttonclick: onprimarybuttonclickProp,
    onprimaryButtonClick: onprimaryButtonClickLegacy,
    onPrimaryButtonClick: onPrimaryButtonClickLegacy,
    onsecondarybuttonclick: onsecondarybuttonclickProp,
    onsecondaryButtonClick: onsecondaryButtonClickLegacy,
    onSecondaryButtonClick: onSecondaryButtonClickLegacy,
    onoverlayclick: onoverlayclickProp,
    onoverlayClick: onoverlayClickLegacy,
    onOverlayClick: onOverlayClickLegacy,
    onkeydown,
    ondismiss,
    dismissOnHeaderRightImage = false,
    classes,
    overlayBackdropFilter,
    overlayFadeIn = false,
    usePortal = false,
    lockScroll = true,
    scrollContainer,
    autoDismissAfter = null,
    ariaLabel,
    ariaDescribedby,
    role,
    overlayAriaLabel
  }: ModalProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onclose = $derived(
    resolveDeprecatedProp('Modal', 'onClose', 'onclose', onCloseLegacy, oncloseProp)
  );
  const onheaderrightimageclick = $derived(
    resolveDeprecatedProp(
      'Modal',
      'onHeaderRightImageClick',
      'onheaderrightimageclick',
      onHeaderRightImageClickLegacy,
      resolveDeprecatedProp(
        'Modal',
        'onheaderRightImageClick',
        'onheaderrightimageclick',
        onheaderRightImageClickLegacy,
        onheaderrightimageclickProp
      )
    )
  );
  const onheaderleftimageclick = $derived(
    resolveDeprecatedProp(
      'Modal',
      'onHeaderLeftImageClick',
      'onheaderleftimageclick',
      onHeaderLeftImageClickLegacy,
      resolveDeprecatedProp(
        'Modal',
        'onheaderLeftImageClick',
        'onheaderleftimageclick',
        onheaderLeftImageClickLegacy,
        onheaderleftimageclickProp
      )
    )
  );
  const onprimarybuttonclick = $derived(
    resolveDeprecatedProp(
      'Modal',
      'onPrimaryButtonClick',
      'onprimarybuttonclick',
      onPrimaryButtonClickLegacy,
      resolveDeprecatedProp(
        'Modal',
        'onprimaryButtonClick',
        'onprimarybuttonclick',
        onprimaryButtonClickLegacy,
        onprimarybuttonclickProp
      )
    )
  );
  const onsecondarybuttonclick = $derived(
    resolveDeprecatedProp(
      'Modal',
      'onSecondaryButtonClick',
      'onsecondarybuttonclick',
      onSecondaryButtonClickLegacy,
      resolveDeprecatedProp(
        'Modal',
        'onsecondaryButtonClick',
        'onsecondarybuttonclick',
        onsecondaryButtonClickLegacy,
        onsecondarybuttonclickProp
      )
    )
  );
  const onoverlayclick = $derived(
    resolveDeprecatedProp(
      'Modal',
      'onOverlayClick',
      'onoverlayclick',
      onOverlayClickLegacy,
      resolveDeprecatedProp(
        'Modal',
        'onoverlayClick',
        'onoverlayclick',
        onoverlayClickLegacy,
        onoverlayclickProp
      )
    )
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(
      onclose,
      onheaderrightimageclick,
      onheaderleftimageclick,
      onprimarybuttonclick,
      onsecondarybuttonclick,
      onoverlayclick
    );
  });

  // A dismissible backdrop has its own native button, beside the content panel.
  // It must never make the whole panel an interactive descendant of a button.
  const overlayDismissible = $derived(
    typeof onoverlayclick === 'function' || typeof ondismiss === 'function'
  );

  let dismissTimer: ReturnType<typeof setTimeout> | null = null;

  // One plain const, so the debouncer keeps its lastCallTime across re-renders and every
  // dismissal path (overlay click, Escape, back-press) measures against the same history.
  // $derived would rebuild it on every change and forget when it last fired. The delay is
  // passed as a getter instead of the value: a value is captured when this line runs, so a
  // `debounceTime` changed while the modal is open would never be seen. Reading the prop
  // inside the closure picks up the current one on each dismissal.
  const debounce = createDebouncer(() => debounceTime);

  /**
   * Where a portalled node is allowed to land. Svelte scopes a custom element's
   * CSS to its shadow root, so `document.body` is the one place the overlay must
   * never go from inside `<sui-modal>`: it keeps its `svelte-*` scoping class and
   * loses every rule behind it, plus the host's custom properties. Measured in
   * Chromium -- position fell back to `static`, background to transparent, so the
   * dialog stopped being a dialog and became a block of text in the page flow.
   * Its own root holds that stylesheet and still escapes every clipping and
   * stacking ancestor between the two.
   */
  const portalTarget = (node: Node): Node => {
    const root = node.getRootNode();
    return root instanceof ShadowRoot ? root : document.body;
  };

  // Fix [minor]: portalAction with null guard + update hook so usePortal toggles work post-mount.
  const portalAction = (node: HTMLElement, params: { usePortal: boolean }) => {
    if (!params.usePortal || typeof document === 'undefined' || !document.body) {
      return;
    }
    // Resolved once, while the node is still in the tree it was rendered into --
    // after the move its own root is the destination, so re-reading it would only
    // ever answer with wherever it already is.
    const target = portalTarget(node);
    target.appendChild(node);
    return {
      update(updatedParams: { usePortal: boolean }) {
        if (updatedParams.usePortal && node.parentNode !== target) {
          target.appendChild(node);
        }
      },
      destroy() {
        node.parentNode?.removeChild(node);
      }
    };
  };

  // Debounced through the same leading-edge debounce() handleOverlayClick
  // already uses below, for the same reason: OverlayAnimation's out:tokenizedFly
  // keeps the popstate listener registered (onMount/onDestroy span the outro,
  // ~350ms fallback) for as long as the overlay is still fading out, so a
  // second rapid back-press in that window would otherwise fire onclose/
  // ondismiss a second time for one dismissal.
  const handlePopstate = (): void => {
    backPressed = true;
    debounce(() => {
      onclose?.();
      ondismiss?.();
    });
  };

  const handleRightImageClick = (event: MouseEvent): void => {
    onheaderrightimageclick?.(event);
    if (dismissOnHeaderRightImage) {
      // The same leading-edge debounce as the overlay, Escape and back-press, so a double
      // click or a click racing the closing animation calls ondismiss once.
      debounce(() => ondismiss?.());
    }
  };

  const handleLeftImageClick = (event: MouseEvent): void => {
    onheaderleftimageclick?.(event);
  };

  const handlePrimaryButtonClick = (event: MouseEvent): void => {
    onprimarybuttonclick?.(event);
  };

  const handleSecondaryButtonClick = (event: MouseEvent): void => {
    onsecondarybuttonclick?.(event);
  };

  const handleOverlayClick = (event: MouseEvent): void => {
    if (event.target === overlayDiv || event.target === overlayButton) {
      debounce(() => {
        onoverlayclick?.();
        ondismiss?.();
      });
    }
  };

  // Escape itself is no longer decided here -- see handleEscape and the
  // registerDismissible call in onMount below. This still runs on every
  // keydown (Escape included) purely to forward the onkeydown prop and to
  // run the Tab trap; it must never re-decide who Escape belongs to.
  const handleKeyDown = (event: KeyboardEvent): void => {
    onkeydown?.(event);
    const key = event?.key;
    if (key === 'Tab') {
      const target = focusTrapTabTarget({
        container: modalContent,
        activeElement: getActiveElement(modalContent),
        shiftKey: event.shiftKey
      });
      if (target !== null) {
        event.preventDefault();
        target.focus();
      }
    }
  };

  // What the shared dismissal module calls when this modal is the topmost
  // dismissible layer and Escape is pressed -- same callbacks the old
  // Escape branch in handleKeyDown used to invoke directly, just gated on
  // ownership now instead of firing for every open modal unconditionally.
  // Debounced through the same debounce() handleOverlayClick/handlePopstate
  // use, for the same reason: a second Escape landing while
  // OverlayAnimation's out:tokenizedFly outro is still keeping this modal's
  // dismissal listeners registered would otherwise fire the callbacks twice.
  const handleEscape = (): void => {
    debounce(() => {
      onoverlayclick?.();
      ondismiss?.();
    });
  };

  // Fix [major]: role=button image divs need Enter/Space handlers for WCAG 2.1 SC 2.1.1.
  // Keyboard activation (Enter/Space) invokes the same prop callbacks as click.
  const handleLeftImageKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onheaderleftimageclick?.(new MouseEvent('click'));
    }
  };

  const handleRightImageKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onheaderrightimageclick?.(new MouseEvent('click'));
      if (dismissOnHeaderRightImage && !event.repeat) {
        debounce(() => ondismiss?.());
      }
    }
  };

  const modalDefaults = getModalDefaults();

  // What THIS instance acquired, rather than what the prop says at teardown. The
  // lock is reference counted and shared with Sheet and CommandMenu, so reading
  // `lockScroll` again in onDestroy releases the wrong number of holds whenever the
  // prop changed while the modal was open: turned off, the count never comes back
  // down and the page stays frozen; turned on, this modal releases a hold another
  // component is still relying on. Release exactly what was taken.
  let releaseScrollLock: (() => void) | null = null;

  // Set once in onMount, cleared once in onDestroy -- registerDismissible's
  // own release function already tolerates a repeat call, but this still
  // guards against calling it twice from here (see the "release exactly
  // once" comment on unlockBodyScroll's own bookkeeping above for why that
  // matters generally: a stale layer left registered after unmount would
  // swallow every later Escape in the app, and would never come back).
  let releaseDismissible: (() => void) | null = null;
  let releaseFocusGuard: (() => void) | null = null;
  const handleFocusIn = (event: FocusEvent): void => {
    if (
      containFocus &&
      modalContent &&
      isTopmostDismissible(modalContent) &&
      !eventHitsInside(modalContent, event)
    ) {
      focusEntryPoint(modalContent);
    }
  };

  onMount(() => {
    const ownerDocument = modalContent?.ownerDocument ?? document;
    // Keep this open instance's option, not a newer presentation's prop.
    mountedRestoreFocusTo = restoreFocusTo;
    restoreFocusDocument = ownerDocument;
    ownerDocument.addEventListener('focusin', handleFocusIn, true);
    releaseFocusGuard = () => ownerDocument.removeEventListener('focusin', handleFocusIn, true);
    releaseDismissible = registerDismissible({
      element: () => modalContent,
      onEscape: handleEscape
    });
    if (lockScroll) {
      releaseScrollLock = acquireScrollLock(
        resolveScrollContainer(
          modalContent,
          resolveModalScrollContainer(modalDefaults, scrollContainer)
        )
      );
    }
    if (typeof autoDismissAfter === 'number') {
      dismissTimer = setTimeout(() => onclose?.(), autoDismissAfter);
    }
    if (supportHardwareBackPress) {
      history.pushState(null, '', window.location.href);
      window.addEventListener('popstate', handlePopstate);
    }
    // Focus starts inside the dialog once it exists, same as Sheet's trap --
    // otherwise Tab from wherever the trigger was leaves focus behind it,
    // outside the trap that was just installed.
    void tick().then(() => {
      // Capture whatever had focus (the trigger, typically) right before
      // moving focus in, so onDestroy can put it back. Shadow-aware for the
      // same reason the Tab trap is: inside Modal.wc.svelte's open shadow
      // root, document.activeElement would return the shadow host instead.
      const active = getActiveElement(modalContent);
      previouslyFocusedElement = active instanceof HTMLElement ? active : null;
      focusEntryPoint(modalContent);
    });
  });

  onDestroy(() => {
    releaseFocusGuard?.();
    releaseFocusGuard = null;
    releaseDismissible?.();
    releaseDismissible = null;
    if (dismissTimer !== null) {
      clearTimeout(dismissTimer);
    }
    if (typeof window !== 'undefined') {
      releaseScrollLock?.();
      releaseScrollLock = null;
      if (supportHardwareBackPress) {
        if (!backPressed) {
          history.back();
        }
        window.removeEventListener('popstate', handlePopstate);
      }
    }
    // Restore focus to wherever it was before the modal took it. Guarded on
    // isConnected: the trigger can have been unmounted while the modal was
    // open (e.g. the page navigated), and .focus() on a detached element is
    // a silent no-op at best.
    if (typeof mountedRestoreFocusTo === 'undefined') {
      if (previouslyFocusedElement !== null && previouslyFocusedElement.isConnected) {
        previouslyFocusedElement.focus();
      }
    } else {
      try {
        const target =
          typeof mountedRestoreFocusTo === 'function'
            ? mountedRestoreFocusTo()
            : mountedRestoreFocusTo;
        const OwnerNode = restoreFocusDocument?.defaultView?.Node;
        if (
          target !== null &&
          target.ownerDocument === restoreFocusDocument &&
          target.namespaceURI === 'http://www.w3.org/1999/xhtml' &&
          target.isConnected &&
          typeof OwnerNode === 'function' &&
          OwnerNode.prototype.getRootNode.call(target, { composed: true }) === restoreFocusDocument
        ) {
          target.focus();
        }
      } catch {
        // An explicit owner can withdraw its target; never restore the old opener instead.
      }
    }
  });
</script>

<svelte:window onkeydown={handleKeyDown} />

{#if typeof content === 'function'}
  <OverlayAnimation fadeIn={overlayFadeIn}>
    <!-- Native backdrop activation bubbles here; only the backdrop target dismisses. -->
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div
      bind:this={overlayDiv}
      use:portalAction={{ usePortal }}
      class="modal {align} {showOverlay ? 'overlay-active' : 'overlay-inactive'} {classes ?? ''}"
      style={overlayBackdropFilter != null
        ? `--modal-overlay-backdrop-filter: ${overlayBackdropFilter};`
        : null}
      onclick={handleOverlayClick}
      data-pw={testId}
      testID={testId}
    >
      {#if overlayDismissible}
        <button
          bind:this={overlayButton}
          type="button"
          class="modal-overlay-action"
          aria-label={overlayAriaLabel ?? 'Dismiss modal'}
          tabindex={role === 'dialog' || role === 'alertdialog' ? -1 : 0}
        ></button>
      {/if}
      <ModalAnimation enable={enableTransition} {align} {transitionType} {entryAnimation}>
        <div
          bind:this={modalContent}
          class="modal-content {size}"
          role={role ?? null}
          aria-modal={role != null ? 'true' : null}
          aria-label={ariaLabel ?? null}
          aria-describedby={ariaDescribedby ?? null}
          tabindex="-1"
        >
          {#if (typeof header?.leftImage === 'string' && header.leftImage.length > 0) || (typeof header?.text === 'string' && header.text.length > 0) || (typeof header?.rightImage === 'string' && header.rightImage.length > 0)}
            <div class="header">
              {#if typeof header.leftImage === 'string' && header.leftImage.length > 0}
                {@const leftImageSrc = header.leftImage}
                {#snippet leftImage()}
                  <!-- Inline SVGs so currentColor icons inherit the header text
                       colour; non-SVG URLs fall back to a plain <img>. -->
                  <Img inlineSvg src={leftImageSrc} alt="" fallback="" classes="header-left-img" />
                {/snippet}
                <!-- The left image is only a control when a click handler is actually supplied.
                     Consumers pass a decorative brand/source logo here far more often than a back
                     button, and announcing those as a focusable "button" that does nothing when
                     activated is worse for assistive tech than leaving them unannounced. The two
                     branches are written out rather than computed so the role/tabindex pairing
                     stays statically checkable. -->
                {#if typeof onheaderleftimageclick === 'function'}
                  <div
                    onclick={handleLeftImageClick}
                    onkeydown={handleLeftImageKeyDown}
                    role="button"
                    tabindex="0"
                    aria-label={leftImageAriaLabel ?? null}
                    data-pw={leftImageTestId}
                    testID={leftImageTestId}
                  >
                    {@render leftImage()}
                  </div>
                {:else}
                  <div data-pw={leftImageTestId} testID={leftImageTestId}>
                    {@render leftImage()}
                  </div>
                {/if}
              {/if}
              {#if typeof header.text === 'string' && header.text.length > 0}
                <div class="header-text" data-pw={header.testId} testID={header.testId}>
                  {header.text}
                </div>
              {/if}
              {#if typeof header.rightImage === 'string' && header.rightImage.length > 0}
                <div
                  role="button"
                  tabindex="0"
                  onclick={handleRightImageClick}
                  onkeydown={handleRightImageKeyDown}
                  aria-label={header.buttonAriaLabel ?? null}
                  data-pw={header.buttonTestId}
                  testID={header.buttonTestId}
                >
                  <Img
                    inlineSvg
                    src={header.rightImage}
                    alt=""
                    fallback=""
                    classes="header-right-img"
                  />
                </div>
              {/if}
            </div>
          {/if}
          <div class="slot-content">
            {@render content?.()}
          </div>
          {#if typeof footerSnippet === 'function'}
            <div class="footer-content">
              {@render footerSnippet?.()}
            </div>
          {:else if typeof footer?.primaryButton === 'object' || typeof footer?.secondaryButton === 'object'}
            <div class="footer-content">
              <div class="footer-action-buttons">
                {#if footer.secondaryButton}
                  <div class="footer-secondary-button">
                    <Button {...footer.secondaryButton} onclick={handleSecondaryButtonClick} />
                  </div>
                {/if}
                {#if footer.primaryButton}
                  <div class="footer-primary-button">
                    <Button {...footer.primaryButton} onclick={handlePrimaryButtonClick} />
                  </div>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      </ModalAnimation>
    </div>
  </OverlayAnimation>
{/if}

<style>
  .modal {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    width: var(--modal-width, 100vw);
    height: var(--modal-height, 100vh);
    display: flex;
    flex-direction: column;
    z-index: var(--modal-z-index, 15);
    -webkit-tap-highlight-color: transparent;
    margin: var(--modal-margin);
  }

  .modal-overlay-action {
    position: absolute;
    inset: 0;
    z-index: -1;
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
  }

  .modal-overlay-action:focus-visible {
    outline: var(--modal-overlay-focus-outline, 2px solid #2563eb);
    outline-offset: var(--modal-overlay-focus-outline-offset, -2px);
  }

  .overlay-active {
    /* Prefer the modal-specific token; fall back to the legacy generic
       --background-color (kept for backward compatibility), then the default.
       The generic name collides with app-level --background-color tokens, which
       silently override the overlay; --modal-overlay-background-color lets a
       consumer theme the backdrop without that collision. */
    background-color: var(--modal-overlay-background-color, var(--background-color, #00000066));
    backdrop-filter: var(--modal-overlay-backdrop-filter, none);
    -webkit-backdrop-filter: var(--modal-overlay-backdrop-filter, none);
    pointer-events: auto;
  }

  .overlay-inactive {
    pointer-events: none;
  }

  .modal-content {
    pointer-events: auto;
    background-color: var(--modal-content-background-color, #ffffff);
    cursor: auto;
    display: flex;
    flex-direction: column;
    border-radius: var(--modal-border-radius, var(--radius, 4px));
    overflow: var(--modal-content-overflow, auto);
    border-top: var(--modal-content-border-top);
    outline: none;
    /* Viewport containment for every size class: only .fit-content used to carry
       a max-height, so a size whose height var is overridden to fit-content (or
       anything taller than the screen) grew past the viewport and pushed its
       footer and bottom rounding off-screen. dvh tracks the real visible
       viewport on mobile; the vh line is the fallback for engines without dvh. */
    max-height: var(--modal-max-height, calc(100vh - var(--modal-viewport-gutter, 32px)));
    max-height: var(--modal-max-height, calc(100dvh - var(--modal-viewport-gutter, 32px)));
  }

  /* The width rules below are wrapped in :where() so they carry no specificity.
     An app that already styles .modal-content or .footer-action-buttons wrote
     that rule before these existed, and Svelte's scope class would otherwise
     make these tie it or beat it whatever the load order. Svelte compiles
     :where(.x) to :where(.x.svelte-hash), which stays at zero.

     The ceiling is chosen per alignment on .modal (see .center/.top/.bottom) and
     only read here. It caps whatever width a size token or a wide child asks for
     instead of wrapping that token in min(): a keyword such as fit-content or
     auto makes min() invalid and silently drops the width.
     The "+ 0%" is load-bearing. A max-width that contains a percentage is
     ignored while the shrink-to-fit transition wrapper works out its own width,
     so the cap does not narrow the box a percentage size token resolves
     against: calc(100% - 32px) stays 343px on a 375px phone instead of becoming
     311px. Laid out, it is the same length. "none" makes the calc invalid, which
     leaves max-width unset, i.e. no cap, as intended. */
  :where(.modal-content) {
    max-width: calc(var(--_modal-max-width, 100vw) + 0%);
  }

  /* The wrapper is sized from the uncapped width, so it can be wider than the
     capped panel. It stays inside the overlay (or the ceiling, when an embedded
     overlay is narrower) and lets clicks in the strip beside the panel reach the
     overlay. The panel is inset by half of what the wrapper has beyond the
     ceiling, which centres a panel that fills the ceiling; a narrower one is
     offset by the same amount. Below the ceiling there is no inset and the panel
     keeps its position at the start of the wrapper, as it always had. */
  :where(.modal > :global(.modal-animation)) {
    pointer-events: none;
    max-width: max(100%, var(--_modal-max-width, 100vw));
  }

  :where(:global(.modal-animation) > .modal-content) {
    margin-inline-start: max(0px, calc((100% - var(--_modal-max-width, 100vw)) / 2));
  }

  /* The comment this replaced claimed tabindex="-1" meant this never needed a
     ring because it's "never in the Tab order itself" -- true, but beside the
     point: onMount calls focusEntryPoint(modalContent), which focuses THIS
     element directly (real DOM focus, not merely reachable via Tab) whenever
     the modal has no focusable content of its own. That is exactly Sheet's
     sheet-panel problem, and sheet-panel got the fix this comment said it
     "matches" -- this one didn't. :focus-visible so the trigger click that
     opens the modal shows nothing new; offset is negative like Sheet's,
     since a modal can be sized to fill nearly the whole viewport. */
  .modal-content:focus-visible {
    outline: var(--modal-content-focus-outline, 2px solid #2563eb);
    outline-offset: var(--modal-content-focus-outline-offset, -2px);
  }

  .slot-content {
    display: var(--modal-display, flex);
    /* Flex children default to min-height: auto and refuse to shrink below their
       content, which defeats the overflow-y scroll once modal-content is
       height-capped — the content spills instead of scrolling and the footer is
       pushed out. 0 lets the slot shrink so its own scrollbar engages and the
       header/footer stay pinned inside the viewport. */
    min-height: var(--modal-slot-content-min-height, 0);
    overflow-y: var(--modal-overflow-y, scroll);
    scrollbar-width: var(--modal-scrollbar-width, none);
    padding: var(--modal-content-padding, 0);
  }

  .slot-content::-webkit-scrollbar {
    display: none;
  }

  /* A dialog keeps a gutter either side; a top or bottom sheet is edge to edge,
     so only the centred ceiling subtracts one. Each alignment owns its token so
     an app-wide default for dialogs never reshapes a bottom sheet. */
  .center {
    justify-content: var(--modal-center-justify-content, center);
    align-items: var(--modal-center-align-items, center);
    --_modal-max-width: var(
      --modal-center-max-width,
      calc(100vw - var(--modal-viewport-gutter, 32px))
    );
  }

  .bottom {
    justify-content: var(--modal-bottom-justify-content, flex-end);
    align-items: var(--modal-bottom-align-items);
    --_modal-max-width: var(--modal-bottom-max-width, 100vw);
  }

  .top {
    justify-content: var(--modal-top-justify-content, flex-start);
    align-items: var(--modal-top-align-items);
    --_modal-max-width: var(--modal-top-max-width, 100vw);
  }

  .small {
    height: var(--modal-small-height, 20vh);
    width: var(--modal-small-width);
  }

  .medium {
    height: var(--modal-medium-height, 50vh);
    width: var(--modal-medium-width);
  }

  .large {
    height: var(--modal-large-height, 80vh);
    width: var(--modal-large-width);
  }

  .fit-content {
    height: fit-content;
    max-height: var(--modal-fit-content-max-height, 80vh);
  }

  .header {
    display: flex;
    background-color: var(--modal-header-background-color, #f6f7f9);
    padding: var(--modal-header-padding, 18px 20px);
    border-radius: var(--modal-header-border-radius, 0px);
    border-bottom: var(--modal-header-border-bottom, none);
    align-items: var(--modal-header-align-items, center);
  }

  .footer-content {
    display: flex;
    background-color: var(--modal-footer-background-color, #f6f7f9);
    padding: var(--modal-footer-padding, 18px 20px);
    border-radius: var(--modal-footer-border-radius, 0px);
    border-top: var(--modal-footer-border-top, none);
    justify-content: var(--modal-footer-justify-content, none);
  }

  .footer-action-buttons {
    display: flex;
    gap: var(--modal-footer-gap, 0px);
    width: var(--modal-footer-action-buttons-width, fit-content);
  }

  /* Zero specificity for the same reason as the width rules above: an app that
     already wraps and aligns this row keeps doing so. */
  :where(.footer-action-buttons) {
    flex-wrap: wrap;
    justify-content: var(--modal-footer-action-buttons-justify-content, flex-start);
  }

  .footer-secondary-button {
    --button-max-height: var(--modal-footer-secondary-button-max-height);
    --button-max-width: var(--modal-footer-secondary-button-max-width);
    --button-font-family: var(--modal-footer-secondary-button-font-family);
    --button-font-weight: var(--modal-footer-secondary-button-font-weight, 500);
    --button-font-size: var(--modal-footer-secondary-button-font-size, 14px);
    --button-color: var(--modal-footer-secondary-button-color, #3a4550);
    --button-text-color: var(--modal-footer-secondary-button-text-color, white);
    --button-height: var(--modal-footer-secondary-button-height, fit-content);
    --button-padding: var(--modal-footer-secondary-button-padding, 16px);
    --button-margin: var(--modal-footer-secondary-button-margin);
    --button-border-radius: var(--modal-footer-secondary-button-border-radius, var(--radius, 4px));
    --button-width: var(--modal-footer-secondary-button-width, fit-content);
    --cursor: var(--modal-footer-secondary-button-cursor, pointer);
    --opacity: var(--modal-footer-secondary-button-opacity, 1);
    --button-border: var(--modal-footer-secondary-button-border, none);
    --disabled-background-color: var(
      --modal-footer-secondary-button-disabled-color,
      var(--modal-footer-secondary-button-color, #3a4550)
    );
    --disabled-text-color: var(
      --modal-footer-secondary-button-disabled-text-color,
      var(--modal-footer-secondary-button-text-color, white)
    );
    --disabled-border: var(
      --modal-footer-secondary-button-disabled-border,
      var(--modal-footer-secondary-button-border, none)
    );
    --disabled-opacity: var(--modal-footer-secondary-button-disabled-opacity, 0.4);
    --button-justify-content: var(--modal-footer-secondary-button-justify-content, center);
    --button-content-flex-direction: var(
      --modal-footer-secondary-button-content-flex-direction,
      row
    );
    --button-content-gap: var(--modal-footer-secondary-button-content-gap, 16px);
    --button-visibility: var(--modal-footer-secondary-button-visibility, visible);
    --button-box-shadow: var(--modal-footer-secondary-button-box-shadow, none);
    order: var(--modal-secondary-button-order, none);
    flex: var(--modal-footer-secondary-button-flex-value, none);
  }

  .footer-primary-button {
    --button-max-height: var(--modal-footer-primary-button-max-height);
    --button-max-width: var(--modal-footer-primary-button-max-width);
    --button-font-family: var(--modal-footer-primary-button-font-family);
    --button-font-weight: var(--modal-footer-primary-button-font-weight, 500);
    --button-font-size: var(--modal-footer-primary-button-font-size, 14px);
    --button-color: var(--modal-footer-primary-button-color, #3a4550);
    --button-text-color: var(--modal-footer-primary-button-text-color, white);
    --button-height: var(--modal-footer-primary-button-height, fit-content);
    --button-padding: var(--modal-footer-primary-button-padding, 16px);
    --button-margin: var(--modal-footer-primary-button-margin);
    --button-border-radius: var(--modal-footer-primary-button-border-radius, var(--radius, 4px));
    --button-width: var(--modal-footer-primary-button-width, fit-content);
    --cursor: var(--modal-footer-primary-button-cursor, pointer);
    --opacity: var(--modal-footer-primary-button-opacity, 1);
    --button-border: var(--modal-footer-primary-button-border, none);
    --disabled-background-color: var(
      --modal-footer-primary-button-disabled-color,
      var(--modal-footer-primary-button-color, #3a4550)
    );
    --disabled-text-color: var(
      --modal-footer-primary-button-disabled-text-color,
      var(--modal-footer-primary-button-text-color, white)
    );
    --disabled-border: var(
      --modal-footer-primary-button-disabled-border,
      var(--modal-footer-primary-button-border, none)
    );
    --disabled-opacity: var(--modal-footer-primary-button-disabled-opacity, 0.4);
    --button-justify-content: var(--modal-footer-primary-button-justify-content, center);
    --button-content-flex-direction: var(--modal-footer-primary-button-content-flex-direction, row);
    --button-content-gap: var(--modal-footer-primary-button-content-gap, 16px);
    --button-visibility: var(--modal-footer-primary-button-visibility, visible);
    --button-box-shadow: var(--modal-footer-primary-button-box-shadow, none);
    order: var(--modal-primary-button-order, none);
    flex: var(--modal-footer-primary-button-flex-value, none);
  }

  .header-text {
    display: flex;
    align-items: center;
    flex: 1;
    font-size: var(--header-text-size, 16px);
    font-weight: var(--modal-header-text-weight, inherit);
    line-height: var(--modal-header-text-line-height, inherit);
    letter-spacing: var(--modal-header-text-letter-spacing, inherit);
  }

  /* The header images render through the Img component (inline svg or img), so
     these classes ride on Img's element — match them via :global under the
     scoped .header to keep the sizing contract. */
  .header :global(.header-left-img),
  .header :global(.header-right-img) {
    padding-top: var(--header-img-top-padding, 5px);
    cursor: pointer;
  }

  .header :global(.header-left-img) {
    margin: var(--header-left-image-margin, 0px 18px 0px 0px);
    width: var(--header-left-image-width, 25px);
    height: var(--header-left-image-height, 25px);
  }

  .header :global(.header-right-img) {
    width: var(--header-right-image-width, 25px);
    height: var(--header-right-image-height, 25px);
    padding: var(--header-right-image-padding);
  }
</style>
