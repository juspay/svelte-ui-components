<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { ThemeSwitcherOption, ThemeSwitcherProperties } from './properties';
  import { getStorageItem, setStorageItem } from '#lib/utils.js';
  import sunSvg from '#lib/assets/sun.svg?raw';
  import moonSvg from '#lib/assets/moon.svg?raw';
  import monitorSvg from '#lib/assets/monitor.svg?raw';
  import paletteSvg from '#lib/assets/palette.svg?raw';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  const DEFAULT_OPTIONS: ThemeSwitcherOption[] = [
    { value: 'light', label: 'Light theme' },
    { value: 'dark', label: 'Dark theme' },
    { value: 'system', label: 'System theme' }
  ];

  const KNOWN_ICONS: Record<string, string> = {
    light: sunSvg,
    dark: moonSvg,
    system: monitorSvg
  };

  function getDefaultIcon(value: string): string {
    return KNOWN_ICONS[value] ?? paletteSvg;
  }

  let {
    options = DEFAULT_OPTIONS,
    value,
    mode,
    storageKey = 'theme-preference',
    testId,
    classes,
    onchange: onchangeProp,
    onChange: onChangeLegacy
  }: ThemeSwitcherProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onchange = $derived(
    resolveDeprecatedProp('ThemeSwitcher', 'onChange', 'onchange', onChangeLegacy, onchangeProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onchange);
  });

  // `value` is the INITIAL selection, not a controlled binding (docs/ThemeSwitcher.md): once
  // mounted the switcher owns the selection -- clicks, the stored preference and onMount below
  // move it -- so a later change to the prop is deliberately not followed.
  // svelte-ignore state_referenced_locally
  let preference = $state(value ?? 'system');
  let selected = $derived(
    options.find((option) => option.value === preference) ??
      options.find((option) => option.value === 'system') ??
      options.at(0)
  );
  let currentValue = $derived(selected?.value ?? preference);
  let systemPreference: string = $state('light');

  let mounted = false;
  let lastNotified: string | null = null;

  function reportSelection(): void {
    lastNotified = currentValue;
    onchange?.(currentValue, currentValue === 'system' ? systemPreference : currentValue);
  }

  function syncSelection(_node: HTMLElement, value: string) {
    function update(next: string): void {
      if (mounted && next !== lastNotified) {
        reportSelection();
        tick().then(updateIndicator);
      }
    }
    update(value);
    return { update };
  }

  let effectiveMode = $derived(mode ?? (options.length <= 2 ? 'toggle' : 'segment'));
  let currentIndex = $derived(options.findIndex((o) => o.value === currentValue));

  let segmentButtons: HTMLButtonElement[] = $state([]);
  let indicatorLeft: number = $state(0);
  let indicatorWidth: number = $state(0);

  function updateIndicator(): void {
    const btn = segmentButtons.at(currentIndex);
    if (btn instanceof HTMLButtonElement) {
      indicatorLeft = btn.offsetLeft;
      indicatorWidth = btn.offsetWidth;
    }
  }

  function applyValue(newValue: string): void {
    preference = newValue;
    if (typeof storageKey === 'string' && storageKey.length > 0) {
      setStorageItem(storageKey, newValue);
    }
    reportSelection();
    tick().then(updateIndicator);
  }

  function handleToggle(): void {
    const nextIndex = (currentIndex + 1) % options.length;
    const nextOption = options.at(nextIndex);
    if (typeof nextOption === 'object' && nextOption !== null) {
      applyValue(nextOption.value);
    }
  }

  onMount(() => {
    systemPreference = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

    if (typeof storageKey === 'string' && storageKey.length > 0) {
      const stored = getStorageItem(storageKey);
      if (
        typeof stored === 'string' &&
        stored.length > 0 &&
        options.some((o) => o.value === stored)
      ) {
        preference = stored;
      }
    }

    if (options.some((option) => option.value === value) && typeof value === 'string') {
      preference = value;
    }

    mounted = true;
    reportSelection();
    tick().then(updateIndicator);

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (event: MediaQueryListEvent) => {
      systemPreference = event.matches ? 'dark' : 'light';
      if (currentValue === 'system') {
        reportSelection();
      }
    };
    mediaQuery.addEventListener('change', handler);
    return () => {
      mounted = false;
      mediaQuery.removeEventListener('change', handler);
    };
  });
</script>

{#if effectiveMode === 'toggle'}
  <button
    type="button"
    disabled={options.length === 0}
    use:syncSelection={currentValue}
    class="toggle-button {classes ?? ''}"
    onclick={handleToggle}
    aria-label={typeof selected === 'object'
      ? `Switch theme (current: ${selected.label ?? selected.value})`
      : 'Switch theme'}
    data-pw={typeof testId === 'string' ? testId : null}
    testID={typeof testId === 'string' ? testId : null}
  >
    {#each options as option, i (option.value)}
      <span class="icon" class:active={i === currentIndex}>
        {#if typeof option.icon === 'function'}
          {@render option.icon()}
        {:else}
          <!-- eslint-disable svelte/no-at-html-tags -->
          {@html getDefaultIcon(option.value)}
        {/if}
      </span>
    {/each}
  </button>
{:else}
  <div
    use:syncSelection={currentValue}
    class="segment-control {classes ?? ''}"
    data-pw={typeof testId === 'string' ? testId : null}
    testID={typeof testId === 'string' ? testId : null}
  >
    <div
      class="segment-indicator"
      style="left: {indicatorLeft}px; width: {indicatorWidth}px;"
    ></div>
    {#each options as option, i (option.value)}
      <button
        type="button"
        bind:this={segmentButtons[i]}
        class="segment-button"
        data-mode={option.value}
        class:selected={currentValue === option.value}
        onclick={() => applyValue(option.value)}
        aria-label={option.label ?? option.value}
        aria-pressed={currentValue === option.value}
      >
        <span class="icon">
          {#if typeof option.icon === 'function'}
            {@render option.icon()}
          {:else}
            <!-- eslint-disable svelte/no-at-html-tags -->
            {@html getDefaultIcon(option.value)}
          {/if}
        </span>
      </button>
    {/each}
  </div>
{/if}

<style>
  .toggle-button {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--theme-switcher-size, 36px);
    height: var(--theme-switcher-size, 36px);
    padding: 0;
    border: none;
    border-radius: var(--theme-switcher-border-radius, var(--radius, 4px));
    background-color: var(--theme-switcher-bg, transparent);
    cursor: pointer;
    color: var(--theme-switcher-icon-color, #374151);
    transition: background-color
      var(--theme-switcher-transition-duration, var(--motion-duration, 0.3s))
      var(--theme-switcher-transition-easing, var(--motion-easing, ease));
    font-family: inherit;
  }

  .toggle-button:hover {
    background-color: var(--theme-switcher-bg-hover, #f3f4f6);
  }

  .toggle-button:active {
    background-color: var(--theme-switcher-bg-pressed, #e5e7eb);
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--theme-switcher-icon-size, 18px);
    height: var(--theme-switcher-icon-size, 18px);
    transition:
      opacity var(--theme-switcher-transition-duration, var(--motion-duration, 0.3s))
        var(--theme-switcher-transition-easing, var(--motion-easing, ease)),
      transform var(--theme-switcher-transition-duration, var(--motion-duration, 0.3s))
        var(--theme-switcher-transition-easing, var(--motion-easing, ease));
  }

  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .toggle-button .icon {
    position: absolute;
  }

  .toggle-button .icon:not(.active) {
    opacity: 0;
    transform: scale(0.5) rotate(90deg);
  }

  .toggle-button .icon.active {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }

  .segment-control {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--theme-switcher-segment-gap, 2px);
    padding: var(--theme-switcher-segment-padding, 4px);
    background-color: var(--theme-switcher-segment-bg, #f3f4f6);
    border-radius: var(--theme-switcher-border-radius, var(--radius, 4px));
  }

  .segment-indicator {
    display: var(--theme-switcher-segment-indicator-display, block);
    position: absolute;
    top: var(--theme-switcher-segment-padding, 4px);
    bottom: var(--theme-switcher-segment-padding, 4px);
    border-radius: var(--theme-switcher-segment-border-radius, var(--radius, 4px));
    background-color: var(--theme-switcher-segment-active-bg, #ffffff);
    box-shadow: var(--theme-switcher-segment-shadow, 0 1px 2px rgba(0, 0, 0, 0.1));
    transition:
      left var(--theme-switcher-transition-duration, var(--motion-duration, 0.3s))
        var(--theme-switcher-transition-easing, var(--motion-easing, ease)),
      width var(--theme-switcher-transition-duration, var(--motion-duration, 0.3s))
        var(--theme-switcher-transition-easing, var(--motion-easing, ease));
    z-index: 0;
  }

  .segment-button {
    width: var(--theme-switcher-segment-button-width, auto);
    height: var(--theme-switcher-segment-button-height, auto);
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: var(--theme-switcher-segment-button-padding, 6px 10px);
    border: none;
    border-radius: var(--theme-switcher-segment-border-radius, var(--radius, 4px));
    background: transparent;
    cursor: pointer;
    color: var(--theme-switcher-icon-color, #374151);
    transition: color var(--theme-switcher-transition-duration, var(--motion-duration, 0.3s))
      var(--theme-switcher-transition-easing, var(--motion-easing, ease));
    font-family: inherit;
  }

  .segment-button.selected {
    background: var(--theme-switcher-segment-selected-background, transparent);
    color: var(--theme-switcher-icon-color-active, #1f2937);
  }

  /* Unlike the two progress-bar loaders elsewhere in this library, every
     transition here moves between two states that are each fully meaningful
     on their own (a background tint, an icon's shown/hidden pose, the
     indicator's resting position, a label's active color) -- there is no
     in-between frame that could be misread as a different state. Dropping the
     transition just makes the swap instant instead of animated; nothing is
     stranded mid-motion the way a freeze mid-fill would be. Four separate
     rules declare `transition` in this file (toggle background, icon
     opacity/transform, segment indicator left/width, segment label color) --
     all four are covered here, not just the two the icon/indicator case calls
     out, so no motion in this component is left unguarded. Lives in the
     component's own <style> because that is the only stylesheet that reaches
     inside the shadow root a custom-element consumer gets. */
  @media (prefers-reduced-motion: reduce) {
    .toggle-button,
    .icon,
    .segment-indicator,
    .segment-button {
      transition: none;
    }
  }
</style>
