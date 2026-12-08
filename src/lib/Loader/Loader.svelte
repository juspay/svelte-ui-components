<script lang="ts">
  import type { LoaderProperties } from './properties';

  let { classes, testId, variant = 'default', ariaLabel, size }: LoaderProperties = $props();
  const mode = $derived(variant === 'border' || variant === 'orbit' ? variant : 'default');
</script>

<div
  class="loader loader-{mode} {classes ?? ''}"
  data-size={size === 'sm' && mode === 'border' ? 'sm' : null}
  role={ariaLabel ? 'status' : null}
  aria-label={ariaLabel ?? null}
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
></div>

<style>
  .loader:where(.loader-default) {
    font-size: var(--loader-font-size, 10px);
    text-indent: var(--loader-text-indent, -9999em);
    width: var(--loader-width, 20px);
    height: var(--loader-height, 20px);
    border-radius: var(--loader-border-radius, 50%);
    background: var(--loader-foreground);
    background: -moz-linear-gradient(
      left,
      var(--loader-foreground) 10%,
      var(--loader-foreground-end) 42%
    );
    background: -webkit-linear-gradient(
      left,
      var(--loader-foreground) 10%,
      var(--loader-foreground-end) 42%
    );
    background: -o-linear-gradient(
      left,
      var(--loader-foreground) 10%,
      var(--loader-foreground-end) 42%
    );
    background: -ms-linear-gradient(
      left,
      var(--loader-foreground) 10%,
      var(--loader-foreground-end) 42%
    );
    background: linear-gradient(
      to right,
      var(--loader-foreground) 10%,
      var(--loader-foreground-end) 42%
    );
    position: relative;
    /* --loader-spin-* rather than --loader-animation-* — GridItem already reads an
       unrelated --loader-animation-duration for its own clipper animation (a
       pre-existing, differently-scoped name this file must not collide with). */
    -webkit-animation: load3 var(--loader-spin-duration, var(--motion-duration, 1.4s))
      var(--loader-spin-easing, var(--motion-easing, linear)) infinite;
    animation: load3 var(--loader-spin-duration, var(--motion-duration, 1.4s))
      var(--loader-spin-easing, var(--motion-easing, linear)) infinite;
    -webkit-transform: translateZ(0);
    -ms-transform: translateZ(0);
    transform: translateZ(0);
  }
  .loader:where(.loader-default):before {
    width: var(--loader-before-width, 10px);
    height: var(--loader-before-height, 10px);
    background: var(--loader-foreground);
    border-radius: var(--loader-before-border-radius, 100% 0 0 0);
    position: var(--loader-before-position, absolute);
    top: var(--loader-before-top, 0);
    left: var(--loader-before-left, 0);
    content: '';
  }
  .loader:where(.loader-default):after {
    background: var(--loader-background);
    width: var(--loader-after-width, 15px);
    height: var(--loader-after-height, 15px);
    border-radius: var(--loader-after-border-radius, 50%);
    content: '';
    position: var(--loader-after-position, absolute);
    top: var(--loader-after-top, 50%);
    left: var(--loader-after-left, 50%);
    transform: translate(-50%, -50%);
  }
  @-webkit-keyframes load3 {
    0% {
      -webkit-transform: rotate(0deg);
      transform: rotate(0deg);
    }
    100% {
      -webkit-transform: rotate(360deg);
      transform: rotate(360deg);
    }
  }
  @keyframes load3 {
    0% {
      -webkit-transform: rotate(0deg);
      transform: rotate(0deg);
    }
    100% {
      -webkit-transform: rotate(360deg);
      transform: rotate(360deg);
    }
  }
  .loader-border {
    box-sizing: border-box;
    width: var(--loader-width, 20px);
    height: var(--loader-height, 20px);
    border: var(--loader-border-width, 2px) solid var(--loader-active-color, #6c5ff9);
    border-left-color: var(--loader-track-color, #e0e0e0);
    border-radius: var(--loader-border-radius, 50%);
    animation: loader-spin var(--loader-spin-duration, 1s) var(--loader-spin-easing, linear)
      infinite;
  }
  /* Opt-in small ring. Same specificity as .loader-border plus an attribute, so it only
     takes over when data-size is set, and each value still reads its token first. */
  .loader-border[data-size='sm'] {
    width: var(--loader-width, 16px);
    height: var(--loader-height, 16px);
    animation-duration: var(--loader-spin-duration, 0.6s);
  }
  .loader-orbit {
    box-sizing: border-box;
    position: relative;
    width: var(--loader-width, 48px);
    height: var(--loader-height, 48px);
    animation: loader-spin var(--loader-spin-duration, 1s) var(--loader-spin-easing, linear)
      infinite;
  }
  .loader-orbit::before,
  .loader-orbit::after {
    content: '';
    width: var(--loader-orbit-dot-size, 24px);
    height: var(--loader-orbit-dot-size, 24px);
    position: absolute;
    border-radius: var(--loader-orbit-dot-radius, 50%);
    background: var(--loader-orbit-primary, #6c5ff9);
    animation: loader-spin var(--loader-spin-duration, 1s) var(--loader-spin-easing, linear)
      infinite;
    transform-origin: 0 100%;
  }
  .loader-orbit::before {
    transform-origin: 0 50%;
    background: var(--loader-orbit-secondary, #f3f4f6);
  }
  @keyframes loader-spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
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
    .loader,
    .loader:before,
    .loader:after {
      -webkit-animation: none;
      animation: none;
    }
  }
</style>
