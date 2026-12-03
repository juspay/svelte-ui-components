<svelte:options runes={false} />

<script lang="ts">
  import { createLegacyEventDispatcher, legacyText, replayBoundProps } from '../compat';
  import Loader from '../Loader/Loader.svelte';
  import { defaultButtonProperties } from './properties';
  export let properties = defaultButtonProperties;

  export let showProgressBar = false;

  replayBoundProps({
    properties: () => {
      properties = properties;
    },
    showProgressBar: () => {
      showProgressBar = showProgressBar;
    }
  });

  const dispatch = createLegacyEventDispatcher();

  function handleButtonClick(): void {
    if (showProgressBar) {
      return;
    }
    dispatch('click');
    if (properties.showLoader && properties.loaderType === 'ProgressBar') {
      showProgressBar = true;
    }
  }
</script>

<div class="button-container">
  {#if showProgressBar}
    <div class="button-progress-bar"></div>
  {/if}
  <button
    style="
      --opacity: {properties.enable ? 1 : 0.4};
      --cursor: {properties.enable ? 'pointer' : 'not-allowed'};"
    on:click={handleButtonClick}
    disabled={!(properties.enable && !properties.showLoader)}
    type={properties.type}
    data-pw={properties.testId}
  >
    {#if properties.showLoader && properties.loaderType === 'Circular'}
      <div class="button-loader"><Loader /></div>
    {/if}
    {#if $$slots.icon}
      <div class="button-icon"><slot name="icon" /></div>
    {/if}
    {#if properties.text != null && properties.text.length > 0}
      <div class="button-text">{legacyText(properties.text)}</div>
    {/if}
  </button>
</div>

<style>
  .button-container {
    position: relative;
    width: var(--button-width, fit-content);
  }
  button {
    max-height: var(--button-max-height);
    max-width: var(--button-max-width);
    font-family: var(--button-font-family);
    font-weight: var(--button-font-weight, 500);
    font-size: var(--button-font-size, 14px);
    background-color: var(--button-color, #3a4550);
    color: var(--button-text-color, white);
    height: var(--button-height, fit-content);
    padding: var(--button-padding, 16px);
    margin: var(--button-margin);
    border-radius: var(--button-border-radius, 0px);
    width: var(--button-width, fit-content);
    cursor: var(--cursor, pointer);
    opacity: var(--opacity, 1);
    border: var(--button-border, none);
    display: flex;
    justify-content: var(--button-justify-content, center);
    align-items: center;
    flex-direction: var(--button-content-flex-direction, row);
    gap: var(--button-content-gap, 16px);
    visibility: var(--button-visibility, visible);
    box-shadow: var(--button-box-shadow, none);
  }

  .button-loader {
    order: var(--button-loader-order, 1);
  }

  .button-icon {
    order: var(--button-icon-order, 2);
    display: var(--button-icon-display);
  }

  .button-text {
    order: var(--button-text-order, 3);
    display: var(--button-text-display);
  }

  button:hover {
    background: var(--button-hover-color, var(--button-color, #3a4550));
    color: var(--button-hover-text-color, var(--button-text-color, white));
    border: var(--button-hover-border, var(--button-border, none));
  }

  .button-progress-bar {
    position: absolute;
    height: 100%;
    width: 100%;
    background: var(--button-progress-loader-background-color, #00000030);
    animation: fill-loader var(--button-progress-loader-duration, 8s) forwards;
    z-index: 2;
  }

  @keyframes fill-loader {
    0% {
      width: 0;
    }

    100% {
      width: 100%;
    }
  }

  /* This bar is not indefinite like a spinner -- its width IS the meaning:
     "how much of `--button-progress-loader-duration` has elapsed", and
     `showProgressBar` keeps the button disabled for that whole span. A bare
     `animation: none` would freeze it at the base rule above (`width: 100%`),
     showing a FULL, "finished" bar for up to 8s while the button is actually
     still counting down and still disabled -- a frame that means something
     else is worse than the motion it removed. Freezing at 0% instead would
     lie the other way once the real duration elapses and the bar should read
     complete. Neither static width is honest for the whole span, so motion is
     thinned rather than removed: `steps()` swaps the continuous ease for
     discrete jumps that hold the PRIOR interval's value until each jump (the
     `jump-end` default), so the displayed width can only ever under-report
     elapsed time -- never claim to be further along than it really is -- while
     still losing the smooth per-frame slide prefers-reduced-motion targets.
     The step count is a LITERAL, deliberately not a token. `steps()` is invalid
     for a count below 1, and an invalid value does not fall back to a safer
     stepped default -- the whole declaration is dropped and the property takes
     the base rule's `ease`, restoring exactly the continuous slide this block
     exists to remove. A consumer passing `0` to "just freeze it" would silently
     switch the guard off for every user who asked for reduced motion. A guard
     that fails OPEN, quietly, is worse than no guard, and one tunable is not
     worth that. 
     This block lives in the component's own <style> because that is the only
     stylesheet that reaches inside the shadow root a custom-element consumer
     gets. */
  @media (prefers-reduced-motion: reduce) {
    .button-progress-bar {
      animation-timing-function: steps(5, jump-end);
    }
  }
</style>
