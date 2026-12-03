<svelte:options runes={false} />

<script lang="ts">
  import Accordion from '../Accordion/Accordion.svelte';
  import Loader from '../Loader/Loader.svelte';
  import Img from '../Img/Img.svelte';
  import { defaultListItemProperties, type ListItemProperties } from './properties';
  import {
    createLegacyEventDispatcher,
    initialSrc,
    legacyHtml,
    legacySrc,
    legacyText,
    replayBoundProps
  } from '../compat';

  const dispatch = createLegacyEventDispatcher();

  export let properties: ListItemProperties = defaultListItemProperties;
  export let showLoader = false;
  export let showRightContentLoader = false;
  export let expand = false;
  export let preventFocus = false;

  replayBoundProps({
    properties: () => {
      properties = properties;
    },
    showLoader: () => {
      showLoader = showLoader;
    },
    showRightContentLoader: () => {
      showRightContentLoader = showRightContentLoader;
    },
    expand: () => {
      expand = expand;
    },
    preventFocus: () => {
      preventFocus = preventFocus;
    }
  });

  function handleLeftImageClick(): void {
    dispatch('leftImageClick');
  }

  function handleRightImageClick(): void {
    dispatch('rightImageClick');
  }

  function handleCenterTextClick(): void {
    dispatch('centerTextClick');
  }

  function handleItemClick(): void {
    dispatch('itemClick');
  }

  function handleTopSectionClick(): void {
    dispatch('topSectionClick');
  }
</script>

{#if properties.leftImageUrl || properties.rightImageUrl || properties.label || $$slots.leftContent || $$slots.centerContent || $$slots.rightContent || $$slots.bottomContent}
  <div class="item-container">
    {#if showLoader}
      <div class="item-loader"></div>
    {/if}
    <div
      class="item"
      class:prevent-focus={preventFocus}
      on:click={handleItemClick}
      on:keydown
      role="button"
      tabindex="0"
      data-pw={properties.testId}
    >
      <div
        class="top-section"
        class:prevent-focus={preventFocus}
        on:click={handleTopSectionClick}
        on:keydown
        role="button"
        tabindex="0"
        data-pw={properties.topSectionTestId}
      >
        <div class="left-content">
          {#if properties.leftImageUrl}
            <div
              class:prevent-focus={preventFocus}
              on:click={handleLeftImageClick}
              on:keydown
              role="button"
              tabindex="0"
              data-pw={properties.leftImageTestId}
            >
              <Img
                src={properties.leftImageUrl}
                alt=""
                fallback={properties.leftImageFallbackUrl}
              />
            </div>
          {/if}
          {#if $$slots.leftContent}
            <slot name="leftContent" />
          {/if}
        </div>
        <div class="center-content">
          {#if properties.label}
            <div
              class="center-text"
              class:prevent-focus={preventFocus}
              on:click={handleCenterTextClick}
              on:keydown
              role="button"
              tabindex="0"
              data-pw={properties.centerTextTestId}
            >
              <!-- eslint-disable-next-line -->
              {@html legacyHtml(properties.label)}
            </div>
          {/if}
          {#if $$slots.centerContent}
            <slot name="centerContent" />
          {/if}
        </div>
        <div class="right-content">
          {#if $$slots.rightContent}
            <slot name="rightContent" />
          {/if}
          {#if properties.rightImageUrl}
            <div
              class:prevent-focus={preventFocus}
              on:click={handleRightImageClick}
              on:keydown
              role="button"
              tabindex="0"
              data-pw={properties.rightImageTestId}
            >
              <img
                class="right-img"
                src={initialSrc(() => properties.rightImageUrl)}
                use:legacySrc={properties.rightImageUrl}
                alt=""
              />
            </div>
          {/if}
          {#if showRightContentLoader}
            <div class="right-content-loader">
              <Loader />
            </div>
          {/if}
          {#if properties.rightContentText && properties.rightContentText !== ''}
            <span class="right-content-text">{legacyText(properties.rightContentText)}</span>
          {/if}
        </div>
      </div>
      <div class="bottom-section">
        {#if $$slots.bottomContent && properties.useAccordion}
          <Accordion bind:expand>
            <slot name="bottomContent" />
          </Accordion>
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .item-container {
    position: relative;
    --loader-foreground: var(--list-item-loader-foreground, #86898d);
    --loader-background: var(--list-item-loader-background, #ffffff);
    --loader-foreground-end: var(--list-item-loader-foreground-end, #ffffff);
  }

  .item-loader {
    position: absolute;
    height: 100%;
    width: 100%;
    background: var(--list-item-loader-background-color, #00000030);
    z-index: 20;
    animation: fill-loader ease-in-out var(--list-item-loader-duration, 8s);
  }

  @keyframes fill-loader {
    0% {
      width: 0;
    }

    100% {
      width: 100%;
    }
  }

  .item {
    display: flex;
    flex-direction: column;
    background-color: var(--list-item-background-color, transparent);
    -webkit-tap-highlight-color: transparent;
    cursor: var(--list-item-cursor, pointer);
    -moz-box-shadow: var(--list-item-box-shadow, none);
    -webkit-box-shadow: var(--list-item-box-shadow, none);
    box-shadow: var(--list-item-box-shadow, none);
    width: var(--list-item-box-width);
    border-radius: var(--list-item-border-radius, 0px);
    margin: var(--list-item-margin);
    padding: var(--list-item-padding);
    border: var(--list-item-border);
    transition: var(--list-item-transition);
  }

  .item:hover {
    background-color: var(--list-item-hover-background-color, var(--list-item-background-color));
    border: var(--list-item-hover-border, var(--list-item-border));
  }

  .top-section {
    display: flex;
    flex-direction: row;
    margin-bottom: 0;
  }

  .left-content {
    display: var(--list-item-left-content-display, flex);
    --image-height: var(--list-item-left-image-height, 24px);
    --image-width: var(--list-item-left-image-width, 24px);
    --image-padding: var(--list-item-left-image-padding, 0px);
    --image-border-radius: var(--list-item-left-image-border-radius, 0px);
    --image-margin: var(--list-item-left-image-margin, 0px);
    --image-filter: var(--list-item-left-image-filter, none);
    --image-background: var(--list-item-left-image-background);
    --image-border: var(--list-item-left-image-border);
    --image-transition: var(--list-item-transition);
    --image-object-fit: var(--list-item-left-image-object-fit);
    --image-hover-background: var(
      --list-item-left-image-hover-background,
      var(--list-item-left-image-background)
    );
    --image-hover-border: var(
      --list-item-left-image-hover-border,
      var(--list-item-left-image-border)
    );
  }

  .center-text {
    display: flex;
    flex-direction: column;
    justify-content: var(--list-item-center-text-justify-content, flex-start);
    padding: var(--list-item-center-text-padding, 0px 20px);
    color: var(--list-item-center-text-color, #2f3841);
    font-size: var(--list-item-center-text-font-size, 12px);
    font-weight: var(--list-item-center-text-font-weight, 300);
    align-items: var(--list-item-center-text-vertical-align);
    margin: var(--list-item-center-text-margin);
    border: var(--list-item-center-text-border);
    cursor: var(--list-item-center-text-cursor, pointer);
    font-family: var(--list-item-center-text-font-family);
  }

  .center-content {
    display: flex;
    flex: 1;
    min-width: 0;
  }

  .right-content {
    display: var(--list-item-right-content-display, flex);
  }

  .right-content-loader {
    margin: var(--list-item-right-content-loader-margin);
  }

  .bottom-section {
    flex-direction: row;
    margin-top: 0;
  }

  .right-img {
    height: var(--list-item-right-image-height, 18px);
    width: var(--list-item-right-image-width, 18px);
    padding: var(--list-item-right-image-padding, 0px);
    border-radius: var(--list-item-right-image-border-radius, 0px);
    margin: var(--list-item-right-image-margin, 0px);
    filter: var(--list-item-right-image-filter);
    background: var(--list-item-right-image-background);
    border: var(--list-item-right-image-border);
    transition: var(--list-item-transition);
  }

  .right-img:hover {
    background: var(
      --list-item-right-image-hover-background,
      var(--list-item-right-image-background)
    );
    border: var(--list-item-right-image-hover-border, var(--list-item-right-image-border));
  }

  .right-content-text {
    color: var(--list-item-right-content-text-color, #2f3841);
    font-size: var(--list-item-right-content-text-font-size, 12px);
    font-weight: var(--list-item-right-content-text-font-weight, 300);
    display: var(--list-item-right-content-display, flex);
    align-items: var(--list-item-right-content-text-vertical-align);
    padding: var(--list-item-right-content-text-padding, 0px);
    margin: var(--list-item-right-content-text-margin, 0px);
    border: var(--list-item-right-content-text-border);
    cursor: var(--list-item-right-content-text-cursor, pointer);
    font-family: var(--list-item-right-content-text-font-family);
    justify-content: var(--list-item-right-content-text-justify-content);
  }

  .prevent-focus:focus {
    outline: none;
  }

  /* Same hazard as Button's progress-bar loader (see its comment for the full
     reasoning): this bar's width is a real elapsed-time signal over
     `--list-item-loader-duration`, not decoration, so a bare `animation: none`
     would freeze it at the base rule's `width: 100%` and read as "finished"
     for the entire duration instead of "still loading". Discrete steps keep
     the width an honest (if coarser) lower bound on elapsed time -- it can
     only under-report, never claim to be further along than it is -- while
     dropping the continuous slide prefers-reduced-motion targets. Lives in
     the component's own <style> because that is the only stylesheet that
     reaches inside the shadow root a custom-element consumer gets. */
  @media (prefers-reduced-motion: reduce) {
    .item-loader {
      /* A LITERAL step count, deliberately not a token. `steps()` is invalid
         below 1, and an invalid value does not degrade to a safer stepped
         default: the whole declaration is dropped and the property falls back to
         the base rule's easing, restoring the continuous slide this block exists
         to remove. A consumer passing 0 to "just freeze it" would silently
         switch the guard off for every user who asked for reduced motion, and a
         guard that fails OPEN without saying so is worse than no guard. */
      animation-timing-function: steps(5, jump-end);
    }
  }

  /* The loader is not the only motion in this file: `--list-item-transition` is
     applied to `.item` and `.right-img`, and handed down to the left image as
     `--image-transition`, a custom property being the only thing that crosses
     that child boundary. This block sits last so it wins the source-order tie. */
  @media (prefers-reduced-motion: reduce) {
    .item,
    .right-img {
      transition: none;
    }

    .left-content {
      --image-transition: none;
    }
  }
</style>
