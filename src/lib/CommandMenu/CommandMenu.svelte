<script lang="ts">
  import { nextEnabledIndex } from '../_interaction/nextEnabledIndex';
  import type { CommandMenuProperties, CommandItem } from './properties';
  import { tick, onMount, onDestroy, untrack } from 'svelte';
  import { toStore } from 'svelte/store';
  import { acquireScrollLock, resolveScrollContainer } from '../utils';
  import { registerDismissible } from '../_interaction/dismissal';
  import { getActiveElement } from '../_interaction/focus';
  import { tokenizedFly } from '#lib/Animations/tokenizedFly.js';
  import { SvelteMap } from 'svelte/reactivity';
  import Img from '#lib/Img/Img.svelte';
  import searchSvg from '#lib/assets/search.svg?raw';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  function defaultFilter(item: CommandItem, needle: string): boolean {
    return item.label.toLowerCase().includes(needle.toLowerCase());
  }

  let {
    items,
    open = $bindable(false),
    scrollContainer,
    query = $bindable(''),
    shortcutEnabled = true,
    placeholder = 'Search commands...',
    emptyText = 'No results found.',
    testId,
    itemIcon,
    itemSnippet,
    searchIcon,
    enableHotkey = true,
    filterFn = defaultFilter,
    onselect: onselectProp,
    onSelect: onSelectLegacy,
    onclose: oncloseProp,
    onClose: onCloseLegacy,
    classes,
    ariaLabel = 'Command menu',
    clearStateOnClose = false,
    onquerychange
  }: CommandMenuProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onselect = $derived(
    resolveDeprecatedProp('CommandMenu', 'onSelect', 'onselect', onSelectLegacy, onselectProp)
  );
  const onclose = $derived(
    resolveDeprecatedProp('CommandMenu', 'onClose', 'onclose', onCloseLegacy, oncloseProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onselect, onclose);
  });

  // Stable per-instance ids keep ARIA references distinct across menus.
  const uid = $props.id();
  const listboxId = `command-menu-listbox-${uid}`;

  // Centered, medium-large panel: --distance-large / --duration-base tiers —
  // a command palette warrants more presence than a small anchored dropdown.
  // 200ms matches --duration-base exactly, so the duration chain picks up that
  // named tier before falling to --motion-duration. easingTokens is new:
  // tokenizedFly now parses a CSS easing-token string (keyword or cubic-bezier)
  // into a JS EasingFunction, so --command-menu-panel-transition-easing has a
  // live hook -- --ease-smooth-out is the shared named tier, cubicOut stays the
  // ultimate JS fallback if no token resolves.
  const panelTransitionParams = {
    y: 30,
    durationTokens: [
      '--command-menu-panel-transition-duration',
      '--duration-base',
      '--motion-duration'
    ],
    fallbackDuration: 200,
    distanceTokens: ['--command-menu-panel-transition-distance', '--distance-large'],
    fallbackDistance: 30,
    easingTokens: ['--command-menu-panel-transition-easing', '--ease-smooth-out', '--motion-easing']
  };

  let inputElement: HTMLInputElement | null = $state(null);
  let listElement: HTMLDivElement | null = $state(null);
  let dialogElement: HTMLDivElement | null = $state(null);
  // Captured when the dialog opens, consumed once it unmounts — mirrors
  // Gallery.svelte's lightboxAction so focus returns to whatever opened the
  // command menu instead of falling back to <body>.
  let openerElement: HTMLElement | null = null;

  let filteredItems = $derived.by(() => {
    if (query.trim() === '') {
      return items;
    }
    return items.filter((item) => filterFn(item, query));
  });

  let groupedItems = $derived.by(() => {
    const groups = new SvelteMap<string, CommandItem[]>();
    for (const item of filteredItems) {
      const group = item.group ?? '';
      if (!groups.has(group)) {
        groups.set(group, []);
      }
      const groupList = groups.get(group);
      if (Array.isArray(groupList)) {
        groupList.push(item);
      }
    }
    return groups;
  });

  let flatItems = $derived.by(() => {
    const result: CommandItem[] = [];
    for (const [, groupItems] of groupedItems) {
      for (const item of groupItems) {
        result.push(item);
      }
    }
    return result;
  });

  // A changed result list (including externally changed query/items) resets
  // navigation. Keyboard/pointer navigation can override this until it changes.
  let activeIndex = $derived(flatItems.length > 0 ? 0 : -1);

  let flatIndexLookup = $derived.by(() => {
    const map = new SvelteMap<string, number>();
    for (let i = 0; i < flatItems.length; i++) {
      const item = flatItems.at(i);
      if (typeof item === 'object') {
        map.set(item.value, i);
      }
    }
    return map;
  });

  // aria-activedescendant must point at the id of the highlighted option, which
  // is keyed by its flat index (see the option's own id below) — null once the
  // list is empty, since there is then no option to describe.
  let activeDescendantId = $derived(
    flatItems.at(activeIndex) ? `command-menu-option-${uid}-${activeIndex}` : null
  );

  // Guarded rather than assumed single-fire: out:tokenizedFly keeps the dialog
  // (and its handlers) mounted for the outro's duration, so a second Escape,
  // outside click, or item interaction landing during that window would
  // otherwise fire onclose/onselect again before Svelte actually tears it down.
  function close() {
    if (!open) {
      return;
    }
    open = false;
    if (query !== '') {
      query = '';
      onquerychange?.('');
    }
    activeIndex = 0;
    onclose?.();
  }

  function selectItem(item: CommandItem) {
    if (!open || item.disabled) {
      return;
    }
    onselect?.(item);
    close();
  }

  function findNextActive(from: number, delta: 1 | -1): number {
    return nextEnabledIndex(flatItems.length, from, delta, false, (index) => {
      const item = flatItems.at(index);
      return typeof item !== 'object' || item.disabled === true;
    });
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (!open || event.isComposing || event.keyCode === 229) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        const next = findNextActive(activeIndex, 1);
        if (next >= 0) {
          activeIndex = next;
          scrollActiveIntoView();
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        const prev = findNextActive(activeIndex, -1);
        if (prev >= 0) {
          activeIndex = prev;
          scrollActiveIntoView();
        }
        break;
      }
      case 'Enter': {
        event.preventDefault();
        const item = flatItems.at(activeIndex);
        if (typeof item === 'object' && !item.disabled) {
          selectItem(item);
        }
        break;
      }
      case 'Tab': {
        // aria-modal="true" promises focus stays inside, so Tab cycles rather
        // than escaping. Cycle over whatever is actually tabbable instead of
        // pinning to the input: today the input is the only tab stop (options
        // are tabindex="-1" and are reached with arrows), so the two are
        // equivalent — but pinning would silently break the moment the dialog
        // gains a second tab stop, such as a close button.
        const tabbable = tabbableElements();
        if (tabbable.length === 0) {
          break;
        }
        event.preventDefault();
        const active = getActiveElement(tabbable[0] ?? null);
        const current = active instanceof HTMLElement ? tabbable.indexOf(active) : -1;
        const step = event.shiftKey ? -1 : 1;
        const next = (current + step + tabbable.length) % tabbable.length;
        tabbable.at(next)?.focus();
        break;
      }
    }
  }

  // Everything inside the dialog that Tab would normally reach. `tabindex="-1"`
  // is excluded because those are arrow-key targets, not tab stops.
  function tabbableElements(): HTMLElement[] {
    if (dialogElement === null) {
      return [];
    }
    const candidates = dialogElement.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]'
    );
    return [...candidates].filter(
      (el) =>
        // The options are real <button>s held out of the tab order with
        // tabindex="-1"; they are arrow-key targets. Excluding -1 only in the
        // `[tabindex]` selector would still match them as buttons.
        el.getAttribute('tabindex') !== '-1' &&
        (el.offsetParent !== null || el === getActiveElement(el))
    );
  }

  async function scrollActiveIntoView() {
    await tick();
    if (listElement !== null) {
      const activeEl = listElement.querySelector('[data-active="true"]');
      if (activeEl !== null) {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function handleOverlayClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      close();
    }
  }

  // No focus or typing guard: this listener fires from anywhere, including inside a text
  // field or a terminal. A consumer whose hotkey character can legitimately be typed
  // (Ctrl+K in a shell is kill-line) sets enableHotkey={false} and drives `open` itself from
  // a listener that knows what is focused. The listener stays the plain window listener it
  // always was, added in onMount and removed in onDestroy, so its timing and its order
  // against other listeners are unchanged; the opt-out is read per event, which also makes
  // toggling enableHotkey after mount take effect immediately.
  function handleGlobalKeyDown(event: KeyboardEvent) {
    if (
      !shortcutEnabled ||
      !enableHotkey ||
      event.defaultPrevented ||
      event.isComposing ||
      event.keyCode === 229 ||
      event.repeat ||
      event.altKey
    ) {
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      const dialog = event
        .composedPath()
        .find(
          (node) =>
            node instanceof Element &&
            node.matches('[role="dialog"], [role="alertdialog"], [aria-modal="true"]')
        );
      if (
        dialog instanceof Element &&
        (dialogElement === null || !dialog.contains(dialogElement))
      ) {
        return;
      }
      event.preventDefault();
      if (open) {
        close();
      } else {
        open = true;
      }
    }
  }

  // The action owns the scroll hold until its node goes away; the logical-open
  // observer below replaces that hold if an outro is reversed with a new owner.
  // onDestroy must NOT release it again: a second decrement could release a
  // hold another open surface still needs.
  //
  // The dismissible layer is registered here too, for the same reason: this
  // action's mount/destroy already brackets exactly the open span (the overlay
  // only exists while `open` is true, per the `{#if open}` below). Escape used
  // to be answered directly in handleKeyDown above, with nothing coordinating
  // it against a Modal/Sheet/Menu opened on top — a keydown from a nested
  // overlay bubbling up through this one's own onkeydown would close both.
  // `element` reads `dialogElement` lazily, since it is not bound yet at this
  // point in a fresh open. Ctrl+K stays on `handleGlobalKeyDown`/`window`
  // below rather than moving here: it is an OPEN shortcut that must keep
  // working while the menu is closed, and this layer only exists while open.
  // KNOWN LIMITATION, not yet fixed: this action's mount function -- and so
  // this capture -- only runs once, when `.command-menu-overlay` is first
  // created. `open` is `$bindable`, so an external trigger button and the
  // built-in Ctrl+K shortcut commonly coexist; if the menu is reopened via a
  // DIFFERENT trigger while still mid-outro from a just-finished close
  // (out:tokenizedFly's ~200ms fallback keeps this instance alive, and Svelte
  // reverses rather than recreates the block on a same-window reopen), this
  // function does not run again -- `openerElement` stays whatever the FIRST
  // opener was, and focus incorrectly returns there instead of to the trigger
  // that actually opened the currently-visible session. A correct fix needs
  // to re-capture on every logical open, not just the first DOM mount (e.g. an
  // `$effect` watching `open`), while still finding the right shadow-DOM-aware
  // active element (getActiveElement needs an already-connected node, and this
  // component renders nothing while closed) and without racing the focus-the-
  // input logic below it. Deferred rather than shipped half-verified: a wrong
  // guess here risks a worse regression (stealing focus into the wrong
  // element on every open) than the narrow bug it would fix.
  let scrollLockNode: HTMLElement | null = null;
  let releaseScrollLock: (() => void) | null = null;
  let scrollLockSpanEnded = false;

  onMount(() =>
    toStore(() => open).subscribe((isOpen) => {
      if (!isOpen) {
        scrollLockSpanEnded = true;
      } else if (scrollLockSpanEnded && scrollLockNode !== null) {
        // A same-outro reopen keeps the node/action; it still starts a new
        // scroll-owner span. Changes within an open remain intentionally frozen.
        scrollLockSpanEnded = false;
        const releaseNext = untrack(() =>
          acquireScrollLock(resolveScrollContainer(scrollLockNode, scrollContainer))
        );
        releaseScrollLock?.();
        releaseScrollLock = releaseNext;
      }
    })
  );

  function scrollLockAction(node: HTMLElement) {
    const opener = getActiveElement(node);
    if (openerElement === null && opener instanceof HTMLElement) {
      openerElement = opener;
    }
    scrollLockNode = node;
    scrollLockSpanEnded = false;
    releaseScrollLock = acquireScrollLock(resolveScrollContainer(node, scrollContainer));
    const releaseDismissible = registerDismissible({
      element: () => dialogElement,
      onEscape: close
    });
    tick().then(() => {
      if (inputElement !== null) {
        inputElement.focus();
      }
    });
    return {
      destroy() {
        releaseDismissible();
        releaseScrollLock?.();
        releaseScrollLock = null;
        scrollLockNode = null;
        // Opt-in only (clearStateOnClose): a controlled parent can set
        // `open = false` without calling close(), and the overlay action still
        // unmounts on every close path either way -- this is the lifecycle
        // backstop that clears stale search state on reopen, for a consumer
        // who asked for it. Off by default so an existing consumer's typed
        // query/highlight keep surviving an externally-controlled close
        // exactly as before this prop existed.
        if (clearStateOnClose) {
          query = '';
          activeIndex = 0;
        }
        if (openerElement !== null) {
          openerElement.focus();
          openerElement = null;
        }
      }
    };
  }

  onMount(() => {
    window.addEventListener('keydown', handleGlobalKeyDown);
  });

  onDestroy(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    }
  });
</script>

{#if open}
  <!-- `open` flips false (and aria-expanded on the trigger follows suit) the
       instant close()/selectItem() run, but this whole subtree stays mounted
       for .command-menu-dialog's out:tokenizedFly outro below -- Svelte only
       destroys an ancestor once a descendant's own out-transition finishes.
       `inert` pulls the fading-but-still-mounted dialog out of the
       accessibility tree (and out of tab order) on that same instant, so a
       screen reader doesn't still see role="dialog" aria-modal="true" for a
       surface that's already reported itself closed. Set on BOTH this element
       and .command-menu-dialog below, not just the one carrying
       role="dialog": verified live that Svelte stops applying reactive
       attribute updates to an ancestor once a descendant's own outro begins,
       so the binding here alone would go stale the moment the transition
       starts -- only the element actually running the out: transition is
       guaranteed to keep updating through it. close()/selectItem() are
       already guarded against a stray interaction landing here regardless --
       this is the matching fix for what AT perceives, not a second copy of
       that guard. -->
  <div
    class="command-menu-overlay {classes ?? ''}"
    use:scrollLockAction
    onclick={handleOverlayClick}
    onkeydown={handleKeyDown}
    role="dialog"
    aria-modal="true"
    aria-label={ariaLabel}
    tabindex="-1"
    inert={!open}
    data-pw={typeof testId === 'string' ? testId : null}
    testID={typeof testId === 'string' ? testId : null}
  >
    <div
      class="command-menu-dialog"
      bind:this={dialogElement}
      inert={!open}
      in:tokenizedFly={panelTransitionParams}
      out:tokenizedFly={panelTransitionParams}
    >
      <div class="command-menu-input-wrapper">
        {#if typeof searchIcon === 'function'}
          {@render searchIcon()}
        {:else}
          <!-- eslint-disable svelte/no-at-html-tags -->
          <span class="command-menu-search-icon">{@html searchSvg}</span>
        {/if}
        <input
          bind:this={inputElement}
          value={query}
          oninput={(event) => {
            query = event.currentTarget.value;
            activeIndex = 0;
            onquerychange?.(query);
          }}
          type="text"
          class="command-menu-input"
          {placeholder}
          autocomplete="off"
          spellcheck="false"
          role="combobox"
          aria-expanded={flatItems.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeDescendantId}
          data-pw={typeof testId === 'string' ? `${testId}-input` : null}
          testID={typeof testId === 'string' ? `${testId}-input` : null}
        />
      </div>

      <div class="command-menu-separator"></div>

      <div class="command-menu-list" bind:this={listElement} id={listboxId} role="listbox">
        {#if flatItems.length === 0}
          <div class="command-menu-empty">
            {emptyText}
          </div>
        {:else}
          {#each groupedItems as [group, groupItems] (group)}
            {#if group !== ''}
              <div class="command-menu-group-heading">{group}</div>
            {/if}
            {#each groupItems as item (item.value)}
              {@const index = flatIndexLookup.get(item.value) ?? -1}
              <button
                type="button"
                id={`command-menu-option-${uid}-${index}`}
                class="command-menu-item"
                class:active={index === activeIndex}
                class:disabled={item.disabled}
                data-active={index === activeIndex}
                onclick={() => selectItem(item)}
                onmouseenter={() => {
                  if (!item.disabled) {
                    activeIndex = index;
                  }
                }}
                role="option"
                aria-selected={index === activeIndex}
                aria-disabled={item.disabled}
                tabindex="-1"
                data-pw={typeof testId === 'string' ? `${testId}-item-${item.value}` : null}
                testID={typeof testId === 'string' ? `${testId}-item-${item.value}` : null}
              >
                {#if typeof itemSnippet === 'function'}
                  {@render itemSnippet(item, index === activeIndex)}
                {:else}
                  {#if typeof itemIcon === 'function'}
                    <span class="command-menu-item-icon">
                      {@render itemIcon(item)}
                    </span>
                  {:else if typeof item.icon === 'string' && item.icon.length > 0}
                    <div class="command-menu-item-icon-img-wrapper">
                      <Img inlineSvg src={item.icon} alt="" />
                    </div>
                  {/if}
                  <span class="command-menu-item-label">{item.label}</span>
                  {#if typeof item.shortcut === 'string' && item.shortcut.length > 0}
                    <span class="command-menu-item-shortcut">
                      {#each item.shortcut.split('+') as key, i (i)}
                        <kbd class="command-menu-kbd">{key.trim()}</kbd>
                      {/each}
                    </span>
                  {/if}
                {/if}
              </button>
            {/each}
          {/each}
        {/if}
      </div>
    </div>
  </div>
{/if}

<style>
  .command-menu-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: var(--command-menu-overlay-background, rgba(0, 0, 0, 0.5));
    display: flex;
    align-items: var(--command-menu-overlay-align, flex-start);
    justify-content: center;
    padding-top: var(--command-menu-overlay-padding-top, 20vh);
    z-index: var(--command-menu-z-index, 50);
    -webkit-tap-highlight-color: transparent;
  }

  .command-menu-dialog {
    background-color: var(--command-menu-background, #ffffff);
    border-radius: var(--command-menu-border-radius, var(--radius, 4px));
    box-shadow: var(--command-menu-box-shadow, 0 16px 70px rgba(0, 0, 0, 0.2));
    width: var(--command-menu-width, 560px);
    max-width: var(--command-menu-max-width, 90vw);
    max-height: var(--command-menu-max-height, 60vh);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: var(--command-menu-border, 1px solid #e2e8f0);
  }

  .command-menu-input-wrapper {
    display: flex;
    align-items: center;
    padding: var(--command-menu-input-wrapper-padding, 12px 16px);
    gap: var(--command-menu-input-wrapper-gap, 10px);
  }

  .command-menu-search-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--command-menu-search-icon-size, 20px);
    height: var(--command-menu-search-icon-size, 20px);
    color: var(--command-menu-search-icon-color, #94a3b8);
    flex-shrink: 0;
  }

  .command-menu-search-icon :global(svg) {
    width: 100%;
    height: 100%;
  }

  .command-menu-input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font-size: var(--command-menu-input-font-size, 16px);
    font-family: var(--command-menu-input-font-family, inherit);
    font-weight: var(--command-menu-input-font-weight, 400);
    color: var(--command-menu-input-color, #1e293b);
    caret-color: var(--command-menu-input-caret-color, #3b82f6);
  }

  /* The input is the only real Tab stop the overlay currently renders (list
     items are a roving aria-activedescendant selection, not DOM focus -- see
     .active below), so it is also the only element here that WCAG 2.4.7
     applies to. A real text input, so :focus rather than :focus-visible: the
     ring must stay visible regardless of input modality, matching Input.svelte's
     own textarea/input convention. Positive offset (not Sheet/Modal's inset
     -2px) because the input sits inside .command-menu-input-wrapper's own
     padding, not flush against the dialog's edge. */
  .command-menu-input:focus {
    outline: var(--command-menu-input-focus-outline, 2px solid #2563eb);
    outline-offset: var(--command-menu-input-focus-outline-offset, 2px);
  }

  .command-menu-input::placeholder {
    color: var(--command-menu-input-placeholder-color, #94a3b8);
  }

  .command-menu-separator {
    height: var(--command-menu-separator-height, 1px);
    background-color: var(--command-menu-separator-color, #e2e8f0);
    flex-shrink: 0;
  }

  .command-menu-list {
    overflow-y: auto;
    padding: var(--command-menu-list-padding, 8px);
    scrollbar-width: var(--command-menu-scrollbar-width, thin);
  }

  .command-menu-empty {
    padding: var(--command-menu-empty-padding, 32px 16px);
    text-align: center;
    color: var(--command-menu-empty-color, #94a3b8);
    font-size: var(--command-menu-empty-font-size, 14px);
    font-style: var(--command-menu-empty-font-style, normal);
  }

  .command-menu-group-heading {
    padding: var(--command-menu-group-heading-padding, 8px 12px 4px);
    font-size: var(--command-menu-group-heading-font-size, 12px);
    font-weight: var(--command-menu-group-heading-font-weight, 600);
    color: var(--command-menu-group-heading-color, #475569);
    text-transform: var(--command-menu-group-heading-text-transform, uppercase);
    letter-spacing: var(--command-menu-group-heading-letter-spacing, 0.05em);
  }

  .command-menu-item {
    display: flex;
    align-items: center;
    padding: var(--command-menu-item-padding, 10px 12px);
    border-radius: var(--command-menu-item-border-radius, var(--radius, 4px));
    cursor: pointer;
    gap: var(--command-menu-item-gap, 10px);
    font-size: var(--command-menu-item-font-size, 14px);
    color: var(--command-menu-item-color, #334155);
    transition: background-color
      var(--command-menu-item-transition-duration, var(--motion-duration, 0.1s))
      var(--command-menu-item-transition-easing, var(--motion-easing, ease));
    background: none;
    border: none;
    width: 100%;
    text-align: left;
    font-family: inherit;
  }

  .command-menu-item.active {
    background-color: var(--command-menu-item-active-background, #f1f5f9);
    color: var(--command-menu-item-active-color, #0f172a);
  }

  .command-menu-item.disabled {
    opacity: var(--command-menu-item-disabled-opacity, 0.4);
    cursor: not-allowed;
  }

  .command-menu-item-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .command-menu-item-icon-img-wrapper {
    --image-width: var(--command-menu-item-icon-size, 20px);
    --image-height: var(--command-menu-item-icon-size, 20px);

    /* Mirrors --command-menu-search-icon-color, which this component already had. */
    color: var(--command-menu-item-icon-color, inherit);
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .command-menu-item-label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .command-menu-item-shortcut {
    display: flex;
    align-items: center;
    gap: var(--command-menu-shortcut-gap, 4px);
    flex-shrink: 0;
  }

  .command-menu-kbd {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--command-menu-kbd-min-width, 24px);
    height: var(--command-menu-kbd-height, 22px);
    padding: var(--command-menu-kbd-padding, 0 6px);
    border-radius: var(--command-menu-kbd-border-radius, var(--radius, 4px));
    background-color: var(--command-menu-kbd-background, #f1f5f9);
    border: var(--command-menu-kbd-border, 1px solid #e2e8f0);
    color: var(--command-menu-kbd-color, #475569);
    font-size: var(--command-menu-kbd-font-size, 11px);
    font-family: var(--command-menu-kbd-font-family, inherit);
    font-weight: var(--command-menu-kbd-font-weight, 500);
    box-shadow: var(--command-menu-kbd-box-shadow, 0 1px 0 #e2e8f0);
  }
</style>
