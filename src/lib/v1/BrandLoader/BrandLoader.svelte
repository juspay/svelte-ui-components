<svelte:options runes={false} />

<script lang="ts" context="module">
  // Used by svelte
  export const prerender = true;
</script>

<script lang="ts">
  import { initialSrc, legacySrc, legacyText, replayBoundProps } from '../compat';
  import { defaultBrandLoaderProperties } from './properties';
  import type { BrandLoaderProperties } from './properties';

  // Exported props
  export let properties: BrandLoaderProperties = defaultBrandLoaderProperties;

  replayBoundProps({
    properties: () => {
      properties = properties;
    }
  });
</script>

<div class="background">
  <div class="loader">
    <img
      src={initialSrc(() => properties.brandLogoURL)}
      use:legacySrc={properties.brandLogoURL}
      alt=""
    />
    <div class="text">{legacyText(properties.brandText)}</div>
    {#if properties.subText}
      <div class="sub-text">{legacyText(properties.subText)}</div>
    {/if}
    <div class="lds-ellipsis">
      <div></div>
      <div></div>
      <div></div>
      <div></div>
    </div>
  </div>
</div>

<style>
  .background {
    height: var(--loader-background-height);
    width: var(--loader-background-width);
    border-radius: var(--loader-background-border-radius, 0px);
  }

  .loader {
    height: var(--loader-height, 100vh);
    width: var(--loader-width, 100vw);
    border-radius: var(--loader-background-border-radius, 0px);
    display: flex;
    justify-content: var(--loader-justify-content, center);
    align-items: var(--loader-align-items, center);
    flex-direction: var(--loader-flex-direction, column);
  }

  .loader img {
    height: var(--loader-img-height, 40px);
    width: var(--loader-img-width, 71px);
  }

  .text {
    font-size: var(--loader-text-font-size, 22px);
    padding: var(--loader-text-padding, 16px 0px);
    color: var(--loader-text-color, white);
    font-family: var(--loader-text-font, Euclid Circular A);
  }

  .sub-text {
    font-size: var(--loader-sub-text-font-size, 12px);
    margin: var(--loader-sub-text-margin, 16px);
  }

  @supports ((-webkit-backdrop-filter: none) or (backdrop-filter: none)) {
    .background {
      animation: animateBackground 5s ease-in-out infinite normal;
      -webkit-animation: animateBackground 5s ease-in-out infinite normal;
    }

    .loader {
      background-color: var(--loader-background-color, #ffffff33);
      -webkit-backdrop-filter: blur(var(--loader-webkit-backdrop-filter, 50px));
      backdrop-filter: blur(var(--loader-backdrop-blur, 50px));
    }
  }

  .lds-ellipsis {
    display: var(--loader-ellipsis-display, inline-block);
    position: var(--loader-ellipsis-position, relative);
    width: var(--loader-ellipsis-width, 80px);
    height: var(--loader-ellipsis-height, 80px);
  }
  .lds-ellipsis div {
    display: var(--loader-ellipsis-div-display, inherit);
    position: var(--loader-ellipsis-div-position, absolute);
    top: var(--loader-ellipsis-div-top, 5px);
    width: var(--loader-ellipsis-div-width, 13px);
    height: var(--loader-ellipsis-div-height, 13px);
    border-radius: var(--loader-ellipsis-div-border-radius, 50%);
    background: var(--loader-dot-color, #3a4550);
    animation-timing-function: var(--loader-ellipsis-animation-timing, cubic-bezier(0, 1, 1, 0));
  }
  .lds-ellipsis div:nth-child(1) {
    left: 8px;
    animation: lds-ellipsis1 0.6s infinite;
  }
  .lds-ellipsis div:nth-child(2) {
    left: 8px;
    animation: lds-ellipsis2 0.6s infinite;
  }
  .lds-ellipsis div:nth-child(3) {
    left: 32px;
    animation: lds-ellipsis2 0.6s infinite;
  }
  .lds-ellipsis div:nth-child(4) {
    left: 56px;
    animation: lds-ellipsis3 0.6s infinite;
  }
  @keyframes lds-ellipsis1 {
    0% {
      transform: scale(0);
    }
    100% {
      transform: scale(1);
    }
  }
  @keyframes lds-ellipsis3 {
    0% {
      transform: scale(1);
    }
    100% {
      transform: scale(0);
    }
  }
  @keyframes lds-ellipsis2 {
    0% {
      transform: translate(0, 0);
    }
    100% {
      transform: translate(24px, 0);
    }
  }

  /* An indefinite animation is the case this preference exists for: it never
     ends, so a user who asked the OS to minimise motion gets a permanent loop.
     The animation stops, but the element must still read as "busy" -- a guard
     that leaves nothing on screen, or leaves a frame that means something else,
     is worse than the motion it removed. This block lives in the component's own
     <style> because that is the only stylesheet that reaches inside the shadow
     root a custom-element consumer gets. */
  @media (prefers-reduced-motion: reduce) {
    .background {
      -webkit-animation: none;
      animation: none;
    }

    /* Each dot's animation is declared on a `:nth-child()` selector, which
       outranks a bare `.lds-ellipsis div` rule and comes later, so the guard
       has to name them at the same specificity or it is silently overridden. */
    .lds-ellipsis div:nth-child(1),
    .lds-ellipsis div:nth-child(2),
    .lds-ellipsis div:nth-child(3),
    .lds-ellipsis div:nth-child(4) {
      /* Two of the four dots animate scale (one in, one out) and two translate.
         With the animations stopped every transform resolves to its identity,
         so all four sit at their `left` offsets at full size. */
      animation: none;
      transform: none;
    }

    .lds-ellipsis div:nth-child(1) {
      /* The scale-in dot shares `left: 8px` with the second one, so at rest the
         two occupy the same spot and the row reads as three dots with one drawn
         twice. Dropping it leaves three, evenly spaced at 8/32/56. */
      display: none;
    }
  }
</style>
