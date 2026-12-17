<script lang="ts">
  import type { BookProperties } from './properties';
  import chevronLeftLgSvg from '#lib/assets/chevron-left-lg.svg?raw';
  import chevronRightLgSvg from '#lib/assets/chevron-right-lg.svg?raw';
  import Button from '../Button/Button.svelte';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    pages,
    currentPage = $bindable(0),
    transition = 'slide',
    showNavigation = true,
    showPageIndicator = true,
    enableSwipe = false,
    ariaLabel = 'Book',
    testId,
    previousIcon,
    nextIcon,
    onpagechange: onpagechangeProp,
    onPageChange: onPageChangeLegacy,
    classes
  }: BookProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onpagechange = $derived(
    resolveDeprecatedProp(
      'Book',
      'onPageChange',
      'onpagechange',
      onPageChangeLegacy,
      onpagechangeProp
    )
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onpagechange);
  });

  let startX = 0;
  let isDragging = false;

  function goToPage(page: number): void {
    if (page < 0 || page >= pages.length || page === currentPage) {
      return;
    }
    currentPage = page;
    onpagechange?.(currentPage);
  }

  function previousPage(): void {
    goToPage(currentPage - 1);
  }

  function nextPage(): void {
    goToPage(currentPage + 1);
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      previousPage();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextPage();
    }
  }

  function handleTouchStart(event: TouchEvent): void {
    if (!enableSwipe) {
      return;
    }
    const touch = event.touches.item(0);
    if (touch !== null) {
      startX = touch.clientX;
      isDragging = true;
    }
  }

  function handleTouchEnd(event: TouchEvent): void {
    if (!enableSwipe || !isDragging) {
      return;
    }
    isDragging = false;
    const changedTouch = event.changedTouches.item(0);
    if (changedTouch !== null) {
      const diff = startX - changedTouch.clientX;
      if (diff > 20) {
        nextPage();
      } else if (diff < -20) {
        previousPage();
      }
    }
  }

  function handleMouseDown(event: MouseEvent): void {
    if (!enableSwipe) {
      return;
    }
    startX = event.clientX;
    isDragging = true;
  }

  function handleMouseUp(event: MouseEvent): void {
    if (!enableSwipe || !isDragging) {
      return;
    }
    isDragging = false;
    const diff = startX - event.clientX;
    if (diff > 20) {
      nextPage();
    } else if (diff < -20) {
      previousPage();
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="book {classes ?? ''}"
  data-pw={testId}
  testID={testId}
  onkeydown={handleKeyDown}
  ontouchstart={handleTouchStart}
  ontouchend={handleTouchEnd}
  onmousedown={handleMouseDown}
  onmouseup={handleMouseUp}
  role="region"
  aria-label={ariaLabel}
  tabindex="0"
>
  <div class="book-viewport">
    {#if showNavigation}
      <div class="nav-button nav-prev" class:nav-disabled={currentPage === 0}>
        <Button onclick={previousPage} disabled={currentPage === 0} ariaLabel="Previous page">
          {#if typeof previousIcon === 'function'}
            {@render previousIcon()}
          {:else}
            <!-- eslint-disable svelte/no-at-html-tags -->
            {@html chevronLeftLgSvg}
          {/if}
        </Button>
      </div>
    {/if}

    <div class="pages-container">
      {#each pages as page, index (index)}
        {#if transition === 'none'}
          {#if index === currentPage}
            <div class="page">
              {@render page.content()}
            </div>
          {/if}
        {:else if transition === 'fade'}
          <div class="page page-fade" class:page-active={index === currentPage}>
            {@render page.content()}
          </div>
        {:else}
          <div class="page page-slide" style:transform="translateX({(index - currentPage) * 100}%)">
            {@render page.content()}
          </div>
        {/if}
      {/each}
    </div>

    {#if showNavigation}
      <div class="nav-button nav-next" class:nav-disabled={currentPage === pages.length - 1}>
        <Button
          onclick={nextPage}
          disabled={currentPage === pages.length - 1}
          ariaLabel="Next page"
        >
          {#if typeof nextIcon === 'function'}
            {@render nextIcon()}
          {:else}
            <!-- eslint-disable svelte/no-at-html-tags -->
            {@html chevronRightLgSvg}
          {/if}
        </Button>
      </div>
    {/if}
  </div>

  {#if showPageIndicator}
    <div class="page-indicator">
      {#each pages as _, index (index)}
        <button
          type="button"
          class="dot"
          class:dot-active={index === currentPage}
          onclick={() => goToPage(index)}
          aria-label="Go to page {index + 1}"
        ></button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .book {
    width: var(--book-width, 100%);
    background-color: var(--book-background, #ffffff);
    border-radius: var(--book-border-radius, var(--radius, 4px));
    border: var(--book-border, 1px solid #e0e0e0);
    outline: none;
  }

  /* role="region" tabindex="0" above makes this a real Tab stop (arrow keys
     then page it via handleKeyDown), so removing its outline unconditionally
     left a keyboard user with no visible sign it was focused. :focus-visible
     so tapping/clicking into the book to swipe doesn't show a ring. */
  .book:focus-visible {
    outline: var(--book-focus-outline, 2px solid #2563eb);
    outline-offset: var(--book-focus-outline-offset, 2px);
  }

  .book-viewport {
    position: relative;
    display: flex;
    align-items: center;
  }

  .pages-container {
    position: relative;
    width: 100%;
    height: var(--book-height, 400px);
    overflow: var(--book-overflow, hidden);
  }

  .page {
    width: 100%;
    height: 100%;
  }

  .page-slide {
    position: absolute;
    top: 0;
    left: 0;
    transition: transform var(--book-transition-duration, var(--motion-duration, 0.3s))
      var(--book-transition-easing, var(--motion-easing, ease));
  }

  .page-fade {
    position: absolute;
    top: 0;
    left: 0;
    opacity: 0;
    transition: opacity var(--book-transition-duration, var(--motion-duration, 0.3s))
      var(--book-transition-easing, var(--motion-easing, ease));
    pointer-events: none;
  }

  .page-fade.page-active {
    opacity: 1;
    pointer-events: auto;
  }

  .nav-button {
    display: flex;
    align-items: center;
    justify-content: center;

    --button-width: var(--book-nav-size, 36px);
    --button-height: var(--book-nav-size, 36px);
    --button-min-width: var(--book-nav-size, 36px);
    --button-background: var(--book-nav-background, rgba(0, 0, 0, 0.05));
    --button-border: none;
    --button-border-radius: var(--book-nav-border-radius, 50%);
    --button-padding: 0;
    --button-color: var(--book-nav-color, #333333);
    --button-hover-background: var(--book-nav-hover-background, rgba(0, 0, 0, 0.1));
  }

  .nav-disabled {
    opacity: var(--book-nav-disabled-opacity, 0.3);
  }

  .nav-button :global(svg) {
    width: 18px;
    height: 18px;
  }

  .nav-prev {
    margin-right: 4px;
  }

  .nav-next {
    margin-left: 4px;
  }

  .page-indicator {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: max(0px, calc(var(--book-dot-gap, 8px) + var(--book-dot-size, 8px) - 24px));
    padding: var(--book-indicator-padding, 12px 0);
  }

  .dot {
    display: grid;
    place-items: center;
    min-inline-size: 24px;
    width: max(24px, var(--book-dot-size, 8px));
    height: max(24px, var(--book-dot-size, 8px));
    background: transparent;
    border: none;
    padding: 0;
    cursor: pointer;
  }

  .dot::before {
    content: '';
    width: var(--book-dot-size, 8px);
    height: var(--book-dot-size, 8px);
    border-radius: var(--book-dot-border-radius, 50%);
    background-color: var(--book-dot-color, #cccccc);
    transition: background-color
      var(--book-dot-transition-duration, var(--duration-base, var(--motion-duration, 0.2s)))
      var(--book-dot-transition-easing, var(--motion-easing, ease));
  }

  .dot-active::before {
    background-color: var(--book-dot-active-color, #333333);
  }

  /* The page turn is a transform, which is the movement prefers-reduced-motion
     exists for. Both ends of the transition are meaningful on their own -- a page
     is either turned or not -- so removing it leaves no misleading frame, unlike
     the timed loaders in Button and ListItem. This block lives in the component's
     own <style> because that is the only stylesheet reaching inside the shadow
     root a custom-element consumer gets. */
  @media (prefers-reduced-motion: reduce) {
    .page {
      transition: none;
    }
  }
</style>
