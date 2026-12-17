<script lang="ts">
  import { getActiveElement } from '../_interaction/focus';
  import { lockBodyScroll, unlockBodyScroll } from '../utils';
  import { tick } from 'svelte';
  import type { Snippet } from 'svelte';
  import { fade } from 'svelte/transition';
  import type { GalleryImage, GalleryProperties } from './properties';
  import Img from '../Img/Img.svelte';
  import Button from '../Button/Button.svelte';
  import Icon from '../Icon/Icon.svelte';
  import closeSvg from '#lib/assets/close.svg?raw';
  import chevronLeftSvg from '#lib/assets/chevron-left-lg.svg?raw';
  import chevronRightSvg from '#lib/assets/chevron-right-lg.svg?raw';
  import editSvg from '#lib/assets/edit.svg?raw';
  import deleteSvg from '#lib/assets/delete.svg?raw';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    images,
    view = 'grid',
    open = $bindable(false),
    activeIndex = $bindable(0),
    enableLightbox = true,
    loop = false,
    showCounter = true,
    showCaption = true,
    previousIcon,
    nextIcon,
    closeIcon,
    editIcon,
    deleteIcon,
    itemFooter,
    testId,
    onimageclick: onimageclickProp,
    onImageClick: onImageClickLegacy,
    oneditclick: oneditclickProp,
    onEditClick: onEditClickLegacy,
    ondeleteclick: ondeleteclickProp,
    onDeleteClick: onDeleteClickLegacy,
    onopen: onopenProp,
    onOpen: onOpenLegacy,
    onclose: oncloseProp,
    onDismiss: onDismissLegacy,
    onchange: onchangeProp,
    onIndexChange: onIndexChangeLegacy,
    onkeydown,
    classes,
    lightboxTransitionDuration
  }: GalleryProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onimageclick = $derived(
    resolveDeprecatedProp(
      'Gallery',
      'onImageClick',
      'onimageclick',
      onImageClickLegacy,
      onimageclickProp
    )
  );
  const oneditclick = $derived(
    resolveDeprecatedProp(
      'Gallery',
      'onEditClick',
      'oneditclick',
      onEditClickLegacy,
      oneditclickProp
    )
  );
  const ondeleteclick = $derived(
    resolveDeprecatedProp(
      'Gallery',
      'onDeleteClick',
      'ondeleteclick',
      onDeleteClickLegacy,
      ondeleteclickProp
    )
  );
  const onopen = $derived(
    resolveDeprecatedProp('Gallery', 'onOpen', 'onopen', onOpenLegacy, onopenProp)
  );
  const onclose = $derived(
    resolveDeprecatedProp('Gallery', 'onDismiss', 'onclose', onDismissLegacy, oncloseProp)
  );
  const onchange = $derived(
    resolveDeprecatedProp('Gallery', 'onIndexChange', 'onchange', onIndexChangeLegacy, onchangeProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onimageclick, oneditclick, ondeleteclick, onopen, onclose, onchange);
  });

  let lightboxDiv: HTMLDivElement | null = $state(null);
  let closeButtonWrap: HTMLDivElement | null = $state(null);
  let previousButtonWrap: HTMLDivElement | null = $state(null);
  let nextButtonWrap: HTMLDivElement | null = $state(null);
  let openerElement: HTMLElement | null = null;

  let activeImage = $derived(images.at(activeIndex));
  let hasPrevious = $derived(loop ? images.length > 1 : activeIndex > 0);
  let hasNext = $derived(loop ? images.length > 1 : activeIndex < images.length - 1);
  let itemsAreInteractive = $derived(enableLightbox || typeof onimageclick === 'function');
  let hasItemFooter = $derived(view === 'grid' && typeof itemFooter === 'function');
  let showEditButton = $derived(typeof oneditclick === 'function');
  let showDeleteButton = $derived(typeof ondeleteclick === 'function');
  let showItemActions = $derived(showEditButton || showDeleteButton);

  function lightboxAction(node: HTMLElement) {
    const opener = getActiveElement(node);
    if (openerElement === null && opener instanceof HTMLElement) {
      openerElement = opener;
    }
    // Reference-counted: a lightbox opened from inside another scroll-locking
    // surface (Modal, Sheet, CommandMenu) must not restore scroll out from
    // under it on close. See lockBodyScroll's own doc comment in utils.ts.
    lockBodyScroll();
    tick().then(() => {
      node.focus();
    });
    return {
      destroy() {
        unlockBodyScroll();
        if (openerElement !== null) {
          openerElement.focus();
          openerElement = null;
        }
      }
    };
  }

  /**
   * Resolves a CSS time value (e.g. `"0.2s"`, `"150ms"`) to milliseconds.
   * Returns `null` rather than 0 when nothing parses, so an explicit `0s`
   * override is never confused with "no token set".
   */
  function parseCssDurationMs(value: string): number | null {
    const text = value.trim();
    if (text.length === 0) {
      return null;
    }
    const amount = Number.parseFloat(text);
    if (!Number.isFinite(amount)) {
      return null;
    }
    if (text.endsWith('ms')) {
      return amount;
    }
    if (text.endsWith('s')) {
      return amount * 1000;
    }
    return null;
  }

  /**
   * Wraps `fade` so the lightbox honours the CSS token chain
   * (`--gallery-lightbox-transition-duration` / `--duration-base` /
   * `--motion-duration`, resolved once on `.lightbox` below as
   * `--_gallery-lightbox-transition-duration`) when a consumer sets one, and
   * otherwise falls back to the `lightboxTransitionDuration` prop --
   * unchanged default of 200ms when NEITHER is set. An explicit prop wins over
   * the CSS token when BOTH are set, not the other way around: `--motion-duration`
   * is an ambient, root-level default meant for a consumer who never touches
   * this component directly, while `lightboxTransitionDuration` is an explicit,
   * per-instance choice -- the more specific override has to win, the same way
   * an inline style beats a stylesheet rule. `typeof … === 'number'` (not `??`)
   * is what makes that precedence real: `??` would let the CSS token jump the
   * queue the moment a consumer sets one globally, silently overriding a prop
   * they explicitly passed to this specific instance.
   */
  function lightboxFade(node: Element) {
    if (typeof lightboxTransitionDuration === 'number') {
      return fade(node, { duration: lightboxTransitionDuration });
    }
    const raw = getComputedStyle(node).getPropertyValue('--_gallery-lightbox-transition-duration');
    const duration = parseCssDurationMs(raw) ?? 200;
    return fade(node, { duration });
  }

  function openLightbox(index: number, opener: EventTarget | null): void {
    if (opener instanceof HTMLElement) {
      openerElement = opener;
    }
    activeIndex = index;
    open = true;
    onopen?.(index);
  }

  function closeLightbox(): void {
    open = false;
    onclose?.();
  }

  async function goToIndex(index: number): Promise<void> {
    if (index < 0 || index >= images.length) {
      return;
    }
    activeIndex = index;
    onchange?.(activeIndex);
    await tick();
    if (lightboxDiv !== null && !lightboxDiv.contains(getActiveElement(lightboxDiv))) {
      lightboxDiv.focus();
    }
  }

  function showPrevious(): void {
    if (activeIndex > 0) {
      goToIndex(activeIndex - 1);
    } else if (loop && images.length > 1) {
      goToIndex(images.length - 1);
    }
  }

  function showNext(): void {
    if (activeIndex < images.length - 1) {
      goToIndex(activeIndex + 1);
    } else if (loop && images.length > 1) {
      goToIndex(0);
    }
  }

  function handleImageClick(index: number, event: MouseEvent): void {
    onimageclick?.(index, event);
    if (enableLightbox) {
      openLightbox(index, event.currentTarget);
    }
  }

  function handleEditClick(index: number, event: MouseEvent): void {
    oneditclick?.(index, event);
  }

  function handleDeleteClick(index: number, event: MouseEvent): void {
    ondeleteclick?.(index, event);
  }

  function trapFocus(event: KeyboardEvent): void {
    const first = closeButtonWrap?.querySelector('button') ?? null;
    const last =
      (nextButtonWrap ?? previousButtonWrap ?? closeButtonWrap)?.querySelector('button') ?? null;
    if (first === null || last === null) {
      return;
    }
    if (
      event.shiftKey &&
      (getActiveElement(lightboxDiv) === first || getActiveElement(lightboxDiv) === lightboxDiv)
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && getActiveElement(lightboxDiv) === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleLightboxKeydown(event: KeyboardEvent): void {
    onkeydown?.(event);
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      showPrevious();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      showNext();
    } else if (event.key === 'Home') {
      event.preventDefault();
      goToIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goToIndex(images.length - 1);
    } else if (event.key === 'Tab') {
      trapFocus(event);
    }
  }

  function handleBackdropClick(event: MouseEvent): void {
    if (event.target === lightboxDiv) {
      closeLightbox();
    }
  }
</script>

{#snippet controlIcon(fallbackMarkup: string, custom?: Snippet)}
  {#if typeof custom === 'function'}
    {@render custom()}
  {:else}
    <Icon svg={fallbackMarkup} />
  {/if}
{/snippet}

{#snippet itemContent(image: GalleryImage, index: number)}
  {#if hasItemFooter}
    <span class="grid-image-wrap">
      <Img src={image.thumbnail ?? image.src} alt={image.alt} fallback={image.fallback} />
    </span>
    {#if typeof itemFooter === 'function'}
      {@render itemFooter(image, index)}
    {/if}
  {:else}
    <Img src={image.thumbnail ?? image.src} alt={image.alt} fallback={image.fallback} />
    {#if view === 'list'}
      <span class="list-text">
        <span class="list-title">{image.alt}</span>
        {#if typeof image.caption === 'string' && image.caption.length > 0}
          <span class="list-caption">{image.caption}</span>
        {/if}
      </span>
    {/if}
  {/if}
{/snippet}

<div
  class="gallery {view} {hasItemFooter ? 'has-item-footer' : ''} {classes ?? ''}"
  data-pw={typeof testId === 'string' ? testId : null}
  role="list"
>
  {#each images as image, index (index)}
    <div class="gallery-item" role="listitem">
      {#if itemsAreInteractive}
        <button
          type="button"
          class="gallery-item-content"
          onclick={(event) => handleImageClick(index, event)}
          aria-label={enableLightbox
            ? `View image ${index + 1} of ${images.length}: ${image.alt}`
            : image.alt}
        >
          {@render itemContent(image, index)}
        </button>
      {:else}
        <div class="gallery-item-content">
          {@render itemContent(image, index)}
        </div>
      {/if}
      {#if showItemActions}
        <div class="gallery-item-actions-frame">
          <div class="gallery-item-actions">
            {#if showEditButton}
              <div class="gallery-item-action">
                <Button
                  ariaLabel={`Edit image ${index + 1}: ${image.alt}`}
                  onclick={(event) => handleEditClick(index, event)}
                >
                  {@render controlIcon(editSvg, editIcon)}
                </Button>
              </div>
            {/if}
            {#if showDeleteButton}
              <div class="gallery-item-action">
                <Button
                  ariaLabel={`Delete image ${index + 1}: ${image.alt}`}
                  onclick={(event) => handleDeleteClick(index, event)}
                >
                  {@render controlIcon(deleteSvg, deleteIcon)}
                </Button>
              </div>
            {/if}
          </div>
        </div>
      {/if}
    </div>
  {/each}
</div>

{#if open}
  <div
    class="lightbox {classes ?? ''}"
    role="dialog"
    aria-modal="true"
    aria-label={typeof activeImage === 'object' ? activeImage.alt : 'Image gallery'}
    tabindex="-1"
    bind:this={lightboxDiv}
    use:lightboxAction
    onclick={handleBackdropClick}
    onkeydown={handleLightboxKeydown}
    transition:lightboxFade
  >
    <div class="lightbox-close" bind:this={closeButtonWrap}>
      <Button ariaLabel="Close gallery" onclick={closeLightbox}>
        {@render controlIcon(closeSvg, closeIcon)}
      </Button>
    </div>
    {#if hasPrevious}
      <div class="lightbox-previous" bind:this={previousButtonWrap}>
        <Button ariaLabel="Previous image" onclick={showPrevious}>
          {@render controlIcon(chevronLeftSvg, previousIcon)}
        </Button>
      </div>
    {/if}
    {#if typeof activeImage === 'object'}
      <figure class="lightbox-figure">
        <Img src={activeImage.src} alt={activeImage.alt} fallback={activeImage.fallback} />
        {#if showCaption && typeof activeImage.caption === 'string' && activeImage.caption.length > 0}
          <figcaption class="lightbox-caption">{activeImage.caption}</figcaption>
        {/if}
      </figure>
    {/if}
    {#if hasNext}
      <div class="lightbox-next" bind:this={nextButtonWrap}>
        <Button ariaLabel="Next image" onclick={showNext}>
          {@render controlIcon(chevronRightSvg, nextIcon)}
        </Button>
      </div>
    {/if}
    {#if showCounter && typeof activeImage === 'object'}
      <div class="lightbox-counter" aria-live="polite">
        {activeIndex + 1} / {images.length}
      </div>
    {/if}
  </div>
{/if}

<style>
  .gallery {
    width: var(--gallery-width, 100%);
    padding: var(--gallery-padding, 0px);
    margin: var(--gallery-margin, 0px);
    background: var(--gallery-background, transparent);
  }

  .gallery.grid {
    display: grid;
    grid-template-columns: var(
      --gallery-grid-template-columns,
      repeat(var(--gallery-columns, 3), 1fr)
    );
    gap: var(--gallery-gap, 8px);
  }

  .gallery.list {
    display: flex;
    flex-direction: column;
    gap: var(--gallery-gap, 8px);
  }

  .gallery-item {
    position: relative;
  }

  .grid .gallery-item {
    aspect-ratio: var(--gallery-item-aspect-ratio, 1);
    border-radius: var(--gallery-item-border-radius, 0px);
    overflow: hidden;
    --image-width: 100%;
    --image-height: 100%;
    --image-object-fit: var(--gallery-item-image-fit, cover);
    --image-border-radius: var(--gallery-item-border-radius, 0px);
    --image-transition: var(--gallery-item-image-transition);
  }

  .grid.has-item-footer .gallery-item {
    aspect-ratio: auto;
    overflow: visible;
    border-radius: 0px;
  }

  .list .gallery-item {
    display: flex;
    align-items: center;
    border-radius: var(--gallery-list-item-border-radius, 0px);
    background: var(--gallery-list-item-background, transparent);
    --image-width: var(--gallery-list-thumbnail-width, 56px);
    --image-height: var(--gallery-list-thumbnail-height, 56px);
    --image-object-fit: var(--gallery-list-thumbnail-fit, cover);
    --image-border-radius: var(--gallery-list-thumbnail-border-radius, 0px);
    --image-transition: var(--gallery-item-image-transition);
    --image-flex-shrink: 0;
  }

  .gallery-item-content {
    font: inherit;
    color: inherit;
    border: var(--gallery-item-border, none);
    background: transparent;
  }

  button.gallery-item-content {
    cursor: var(--gallery-item-cursor, pointer);
    transition: var(--gallery-item-transition);
  }

  .grid .gallery-item-content {
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border-radius: var(--gallery-item-border-radius, 0px);
  }

  .grid.has-item-footer .gallery-item-content {
    display: flex;
    flex-direction: column;
    height: auto;
    border-radius: var(--gallery-item-border-radius, 0px);
    overflow: hidden;
  }

  .grid-image-wrap {
    display: block;
    aspect-ratio: var(--gallery-item-aspect-ratio, 1);
    overflow: hidden;
    --image-width: 100%;
    --image-height: 100%;
    --image-object-fit: var(--gallery-item-image-fit, cover);
    --image-border-radius: 0px;
    --image-transition: var(--gallery-item-image-transition);
  }

  .list .gallery-item-content {
    display: flex;
    align-items: center;
    text-align: left;
    flex: 1;
    min-width: 0;
    gap: var(--gallery-list-item-gap, 12px);
    padding: var(--gallery-list-item-padding, 8px);
  }

  .grid button.gallery-item-content:hover {
    opacity: var(--gallery-item-hover-opacity, 1);
    transform: var(--gallery-item-hover-transform);
  }

  .grid button.gallery-item-content:focus-visible {
    outline: var(--gallery-item-focus-outline, 2px solid currentColor);
    outline-offset: var(--gallery-item-focus-outline-offset, 2px);
  }

  .list button.gallery-item-content:focus-visible {
    outline: none;
  }

  .list .gallery-item:has(button.gallery-item-content):hover {
    background: var(--gallery-list-item-hover-background, transparent);
  }

  .list .gallery-item:has(button.gallery-item-content:focus-visible) {
    outline: var(--gallery-item-focus-outline, 2px solid currentColor);
    outline-offset: var(--gallery-item-focus-outline-offset, 2px);
  }

  .list-text {
    display: flex;
    flex-direction: column;
    gap: var(--gallery-list-text-gap, 2px);
    min-width: 0;
  }

  .list-title,
  .list-caption {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .list-title {
    color: var(--gallery-list-title-color, inherit);
    font-size: var(--gallery-list-title-font-size, 14px);
    font-weight: var(--gallery-list-title-font-weight, 500);
    font-family: var(--gallery-list-title-font-family, inherit);
  }

  .list-caption {
    color: var(--gallery-list-caption-color, inherit);
    font-size: var(--gallery-list-caption-font-size, 12px);
    font-family: var(--gallery-list-caption-font-family, inherit);
  }

  /* The --_actions-* / --_action-* values are internal fallbacks that only the narrow-tile rule at the
     end of this block changes. They sit BELOW the public --gallery-item-action* variables, so any value
     a consumer sets still wins at every tile width. */
  .gallery-item-actions {
    display: flex;
    align-items: center;
    gap: var(--gallery-item-actions-gap, var(--_actions-gap, 4px));
  }

  /* The frame exists so the narrow-tile rule below has a container to ask. It cannot be the tile itself:
     inline-size containment makes a box report no intrinsic width, and a tile that reports none leaves a
     grid inside an ancestor that sizes to its content (inline-block, fit-content, an auto-width absolute
     box) with nothing to measure, so the whole gallery collapsed to its gaps. An out-of-flow box adds
     nothing to its parent's intrinsic size, so the frame can be contained and the tile sizes as before.
     It covers the tile exactly and lets pointer events through to the image underneath; in list view it
     takes no box at all. Named so the rule can only match these frames, never a container in the
     consumer's own page. */
  .gallery-item-actions-frame {
    display: contents;
  }

  .grid .gallery-item-actions-frame {
    display: block;
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    pointer-events: none;
    container: gallery-tile / inline-size;
  }

  .grid .gallery-item-actions {
    position: absolute;
    pointer-events: auto;
    top: var(--gallery-item-actions-top, var(--_actions-inset, 8px));
    right: var(--gallery-item-actions-right, var(--_actions-inset, 8px));
  }

  .list .gallery-item-actions {
    flex-shrink: 0;
    padding-right: var(--gallery-item-actions-right, 8px);
  }

  .gallery-item-action {
    border-radius: var(--gallery-item-action-border-radius, 8px);
    --button-color: transparent;
    --button-hover-color: transparent;
    --button-padding: var(--gallery-item-action-padding, var(--_action-padding, 6px));
    --button-border-radius: var(--gallery-item-action-border-radius, 8px);
    --icon-container-padding: 0px;
    --icon-padding: 0px;
    --icon-width: var(--gallery-item-action-icon-size, var(--_action-icon, 16px));
    --icon-height: var(--gallery-item-action-icon-size, var(--_action-icon, 16px));
  }

  /* Two default-size actions need 2 x 36px + a 4px gap + both 8px insets = 92px of tile width. A tile
     narrower than that (a three-column grid on a 320px phone is about 79px) pushed the left button past
     the tile's overflow:hidden edge. Below 96px the defaults shrink instead: 26px buttons (still above the
     24px WCAG 2.5.8 target minimum), 2px gap, 4px insets. */
  @container gallery-tile (max-width: 96px) {
    .gallery-item-actions {
      --_actions-gap: 2px;
      --_actions-inset: 4px;
    }

    .gallery-item-action {
      --_action-padding: 3px;
      --_action-icon: 12px;
    }
  }

  .grid .gallery-item-action {
    background: var(--gallery-item-action-background, #00000066);
    -webkit-backdrop-filter: var(--gallery-item-action-backdrop-filter, blur(8px));
    backdrop-filter: var(--gallery-item-action-backdrop-filter, blur(8px));
    --button-text-color: var(--gallery-item-action-color, #ffffff);
  }

  .grid .gallery-item-action:hover {
    background: var(--gallery-item-action-hover-background, #00000099);
  }

  .list .gallery-item-action {
    background: var(--gallery-item-action-background, transparent);
    --button-text-color: var(--gallery-item-action-color, currentColor);
  }

  .list .gallery-item-action:hover {
    background: var(--gallery-item-action-hover-background, #80808026);
  }

  .lightbox {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: var(--gallery-lightbox-z-index, 15);
    display: flex;
    justify-content: center;
    align-items: center;
    background: var(--gallery-lightbox-background, #000000e6);
    -webkit-tap-highlight-color: transparent;
    --_gallery-lightbox-transition-duration: var(
      --gallery-lightbox-transition-duration,
      var(--duration-base, var(--motion-duration))
    );
  }

  .lightbox:focus {
    outline: none;
  }

  /* lightboxAction focuses this element directly on open (and goToIndex
     re-focuses it whenever focus isn't already inside), and it's the
     Tab-trap's own boundary, so the unconditional :focus suppression above
     left a keyboard user with no visible sign focus had moved into the
     lightbox at all. :focus-visible wins the cascade over the plain :focus
     rule above (equal specificity, later in source, and a strict subset) only
     when the browser judges this came from keyboard/programmatic focus, so
     the thumbnail click that opens the lightbox still shows nothing new.
     outline-offset is negative (inset), matching Sheet's sheet-panel: the
     lightbox sits flush against all four viewport edges, so a positive offset
     would clip. */
  .lightbox:focus-visible {
    outline: var(--gallery-lightbox-focus-outline, 2px solid #2563eb);
    outline-offset: var(--gallery-lightbox-focus-outline-offset, -2px);
  }

  .lightbox-figure {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gallery-lightbox-caption-gap, 12px);
    margin: 0;
    pointer-events: none;
    --image-width: var(--gallery-lightbox-image-width, 85vw);
    --image-height: var(--gallery-lightbox-image-height, 75vh);
    --image-object-fit: var(--gallery-lightbox-image-fit, contain);
    --image-border-radius: var(--gallery-lightbox-image-border-radius, 0px);
  }

  .lightbox-caption {
    color: var(--gallery-lightbox-caption-color, #ffffff);
    font-size: var(--gallery-lightbox-caption-font-size, 14px);
    font-family: var(--gallery-lightbox-caption-font-family, inherit);
    text-align: center;
    max-width: var(--gallery-lightbox-image-width, 85vw);
  }

  .lightbox-counter {
    position: absolute;
    bottom: var(--gallery-lightbox-counter-bottom, 16px);
    left: 50%;
    transform: translateX(-50%);
    color: var(--gallery-lightbox-counter-color, #ffffff);
    font-size: var(--gallery-lightbox-counter-font-size, 13px);
    font-family: var(--gallery-lightbox-counter-font-family, inherit);
  }

  .lightbox-close,
  .lightbox-previous,
  .lightbox-next {
    position: absolute;
    --button-color: var(--gallery-lightbox-control-background, transparent);
    --button-text-color: var(--gallery-lightbox-control-color, #ffffff);
    --button-hover-color: var(--gallery-lightbox-control-hover-background, #ffffff1f);
    --button-padding: var(--gallery-lightbox-control-padding, 8px);
    --button-border-radius: var(--gallery-lightbox-control-border-radius, 50%);
    --icon-container-padding: 0px;
    --icon-padding: 0px;
    --icon-width: var(--gallery-lightbox-control-icon-size, 24px);
    --icon-height: var(--gallery-lightbox-control-icon-size, 24px);
  }

  .lightbox-close {
    top: var(--gallery-lightbox-close-top, 16px);
    right: var(--gallery-lightbox-close-right, 16px);
  }

  .lightbox-previous,
  .lightbox-next {
    top: 50%;
    transform: translateY(-50%);
  }

  .lightbox-previous {
    left: var(--gallery-lightbox-nav-inset, 16px);
  }

  .lightbox-next {
    right: var(--gallery-lightbox-nav-inset, 16px);
  }
</style>
