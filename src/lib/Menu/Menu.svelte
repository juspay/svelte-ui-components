<script lang="ts">
  import { nextEnabledIndex } from '../_interaction/nextEnabledIndex';
  import {
    viewportPortalPosition,
    viewportPortalTarget,
    watchViewport
  } from '../_interaction/viewport';
  import { tick, onDestroy } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import Img from '../Img/Img.svelte';
  import { computeMenuDropdownPosition } from './dropdownPosition';
  import { eventHitsInside, registerDismissible } from '../_interaction/dismissal';
  import { findInteractive } from '../_interaction/focusable';
  import { tokenizedFly } from '../Animations/tokenizedFly';
  import type { MenuProperties, MenuItem, MenuPlacement } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    items,
    open = $bindable(false),
    testId,
    trigger,
    interactiveTrigger = false,
    onselect: onselectProp,
    onSelect: onSelectLegacy,
    onopen: onopenProp,
    onOpen: onOpenLegacy,
    onclose: oncloseProp,
    onClose: onCloseLegacy,
    classes,
    transformSvg,
    selectedValue = null,
    role: menuRole = 'menu',
    ariaLabel: menuAriaLabel,
    triggerAriaLabel,
    id: menuId,
    placement = 'bottom-left',
    usePortal = false
  }: MenuProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onselect = $derived(
    resolveDeprecatedProp('Menu', 'onSelect', 'onselect', onSelectLegacy, onselectProp)
  );
  const onopen = $derived(
    resolveDeprecatedProp('Menu', 'onOpen', 'onopen', onOpenLegacy, onopenProp)
  );
  const onclose = $derived(
    resolveDeprecatedProp('Menu', 'onClose', 'onclose', onCloseLegacy, oncloseProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onselect, onopen, onclose);
  });

  let itemRole = $derived(menuRole === 'listbox' ? 'option' : 'menuitem');

  let menuContainerEl: HTMLDivElement | null = $state(null);
  let menuListEl: HTMLDivElement | null = $state(null);
  let triggerEl: HTMLDivElement | null = $state(null);
  let dropdownWidth = $state(0);
  let dropdownHeight = $state(0);
  // Portal placement reads untracked DOM (container rect, viewport); bump on
  // scroll/resize so the derived style re-runs while the menu is open.
  let portalTick = $state(0);
  let focusedIndex: number = $state(-1);
  let typeaheadQuery: string = $state('');
  let typeaheadTimer: ReturnType<typeof setTimeout> | null = $state(null);

  /** Fixed corner the dropdown is currently anchored to (resolved from `placement`). */
  let resolvedPlacement: Exclude<MenuPlacement, 'auto'> = $state('bottom-left');
  /** True while an `'auto'` open is measuring the hidden panel — suppresses paint. */
  let measuringPlacement: boolean = $state(false);

  /** Viewport padding the auto placement keeps between the panel and the edges. */
  const AUTO_PLACEMENT_VIEWPORT_MARGIN = 8;

  /**
   * Resolves `'auto'` against the live geometry: the panel renders hidden at the
   * default corner first, then flips right/up only when the default overflows
   * the viewport and the opposite side actually has room for the panel.
   */
  function resolveAutoPlacement(): Exclude<MenuPlacement, 'auto'> {
    if (menuContainerEl === null || menuListEl === null) {
      return 'bottom-left';
    }
    const containerRect = menuContainerEl.getBoundingClientRect();
    const panelRect = menuListEl.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const overflowsRight =
      containerRect.left + panelRect.width > viewportWidth - AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const fitsRightAnchored =
      containerRect.right - panelRect.width >= AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const horizontal = overflowsRight && fitsRightAnchored ? 'right' : 'left';

    const overflowsBottom =
      containerRect.bottom + panelRect.height > viewportHeight - AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const fitsAbove = containerRect.top - panelRect.height >= AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const vertical = overflowsBottom && fitsAbove ? 'top' : 'bottom';

    return `${vertical}-${horizontal}`;
  }

  // Gap between trigger and portaled panel, matching the --menu-margin default.
  const PORTAL_MENU_GAP = 4;

  // Small anchored dropdown: --distance-medium / --duration-quick tiers — snappier
  // and less travel than CommandMenu's centered palette. 150ms matches
  // --duration-quick exactly, so the duration chain picks up that named tier
  // before falling to --motion-duration. easingTokens is new: tokenizedFly now
  // parses a CSS easing-token string (keyword or cubic-bezier) into a JS
  // EasingFunction, so --menu-panel-transition-easing has a live hook --
  // --ease-smooth-out is the shared named tier, cubicOut stays the ultimate JS
  // fallback if no token resolves.
  const panelTransitionParams = {
    y: 12,
    durationTokens: ['--menu-panel-transition-duration', '--duration-quick', '--motion-duration'],
    fallbackDuration: 150,
    distanceTokens: ['--menu-panel-transition-distance', '--distance-medium'],
    fallbackDistance: 12,
    easingTokens: ['--menu-panel-transition-easing', '--ease-smooth-out', '--motion-easing']
  };

  // Keep the portaled panel anchored to its trigger while the page scrolls or
  // resizes. Mirrors the chart-tooltip portal pattern; $effect is the sanctioned
  // reactive escape hatch here for untracked window listeners. Reposition work is
  // coalesced into one animation frame so fast/inertial scrolling can't thrash
  // layout with a getBoundingClientRect on every event.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (!usePortal || !open || typeof window === 'undefined') {
      return;
    }
    return watchViewport(() => {
      portalTick += 1;
    });
  });

  /**
   * Svelte action: relocates the dropdown out to its root when usePortal is set,
   * so a position:fixed panel is never clipped by an overflow/scroll ancestor
   * (e.g. a table cell). No-op otherwise; `use:` actions never run during SSR.
   */
  const portalToRoot = (node: HTMLElement) => {
    if (!usePortal) {
      return;
    }
    viewportPortalTarget(node, true).appendChild(node);
    return { destroy: () => node.remove() };
  };

  let portalStyle = $derived.by(() => {
    if (!usePortal || !open || menuContainerEl === null) {
      return '';
    }
    void portalTick;
    const containerRect = menuContainerEl.getBoundingClientRect();
    const viewport =
      typeof window === 'undefined'
        ? { width: Number.POSITIVE_INFINITY, height: Number.POSITIVE_INFINITY }
        : { width: window.innerWidth, height: window.innerHeight };
    const { left, top } = computeMenuDropdownPosition({
      container: {
        left: containerRect.left,
        right: containerRect.right,
        top: containerRect.top,
        bottom: containerRect.bottom
      },
      dropdown: { width: dropdownWidth, height: dropdownHeight },
      placement: resolvedPlacement,
      gap: PORTAL_MENU_GAP,
      viewport
    });
    // Inline wins over the corner-class anchoring, so the portaled panel is
    // driven entirely by these fixed coordinates. Default into the top-layer
    // z-index band (root stacking context competes with modals/sheets); consumers
    // still override via --menu-z-index.
    const fixed = viewportPortalPosition(viewportPortalTarget(menuContainerEl, true), left, top);
    const transform =
      fixed.transform === '' ? '' : `transform-origin:0 0;transform:${fixed.transform};`;
    return `position:fixed;left:${fixed.left}px;top:${fixed.top}px;right:auto;bottom:auto;margin:0;${transform}z-index:var(--menu-z-index,1000);`;
  });

  let selectableItems: MenuItem[] = $derived(
    items.filter((item) => item.separator !== true && item.disabled !== true)
  );

  let selectableIndexMap: SvelteMap<MenuItem, number> = $derived(
    new SvelteMap(selectableItems.map((item, i) => [item, i]))
  );

  function toggle() {
    if (open) {
      close();
    } else {
      openMenu();
    }
  }

  function openMenu(startIndex: number | null = null) {
    open = true;
    if (placement === 'auto') {
      // Render the panel hidden at the default corner for one tick so it has
      // real dimensions to measure, then anchor it to the resolved corner.
      resolvedPlacement = 'bottom-left';
      measuringPlacement = true;
    } else {
      resolvedPlacement = placement;
      measuringPlacement = false;
    }
    // With a known selection, opening focuses the selected option (listbox
    // convention) instead of always parking the focus highlight on item 0.
    const selectedItem =
      selectedValue != null
        ? (items.find((item) => item.value === selectedValue && item.disabled !== true) ?? null)
        : null;
    const initialIndex =
      startIndex ?? (selectedItem !== null ? getSelectableIndex(selectedItem) : 0);
    focusedIndex = initialIndex;
    onopen?.();
    tick().then(() => {
      if (placement === 'auto') {
        resolvedPlacement = resolveAutoPlacement();
        measuringPlacement = false;
      }
      focusItem(initialIndex);
    });
  }

  // Guarded rather than assumed single-fire: out:tokenizedFly keeps the dropdown
  // (and its handlers) mounted for the outro's duration, so a second Escape,
  // outside click, or item interaction landing during that window would
  // otherwise fire onclose/onselect (and re-run focus restoration) again before
  // Svelte actually tears it down.
  function close() {
    if (!open) {
      return;
    }
    open = false;
    focusedIndex = -1;
    typeaheadQuery = '';
    onclose?.();
    focusTrigger();
  }

  /**
   * Returns focus to whatever is actually focusable for this trigger. Under
   * `interactiveTrigger` the wrapper carries no tabindex, so focusing it is a no-op and
   * focus falls to <body> — the control the snippet rendered is the real target.
   * The search follows `<slot>` projection and open shadow roots: through `<sui-menu>`
   * that control is the consumer's slotted element, which `querySelector` on the
   * wrapper cannot see.
   */
  function focusTrigger() {
    if (triggerEl === null) {
      return;
    }
    if (interactiveTrigger) {
      const control = findInteractive(triggerEl);
      if (control !== null) {
        control.focus({ preventScroll: true });
        return;
      }
    }
    triggerEl.focus({ preventScroll: true });
  }

  function selectItem(item: MenuItem) {
    if (!open || item.disabled === true) {
      return;
    }
    onselect?.(item);
    close();
  }

  function focusItem(index: number) {
    if (menuListEl === null) {
      return;
    }
    const focusableItems = menuListEl.querySelectorAll(
      `[role="${itemRole}"]:not([aria-disabled="true"])`
    );
    const item = focusableItems.item(index);
    if (index >= 0 && index < focusableItems.length && item instanceof HTMLElement) {
      item.focus();
    }
  }

  function getSelectableIndex(item: MenuItem): number {
    return selectableIndexMap.get(item) ?? -1;
  }

  function handleTriggerKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(selectableItems.length - 1);
    }
  }

  /**
   * Keydown wiring handed to an `interactiveTrigger` snippet. Enter and Space are
   * deliberately NOT handled here: the snippet owns a real `<button>`, which already
   * synthesises a click from both, and that click is already wired to `toggle`. Handling
   * them again would open a menu the click then immediately closes. Only the arrow keys —
   * which no native button implements — are added.
   */
  function handleInteractiveTriggerKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openMenu(selectableItems.length - 1);
    }
  }

  function handleMenuKeydown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        focusedIndex = nextEnabledIndex(selectableItems.length, focusedIndex, 1, true);
        focusItem(focusedIndex);
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        focusedIndex = nextEnabledIndex(
          selectableItems.length,
          Math.max(0, focusedIndex),
          -1,
          true
        );
        focusItem(focusedIndex);
        break;
      }
      case 'Home': {
        event.preventDefault();
        focusedIndex = 0;
        focusItem(focusedIndex);
        break;
      }
      case 'End': {
        event.preventDefault();
        focusedIndex = selectableItems.length - 1;
        focusItem(focusedIndex);
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const selected = selectableItems.at(focusedIndex);
        if (focusedIndex >= 0 && typeof selected !== 'undefined') {
          selectItem(selected);
        }
        break;
      }
      case 'Tab': {
        close();
        break;
      }
      default: {
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          handleTypeahead(event.key);
        }
        break;
      }
    }
  }

  function handleTypeahead(char: string) {
    if (typeaheadTimer !== null) {
      clearTimeout(typeaheadTimer);
    }
    typeaheadQuery += char.toLowerCase();
    typeaheadTimer = setTimeout(() => {
      typeaheadQuery = '';
    }, 500);

    const matchIndex = selectableItems.findIndex((item) =>
      item.label.toLowerCase().startsWith(typeaheadQuery)
    );
    if (matchIndex >= 0) {
      focusedIndex = matchIndex;
      focusItem(focusedIndex);
    }
  }

  function handleOutsidePress(event: Event) {
    // A portaled panel lives outside menuContainerEl, so a press on a separator
    // or padding inside it is not contained — treat the panel node as "inside"
    // too, matching the in-flow behaviour of not closing on such presses. The
    // module has already established the press is outside menuContainerEl
    // (that's `element` below) before calling this at all, so only the portal
    // case needs a second check here.
    if (eventHitsInside(menuListEl, event)) {
      return;
    }
    close();
  }

  /**
   * Registers this dropdown as the topmost dismissible layer for exactly the
   * span it exists (the `{#if open}` block below) and releases it again on
   * teardown — including when the component unmounts while still open, so a
   * stale layer never survives to swallow a later Escape meant for whatever
   * opens next. Escape and outside-press used to be answered here directly
   * (a document click listener added in onMount, and an Escape case in
   * handleMenuKeydown); routed through the shared module instead so only the
   * topmost open surface — this menu, or a Modal/Sheet/another Menu opened on
   * top of it — answers either.
   */
  function dismissalAction(_node: HTMLDivElement) {
    const release = registerDismissible({
      element: () => menuContainerEl,
      onEscape: close,
      onOutside: handleOutsidePress
    });
    return {
      destroy: release
    };
  }

  onDestroy(() => {
    if (typeaheadTimer !== null) {
      clearTimeout(typeaheadTimer);
    }
  });
</script>

<div
  class="menu-container {classes ?? ''}"
  bind:this={menuContainerEl}
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
>
  <!-- Two shapes on purpose. When the snippet renders its own interactive element this
       wrapper must NOT be a second one: two focusable nodes for one conceptual trigger
       means two Tab stops, both announcing as a button, and interactive content nested
       inside interactive content. The wiring is handed to the snippet instead, for it to
       spread onto the one real control. Written as two branches rather than conditional
       attributes so role/tabindex stay statically paired — Svelte's a11y check reads them
       together, and a dynamic pair trips a11y_no_noninteractive_tabindex. -->
  {#if interactiveTrigger}
    <div class="menu-trigger" bind:this={triggerEl}>
      {#if typeof trigger === 'function'}
        {@render trigger({
          onclick: toggle,
          onkeydown: handleInteractiveTriggerKeydown,
          ariaHaspopup: 'menu',
          ariaExpanded: open
        })}
      {/if}
    </div>
  {:else}
    <div
      class="menu-trigger"
      bind:this={triggerEl}
      onclick={toggle}
      onkeydown={handleTriggerKeydown}
      role="button"
      tabindex="0"
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={triggerAriaLabel ?? null}
    >
      {#if typeof trigger === 'function'}
        {@render trigger({
          onclick: toggle,
          onkeydown: handleTriggerKeydown,
          ariaHaspopup: 'menu',
          ariaExpanded: open
        })}
      {/if}
    </div>
  {/if}

  {#if open}
    <!-- `open` flips false the instant close()/selectItem() run, but this
         subtree stays mounted for the out:tokenizedFly outro below -- Svelte
         only destroys it once its own out-transition finishes. `inert` pulls
         the fading-but-still-mounted dropdown out of the accessibility tree
         (and tab order) on that same instant, matching what aria-expanded on
         the trigger already reports. close()/selectItem() are already guarded
         against a stray interaction landing here regardless -- this is the
         matching fix for what AT perceives, not a second copy of that guard. -->
    <div
      class="menu-dropdown menu-dropdown-{placement === 'auto' ? resolvedPlacement : placement}"
      class:menu-dropdown-measuring={measuringPlacement}
      bind:this={menuListEl}
      bind:clientWidth={dropdownWidth}
      bind:clientHeight={dropdownHeight}
      role={menuRole}
      id={menuId}
      aria-label={menuAriaLabel}
      tabindex="-1"
      inert={!open}
      style={portalStyle}
      onkeydown={handleMenuKeydown}
      use:portalToRoot
      use:dismissalAction
      in:tokenizedFly={panelTransitionParams}
      out:tokenizedFly={panelTransitionParams}
    >
      {#each items as item (item.value)}
        {#if item.separator === true}
          <div class="menu-separator" role="separator"></div>
        {:else}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <div
            class="menu-item"
            class:menu-item-danger={item.danger === true}
            class:menu-item-disabled={item.disabled === true}
            class:menu-item-selected={selectedValue != null && item.value === selectedValue}
            role={itemRole}
            id={item.id}
            tabindex={item.disabled === true || menuRole === 'listbox' ? -1 : 0}
            aria-disabled={item.disabled === true ? 'true' : null}
            aria-selected={menuRole === 'listbox'
              ? selectedValue != null
                ? item.value === selectedValue
                : focusedIndex === getSelectableIndex(item)
                  ? true
                  : null
              : null}
            onclick={() => selectItem(item)}
            onfocus={() => {
              if (item.disabled !== true) {
                focusedIndex = getSelectableIndex(item);
              }
            }}
            data-pw={typeof testId === 'string' ? `${testId}-item-${item.value}` : null}
            testID={typeof testId === 'string' ? `${testId}-item-${item.value}` : null}
          >
            {#if typeof item.icon === 'string'}
              <span class="menu-item-icon">
                <!-- Inline the SVG so currentColor strokes/fills inherit the item's
                     text colour (danger items tint their icon red, dark theme works);
                     non-SVG URLs fall back to the plain <img> render automatically. -->
                <Img inlineSvg src={item.icon} alt="" fallback="" {transformSvg} />
              </span>
            {/if}
            <span class="menu-item-label">{item.label}</span>
          </div>
        {/if}
      {/each}
    </div>
  {/if}
</div>

<style>
  .menu-container {
    position: var(--menu-container-position, relative);
    display: var(--menu-container-display, inline-block);
    font-family: var(--menu-font-family, inherit);
    font-size: var(--menu-font-size, 14px);
  }

  .menu-trigger {
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  /* :focus-visible, not :focus: the trigger is opened by mouse click as often
     as by keyboard (onclick={toggle} above), and a ring on every mouse-opened
     menu would be noise. The default used to be `none` with nothing standing
     in for it, so a keyboard user tabbing to (or landing back on, after
     Escape closes the dropdown) the trigger had no visible sign it was
     focused. SplitButton's own trigger wraps this same element and used to
     set --menu-trigger-focus-outline to `none` for the identical reason --
     see its .split-button-trigger, now fixed to inherit this default instead. */
  .menu-trigger:focus-visible {
    outline: var(--menu-trigger-focus-outline, 2px solid #2563eb);
    outline-offset: var(--menu-trigger-focus-outline-offset, 2px);
  }

  .menu-dropdown {
    position: absolute;
    z-index: var(--menu-z-index, 10);
    top: var(--menu-dropdown-top, 100%);
    left: var(--menu-dropdown-left, 0);
    background-color: var(--menu-background-color, #ffffff);
    border: var(--menu-border, 1px solid #e0e0e0);
    border-radius: var(--menu-border-radius, var(--radius, 4px));
    box-shadow: var(--menu-box-shadow, 0px 4px 16px rgba(0, 0, 0, 0.12));
    min-width: var(--menu-min-width, 160px);
    max-height: var(--menu-max-height, 240px);
    overflow-y: auto;
    padding: var(--menu-padding, 4px 0);
    margin: var(--menu-margin, 4px 0);
  }

  /* Placement corners — `bottom-left` is the base rule above (and stays fully
     driven by the --menu-dropdown-top/left consumer tokens); the other corners
     override the anchoring sides. The chained selector outweighs the base rule
     regardless of source order. */
  .menu-dropdown.menu-dropdown-bottom-right {
    left: auto;
    right: 0;
  }

  .menu-dropdown.menu-dropdown-top-left {
    top: auto;
    bottom: 100%;
  }

  .menu-dropdown.menu-dropdown-top-right {
    top: auto;
    bottom: 100%;
    left: auto;
    right: 0;
  }

  /* One-tick measuring pass for placement="auto": the panel needs rendered
     dimensions before the corner is chosen, without a visible flash. */
  .menu-dropdown.menu-dropdown-measuring {
    visibility: hidden;
  }

  .menu-item {
    display: flex;
    align-items: center;
    padding: var(--menu-item-padding, 8px 12px);
    cursor: pointer;
    color: var(--menu-item-color, #333333);
    background-color: var(--menu-item-background-color, transparent);
    gap: var(--menu-item-gap, 8px);
    white-space: var(--menu-item-white-space, nowrap);
    -webkit-tap-highlight-color: transparent;
  }

  .menu-item:hover {
    background-color: var(--menu-item-hover-background-color, #f5f5f5);
    color: var(--menu-item-hover-color, var(--menu-item-color, #333333));
  }

  .menu-item:focus {
    background-color: var(--menu-item-focus-background-color, #f0f0f0);
    outline: var(--menu-item-focus-outline, none);
  }

  /* True selection (selectedValue match) — distinct from transient focus so the
     highlight follows the chosen option, not wherever keyboard focus landed. */
  .menu-item-selected {
    background-color: var(--menu-item-selected-background-color, transparent);
    color: var(--menu-item-selected-color, inherit);
  }

  .menu-item-danger {
    color: var(--menu-item-danger-color, #dc3545);
  }

  .menu-item-danger:hover {
    background-color: var(--menu-item-danger-hover-background-color, #fff0f0);
    color: var(--menu-item-danger-hover-color, var(--menu-item-danger-color, #dc3545));
  }

  .menu-item-danger:focus {
    background-color: var(--menu-item-danger-focus-background-color, #fff0f0);
  }

  .menu-item-disabled {
    opacity: var(--menu-item-disabled-opacity, 0.4);
    cursor: var(--menu-item-disabled-cursor, not-allowed);
    pointer-events: none;
  }

  .menu-separator {
    height: var(--menu-separator-height, 1px);
    background-color: var(--menu-separator-color, #e0e0e0);
    margin: var(--menu-separator-margin, 4px 0);
  }

  .menu-item-icon {
    display: inline-flex;
    height: var(--menu-item-icon-height, 16px);
    width: var(--menu-item-icon-width, 16px);
    flex-shrink: 0;
  }

  .menu-item-icon :global(img),
  .menu-item-icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .menu-item-label {
    flex: 1;
    font-weight: var(--menu-item-font-weight, 400);
    line-height: var(--menu-item-line-height, 1.4);
  }
</style>
