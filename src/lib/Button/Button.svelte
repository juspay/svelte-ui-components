<script lang="ts">
  import Img from '../Img/Img.svelte';
  import Loader from '../Loader/Loader.svelte';
  import Toast from '../Toast/Toast.svelte';
  import type { ButtonProperties } from './properties';

  let {
    unstyled = false,
    nativeAttrs,
    element = $bindable(),
    elementClasses,
    text,
    variant = 'primary',
    size = 'md',
    iconOnly = false,
    fullWidth = false,
    shrinkable = false,
    href,
    target,
    rel,
    loading = false,
    allowHtml = false,
    enable = true,
    disabled = false,
    showLoader = false,
    legacyLoaderDisables = true,
    disabledKeepsFont = false,
    loaderType,
    showProgressBar = $bindable(false),
    type = 'button',
    testId,
    ariaLabel,
    ariaExpanded,
    ariaControls,
    ariaHaspopup,
    ariaSelected,
    ariaPressed,
    ariaBusy,
    role,
    title,
    statusText,
    statusTestId,
    errorMessage,
    trackPending = false,
    onclick,
    onkeydown = () => {},
    onkeyup = () => {},
    onmousedown,
    onmouseup,
    onmouseleave,
    ontouchstart,
    ontouchend,
    icon,
    iconSrc,
    children,
    classes,
    style
  }: ButtonProperties = $props();

  // An async onclick is in flight: the same spinner and disabled state as `loading`.
  let pending = $state(false);
  let showErrorToast = $state(false);

  // `loading`, an in-flight async onclick and the legacy Circular loaderType all render the
  // spinner and disable the button.
  let showCircularLoader = $derived(
    loading || pending || (showLoader && loaderType === 'Circular')
  );
  // The legacy ProgressBar loader stays clickable until the first click starts the bar, then
  // it disables (the documented flow). So it must NOT count toward "disabled" before it starts.
  let isProgressBarLoader = $derived(showLoader && loaderType === 'ProgressBar');
  // 1.x/2.x behaviour, on by default again: `showLoader` with no loader type disables the button
  // without a spinner and without dimming it (only `enable` dimmed). `legacyLoaderDisables={false}`
  // opts out, which is how 4.0 through 4.65 behaved.
  let isLegacyBusy = $derived(legacyLoaderDisables && showLoader && typeof loaderType !== 'string');
  let isBusy = $derived(showCircularLoader || showProgressBar);
  let isDisabled = $derived(
    disabled || !enable || showCircularLoader || showProgressBar || isLegacyBusy
  );
  let resolvedRel = $derived(rel ?? (target === '_blank' ? 'noopener noreferrer' : null));

  function handleButtonClick(event: MouseEvent): void {
    if (isDisabled) {
      // Anchors have no native disabled state — block navigation/handler explicitly.
      if (href) {
        event.preventDefault();
      }
      return;
    }
    const result = onclick?.(event);
    if (isProgressBarLoader) {
      showProgressBar = true;
    }
    if (trackPending && result instanceof Promise) {
      void settle(result);
    }
  }

  async function settle(result: Promise<unknown>): Promise<void> {
    showErrorToast = false;
    pending = true;
    try {
      if ((await result) === false && typeof errorMessage === 'string') {
        showErrorToast = true;
      }
    } catch (error) {
      if (typeof errorMessage !== 'string') {
        throw error;
      }
      showErrorToast = true;
    } finally {
      pending = false;
    }
  }
</script>

{#snippet control()}
  <svelte:element
    this={href ? 'a' : 'button'}
    {...nativeAttrs}
    bind:this={element}
    class={unstyled ? (classes ?? '') : `button-el ${elementClasses ?? ''}`}
    style={unstyled ? (style ?? null) : null}
    class:disabled={isDisabled && !unstyled}
    class:legacy-busy={isLegacyBusy && enable && !disabled && !unstyled}
    class:keeps-font={disabledKeepsFont && !unstyled}
    onclick={handleButtonClick}
    {onkeydown}
    {onkeyup}
    {onmousedown}
    {onmouseup}
    {onmouseleave}
    {ontouchstart}
    {ontouchend}
    data-pw={testId}
    testID={testId}
    role={role ?? null}
    aria-label={ariaLabel ?? null}
    aria-expanded={ariaExpanded ?? null}
    aria-controls={ariaControls ?? null}
    aria-haspopup={ariaHaspopup ?? null}
    aria-selected={ariaSelected ?? null}
    aria-pressed={ariaPressed ?? null}
    aria-busy={isBusy || ariaBusy || null}
    title={title ?? null}
    type={href ? null : type}
    disabled={href ? null : isDisabled}
    href={href ? (isDisabled ? null : href) : null}
    target={href ? target : null}
    rel={href ? resolvedRel : null}
    aria-disabled={href && isDisabled ? 'true' : null}
    tabindex={href && isDisabled ? -1 : (nativeAttrs?.tabindex ?? null)}
  >
    {#if showCircularLoader}
      <div class="button-loader"><Loader /></div>
    {/if}
    {#if typeof iconSrc === 'string' && iconSrc.length > 0}
      <div class="button-icon button-icon-src">
        <Img src={iconSrc} alt="" decorative currentColor />
      </div>
    {:else if typeof icon === 'function'}
      <div class="button-icon">{@render icon()}</div>
    {/if}
    {#if typeof text === 'string' && text.length > 0}
      {#if allowHtml}
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        <div class="button-text">{@html text}</div>
      {:else}
        <div class="button-text">{text}</div>
      {/if}
    {/if}
    {#if typeof children === 'function'}
      {@render children()}
    {/if}
  </svelte:element>
{/snippet}

{#if unstyled}
  {@render control()}
{:else}
  <div
    class="button-container variant-{variant} size-{size} {classes ?? ''}"
    class:icon-only={iconOnly}
    class:full-width={fullWidth}
    class:button-shrinkable={shrinkable}
    style={style ?? null}
  >
    {#if showProgressBar}
      <div class="button-progress-bar"></div>
    {/if}
    {@render control()}
    {#if typeof statusText === 'string'}
      <div class="button-status" role="status" aria-live="polite" data-pw={statusTestId ?? null}>
        {statusText}
      </div>
    {/if}
  </div>
{/if}

{#if showErrorToast && typeof errorMessage === 'string'}
  <Toast
    type="error"
    message={errorMessage}
    testId={typeof testId === 'string' ? `${testId}-error` : null}
    ontoasthide={() => {
      showErrorToast = false;
    }}
  />
{/if}

<style>
  .button-container {
    position: relative;
    width: var(--button-width, fit-content);
  }

  /* The statusText region: out of flow at 1x1px inside the positioned
     container, so it never moves the button or its row (the visually-hidden
     recipe ChatComposer and Label use). Not named .sr-only: `classes` lands on
     this container, so a consumer's own `sr-only` class would match a rule of
     that name here and hide the whole button. */
  .button-status {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    clip-path: inset(50%);
    white-space: nowrap;
    border-width: 0;
  }

  /* ---- Variant defaults (set the internal --_btn-* layer; explicit --button-* always wins) ---- */
  .variant-primary {
    --_btn-color: #3a4550;
    --_btn-text-color: #ffffff;
    --_btn-border: none;
  }

  .variant-secondary {
    --_btn-color: transparent;
    --_btn-text-color: var(--button-secondary-text-color, #3a4550);
    --_btn-border: 1px solid var(--button-secondary-border-color, #cbd5e1);
    --_btn-hover-color: var(--button-secondary-hover-background, #f1f5f9);
    --_btn-hover-text-color: var(--button-secondary-text-color, #3a4550);
    --_btn-hover-border: 1px solid var(--button-secondary-border-color, #cbd5e1);
  }

  .variant-ghost {
    --_btn-color: transparent;
    --_btn-text-color: var(--button-ghost-text-color, #3a4550);
    --_btn-border: none;
    --_btn-hover-color: var(--button-ghost-hover-background, #f1f5f9);
    --_btn-hover-text-color: var(--button-ghost-text-color, #3a4550);
    --_btn-hover-border: none;
  }

  .variant-destructive {
    --_btn-color: #e7000b;
    --_btn-text-color: #ffffff;
    --_btn-border: none;
    --_btn-hover-color: #c10007;
    --_btn-hover-text-color: #ffffff;
    --_btn-hover-border: none;
  }

  /* Transparent chassis for gradient marketing CTAs — deliberately no background
     of its own. Pair with a --button-background gradient (and usually a matching
     --button-hover-color, since --_btn-hover-color sits before --button-background
     in the hover fallback chain and would otherwise flatten the gradient to
     transparent on hover). Geometry (padding/font-size) is intentionally left to
     the size preset, not this variant. */
  .variant-brand {
    --_btn-color: transparent;
    --_btn-text-color: #ffffff;
    --_btn-border: none;
    --_btn-hover-color: transparent;
    --_btn-hover-text-color: #ffffff;
    --_btn-hover-border: none;
  }

  /* ---- Size defaults (md reproduces the legacy 16px padding / 14px font) ---- */
  .size-sm {
    --_btn-padding: 8px 12px;
    --_btn-font-size: 13px;
  }

  .size-md {
    --_btn-padding: 16px;
    --_btn-font-size: 14px;
  }

  .size-lg {
    --_btn-padding: 20px 28px;
    --_btn-font-size: 16px;
  }

  .icon-only {
    --_btn-padding: 8px;
  }

  .icon-only.size-sm {
    --_btn-padding: 6px;
  }

  .icon-only.size-lg {
    --_btn-padding: 12px;
  }

  .full-width {
    --button-width: 100%;
  }

  /* Opt-in only. With the default nowrap label, fit-content never drops below the
     label's full width, so a percentage cap on the inner button resolves against
     an already label-wide container and a Button in a parent narrower than its
     label (a flex row, a grid cell or a plain block) cannot shrink. Capping the
     container itself gives that percentage something real to resolve against.

     The box is `width: 100%` bounded by `max-width: max-content` rather than
     `fit-content`: as wide as the label and never wider than the parent, with no
     intrinsic keyword as its width. Firefox and WebKit size a `1fr` or `auto`
     grid track to at least the content width of an item whose width is such a
     keyword, so the track grew to the label and the Button never shrank in a grid
     cell (Chromium shrinks the track). A percentage is not counted that way.
     `width: auto` would shrink the track too, but it stretches the box across a
     block, stretch or `justify-items: normal` parent, and `margin: auto` on the
     root would stop centring it. As a flex item the box is clamped to the
     label's width, so `flex-grow` on the root does not widen it. A custom
     `--button-width` replaces the max-content bound, and `fullWidth` sets it
     to 100%.

     Deliberately class-gated rather than a pair of tokens on every container: an
     unconditional declaration here would outrank a consumer's own max-width class
     on the root (the scoped selector is more specific). The class carries the
     component prefix because `classes` lands on this same element, and a
     consumer's own `shrinkable` class must not opt a Button in. */
  .button-container.button-shrinkable {
    min-width: 0;
    width: 100%;
    max-width: var(--button-width, max-content);
  }

  .button-container.button-shrinkable > .button-el {
    max-width: var(--button-max-width, 100%);
  }

  /* An icon with a percentage max-width (the common `img { max-width: 100% }`
     reset) has a min-content width of zero, so the shrinking button would
     squeeze it along with the label. */
  .button-container.button-shrinkable > .button-el > .button-icon {
    flex-shrink: 0;
  }

  .button-el {
    max-height: var(--button-max-height);
    max-width: var(--button-max-width);
    min-width: var(--button-min-width);
    font-family: var(--button-font-family);
    font-weight: var(--button-font-weight, 500);
    font-size: var(--button-font-size, var(--_btn-font-size, 14px));
    background-color: var(--button-color, var(--_btn-color, #3a4550));
    /* Image layer, deliberately not the `background` shorthand — the shorthand
       would reset a consumer's own background-image/position/size layers
       whenever the hook is unset. Gradients go here; solids stay on --button-color. */
    background-image: var(--button-background, none);
    color: var(
      --button-text-color,
      var(--_btn-text-color, var(--button-neutral-text-color, white))
    );
    height: var(--button-height, fit-content);
    padding: var(--button-padding, var(--_btn-padding, 16px));
    margin: var(--button-margin);
    border-radius: var(--button-border-radius, var(--radius, 6px));
    width: var(--button-width, fit-content);
    cursor: var(--cursor, pointer);
    opacity: var(--opacity, 1);
    border: var(--button-border, var(--_btn-border, none));
    box-sizing: border-box;
    text-decoration: var(--button-text-decoration, none);
    line-height: var(--button-line-height, normal);
    display: flex;
    justify-content: var(--button-justify-content, center);
    align-items: center;
    flex-direction: var(--button-content-flex-direction, row);
    gap: var(--button-content-gap, 16px);
    visibility: var(--button-visibility, visible);
    box-shadow: var(--button-box-shadow, none);
    transition: var(--button-transition, none);

    /* A button label should never soft-wrap onto a second line as the label text
       changes (e.g. "Select" -> "Select (1)") — that jitters the layout around it.
       Consumers that genuinely want multi-line buttons opt back in via the var. */
    white-space: var(--button-white-space, nowrap);
  }

  .button-el.disabled,
  .button-el:disabled {
    cursor: var(--disabled-cursor, not-allowed);
    opacity: var(--disabled-opacity, 0.4);
    color: var(--disabled-text-color, var(--button-text-color, var(--_btn-text-color, white)));
    /* A disabled button keeps its own font (as 1.x did), not its container's. */
    font-size: var(--disabled-font-size, inherit);
    font-weight: var(--disabled-font-weight, inherit);
    text-decoration: var(--button-disabled-text-decoration, var(--button-text-decoration, none));
    /* Preserve the variant border when disabled so secondary (bordered) stays distinct from ghost. */
    border: var(--disabled-border, var(--button-border, var(--_btn-border, none)));
    background: var(
      --disabled-background-color,
      var(--button-background, var(--button-color, var(--_btn-color, #3a4550)))
    );
    box-shadow: var(
      --button-disabled-box-shadow,
      var(--disabled-box-shadow, var(--button-box-shadow, none))
    );
  }

  .button-loader {
    order: var(--button-loader-order, 1);
  }

  .button-icon {
    order: var(--button-icon-order, 2);
    display: var(--button-icon-display);
  }

  /* Only the opt-in iconSrc picture reads this size, so a consumer's own icon snippet keeps
     whatever size it set itself. */
  .button-icon-src {
    --image-width: var(--button-icon-size, 16px);
    --image-height: var(--button-icon-size, 16px);
  }

  .button-text {
    order: var(--button-text-order, 3);
    display: var(--button-text-display);

    /* With nowrap as the default, a label longer than the button's box would
       otherwise bleed past it — truncate with an ellipsis instead. Full labels
       stay available via the button's accessible name / title at the call site. */
    overflow: var(--button-text-overflow, hidden);
    text-overflow: ellipsis;
  }

  /* 1.x `showLoader` without a loader type: disabled, but drawn like an enabled button. */
  /* Opt-in 1.x behaviour (`disabledKeepsFont`): a disabled button keeps its own font instead of
     its container's. An explicit --disabled-font-size / --disabled-font-weight still wins. */
  .button-el.disabled.keeps-font,
  .button-el:disabled.keeps-font {
    font-size: var(--disabled-font-size, var(--button-font-size, var(--_btn-font-size, 14px)));
    font-weight: var(--disabled-font-weight, var(--button-font-weight, 500));
  }

  .button-el.disabled.legacy-busy {
    opacity: var(--opacity, 1);
    cursor: var(--cursor, pointer);
  }

  .button-el:hover:not(.disabled) {
    background: var(
      --button-hover-color,
      var(
        --_btn-hover-color,
        var(--button-background, var(--button-color, var(--_btn-color, #3a4550)))
      )
    );
    color: var(
      --button-hover-text-color,
      var(--_btn-hover-text-color, var(--button-text-color, var(--_btn-text-color, white)))
    );
    border: var(
      --button-hover-border,
      var(--_btn-hover-border, var(--button-border, var(--_btn-border, none)))
    );
    transform: var(--button-hover-transform);
    box-shadow: var(--button-hover-box-shadow, var(--button-box-shadow, none));
  }

  .button-el:active:not(.disabled) {
    transform: var(--button-active-transform);
    background: var(
      --button-active-background,
      var(--button-background, var(--button-color, var(--_btn-color, #3a4550)))
    );
    box-shadow: var(--button-active-box-shadow, var(--button-box-shadow, none));
  }

  .button-el:focus-visible {
    box-shadow: var(--button-focus-visible-box-shadow, var(--button-box-shadow, none));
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

    /* The loader is not the only motion here. `--button-transition` defaults to
       `none`, so this rule does nothing until a consumer opts in -- and the
       documented way to opt in is exactly a hover/press animation, which is
       what a user asking for reduced motion is asking not to have. The sweep
       that covered every transition in ThemeSwitcher stopped at the one
       animation the brief named in this file. */
    .button-el,
    .button-container {
      transition: none;
    }
  }
</style>
