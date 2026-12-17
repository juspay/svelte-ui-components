<svelte:options
  customElement={{
    tag: 'sui-command-menu',
    shadow: 'open',
    props: {
      scrollContainer: { type: 'Object' },
      items: { type: 'Object' },
      open: { type: 'Boolean', reflect: true },
      query: { type: 'String' },
      shortcutEnabled: { type: 'Boolean', attribute: 'shortcut-enabled' },
      placeholder: { type: 'String', reflect: true },
      emptyText: { type: 'String', reflect: true, attribute: 'empty-text' },
      testId: { type: 'String', attribute: 'test-id' },
      searchIcon: { type: 'Object' },
      classes: { type: 'String' },
      onselect: { type: 'Object' },
      onclose: { type: 'Object' },
      onquerychange: { type: 'Object' },
      itemIcon: { type: 'Object' },
      itemSnippet: { type: 'Object' },
      enableHotkey: { type: 'Boolean', attribute: 'enable-hotkey' },
      filterFn: { type: 'Object' },
      // Named menuAriaLabel, not ariaLabel: ariaLabel is a real ARIAMixin
      // accessor every Element already has (see Button's buttonAriaLabel and
      // Modal's modalAriaLabel for the same reason), so declaring it here
      // under its own name would collide with the native one instead of
      // reaching this component's prop.
      menuAriaLabel: { type: 'String', attribute: 'menu-aria-label' },
      clearStateOnClose: { type: 'Boolean', attribute: 'clear-state-on-close' },
      onSelect: { type: 'Object' },
      onClose: { type: 'Object' }
    }
  }}
/>

<script lang="ts">
  import CommandMenu from '#lib/CommandMenu/CommandMenu.svelte';
  import searchSvg from '#lib/assets/search.svg?raw';
  import { dispatchEvents } from '../dispatch';
  import type { CommandMenuProperties } from '#lib/CommandMenu/properties.js';

  let {
    menuAriaLabel,
    ...props
  }: Omit<CommandMenuProperties, 'ariaLabel'> & {
    menuAriaLabel?: CommandMenuProperties['ariaLabel'];
  } = $props();

  // Named hostEl, not host: svelte2tsx confuses a local variable named after a rune's
  // name minus its `$` with the rune itself (sveltejs/svelte#13715), reporting `$host`
  // as used before its declaration.
  const hostEl = $host();

  // onselect and onclose both collide
  // with HTMLElement's own accessors with no exception recorded for
  // 'sui-command-menu:onselect' / 'sui-command-menu:onclose' in ../dispatch.ts's
  // DISPATCH_COLLISION_EXCEPTIONS -- so dispatchEvents intentionally returns nothing for
  // either. They stay callback-only. Called anyway, on every wrapper, rather than
  // special-cased away: proves the collision guard produces this no-op instead of
  // assuming it. onquerychange does not collide and dispatches 'querychange'
  // with the raw query string, as well as calling a property-assigned callback.
  // `dispatchEvents` never reads a callback here -- each wrapper it returns reads
  // `props[name]` at CALL time (src/wc/dispatch.ts), through this same reactive
  // proxy, so a consumer assigning `el.onfoo = fn` after mount is seen. Reading
  // the value eagerly is exactly what the helper is written not to do.
  // svelte-ignore state_referenced_locally
  const dispatchers = $derived(dispatchEvents(hostEl, props));
</script>

<CommandMenu {...props} {...dispatchers} ariaLabel={menuAriaLabel}>
  {#snippet searchIcon()}
    <!-- Mirrors CommandMenu.svelte's searchIcon fallback:
         <span class="command-menu-search-icon">{@html searchSvg}</span> -->
    <slot name="search-icon">
      <span class="command-menu-search-icon">
        <!-- eslint-disable-next-line svelte/no-at-html-tags -->
        {@html searchSvg}
      </span>
    </slot>
  {/snippet}
</CommandMenu>

<style>
  /* A custom element defaults to `display: inline`, which has no definite
     width for a percentage to resolve against -- so a component sizing itself
     with `width: 100%` resolved against the wrong ancestor, and layout depended
     on the consumer's surrounding markup rather than on the component. The value
     matches this component's own root element (block-level), and is a token so a
     consumer can change it without reaching inside the shadow root -- which they
     could not do, since a stylesheet cannot add a rule there. */
  :host {
    display: var(--sui-command-menu-display, block);
  }
</style>
