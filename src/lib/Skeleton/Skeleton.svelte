<script module lang="ts">
  const ancestor = Symbol('Skeleton');
</script>

<script lang="ts">
  import { getContext, setContext } from 'svelte';
  import type { SkeletonProperties } from './properties';
  import { observeSkeleton } from './measurement';

  let {
    loading = false,
    label = 'Loading',
    minDuration = 0,
    classes,
    testId,
    children
  }: SkeletonProperties = $props();
  const parent = getContext<(() => boolean) | null>(ancestor);
  let holding = $state(false);
  const covered = $derived(parent?.() ?? false);
  const busy = $derived(!covered && (loading || holding));
  // The outermost active loader owns measurement and announcement for the whole subtree.
  setContext(ancestor, () => covered || busy);
  const statusId = $props.id();

  function duration(_node: HTMLElement, pending: boolean) {
    let timer: ReturnType<typeof setTimeout> | null = null;
    function update(active: boolean) {
      if (active && minDuration > 0) {
        if (timer !== null) {
          clearTimeout(timer);
        }
        holding = true;
        timer = setTimeout(() => {
          holding = false;
        }, minDuration);
      }
    }
    update(pending);
    return {
      update,
      destroy() {
        if (timer !== null) {
          clearTimeout(timer);
        }
      }
    };
  }

  // Insert the region empty outside busy ancestors, then announce once on the next frame.
  function announce(host: HTMLElement, active: boolean) {
    const region = host.ownerDocument.createElement('span');
    region.id = statusId;
    region.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
    let frame = 0;
    function clear() {
      cancelAnimationFrame(frame);
      region.remove();
      region.textContent = '';
    }
    function update(enabled: boolean) {
      clear();
      if (enabled) {
        let anchor = host;
        for (let node = host.parentElement; node !== null; node = node.parentElement) {
          if (node.matches('[aria-busy="true"], [inert]')) {
            anchor = node;
          }
        }
        region.setAttribute('role', 'status');
        anchor.before(region);
        frame = requestAnimationFrame(() => {
          region.textContent = label;
        });
      }
    }
    update(active);
    return { update, destroy: clear };
  }

  function measure(overlay: HTMLElement, id: string) {
    const content = overlay.previousElementSibling;
    if (content instanceof HTMLElement) {
      let stop = observeSkeleton(content, overlay, id);
      return {
        update(next: string) {
          stop?.();
          stop = observeSkeleton(content, overlay, next);
        },
        destroy() {
          stop?.();
        }
      };
    }
  }
</script>

<div
  use:duration={loading}
  use:announce={busy}
  data-skeleton
  class="skeleton {classes ?? ''}"
  class:busy
  data-pw={testId ?? null}
  testID={testId ?? null}
  aria-busy={busy}
  aria-describedby={busy ? statusId : null}
>
  <!-- Inert alone still submits values. Keep even a consumer's first legend inside a wrapper. -->
  <fieldset class="content" disabled={busy} role="presentation">
    <div class="slot">{@render children()}</div>
  </fieldset>
  {#if busy}
    <div class="overlay" use:measure={testId ?? 'skeleton'} aria-hidden="true"></div>
  {/if}
</div>

<style>
  .skeleton:not(.busy),
  .content,
  .slot {
    display: contents;
  }

  .busy {
    position: relative;
    min-width: 0;
    isolation: isolate;
    pointer-events: auto;
  }

  /* Mask bare text even on ancestors that supply inherited ink to a real header. */
  .busy > .content,
  .busy
    > .content
    :global(
      *:not(
        [data-shimmer-ignore],
        [data-shimmer-ignore] *,
        [data-shimmer-ignore-header] thead,
        [data-shimmer-ignore-header] thead *
      )
    ) {
    -webkit-text-fill-color: transparent !important;
    text-shadow: none !important;
  }

  .busy > .content :global(:is([data-shimmer-ignore], [data-shimmer-ignore-header] thead)) {
    -webkit-text-fill-color: currentColor !important;
  }

  .busy > .content :global([data-skeleton-shadow]) {
    opacity: 0 !important;
  }

  .busy
    > .content
    :global(
      :is(
        img,
        svg,
        video,
        audio,
        canvas,
        iframe,
        input,
        select,
        textarea,
        button,
        [role='checkbox'],
        object,
        embed,
        [data-shimmer-no-children]
      ):not(
        [data-shimmer-ignore],
        [data-shimmer-ignore] *,
        [data-shimmer-ignore-header] thead,
        [data-shimmer-ignore-header] thead *
      )
    ) {
    visibility: hidden !important;
  }

  .overlay {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 1;
  }

  .overlay > :global(div) {
    position: absolute;
    overflow: hidden;
    border-radius: var(--shimmer-border-radius, var(--radius, 4px));
    background-color: var(--shimmer-background, #e0e0e0);
    opacity: var(--shimmer-opacity, 1);
  }

  .overlay > :global(div)::after {
    content: '';
    position: absolute;
    inset: 0 -30%;
    background: linear-gradient(
      90deg,
      transparent,
      var(--shimmer-highlight, rgba(255, 255, 255, 0.4)),
      transparent
    );
  }

  @media (prefers-reduced-motion: no-preference) {
    .overlay > :global(div)::after {
      animation: sweep var(--shimmer-duration, var(--motion-duration, 1.5s))
        var(--skeleton-block-animation-easing, var(--motion-easing, ease-in-out)) infinite alternate;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .overlay > :global(div)::after {
      display: none;
    }
  }

  @keyframes sweep {
    from {
      transform: translateX(-15%);
    }
    to {
      transform: translateX(15%);
    }
  }
</style>
