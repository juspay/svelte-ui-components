<svelte:options
  customElement={{
    tag: 'sui-accordion',
    shadow: 'open',
    props: {
      attachment: { type: 'Object' },
      summaryAttrs: { type: 'Object' },
      native: { type: 'Boolean' },
      nativeAttrs: { type: 'Object' },
      element: { type: 'Object' },
      expand: { type: 'Boolean', reflect: true },
      classes: { type: 'String' },
      triggerClasses: { type: 'String', attribute: 'trigger-classes' },
      testId: { type: 'String', attribute: 'test-id' },
      panelId: { type: 'String', attribute: 'panel-id' },
      trigger: { type: 'Object' },
      ontoggle: { type: 'Object' },
      disabled: { type: 'Boolean', reflect: true, attribute: 'disabled' },
      lazy: { type: 'Boolean', attribute: 'lazy' },
      onToggle: { type: 'Object' }
    }
  }}
/>

<script lang="ts">
  import Accordion from '#lib/Accordion/Accordion.svelte';
  import { dispatchEvents } from '../dispatch';
  let { element = $bindable<HTMLDetailsElement | null>(null), ...props } = $props();

  // Named hostEl, not host: svelte2tsx confuses a local variable named after a rune's
  // name minus its `$` with the rune itself (sveltejs/svelte#13715), reporting `$host`
  // as used before its declaration.
  const hostEl = $host();

  // ontoggle is this element's ONLY callback prop, and it collides with
  // HTMLElement's own ontoggle accessor (used natively by <details>/popover elements)
  // with no exception recorded for 'sui-accordion:ontoggle' in ../dispatch.ts's
  // DISPATCH_COLLISION_EXCEPTIONS -- so dispatchEvents intentionally returns nothing
  // for it. It stays callback-only: `accordion.ontoggle = fn` still runs `fn(expanded)`
  // exactly as before, but no synthetic 'toggle' is ever dispatched. Called anyway,
  // rather than special-cased away: proves the collision guard produces this no-op
  // instead of assuming it.
  // `dispatchEvents` never reads a callback here -- each wrapper it returns reads
  // `props[name]` at CALL time (src/wc/dispatch.ts), through this same reactive
  // proxy, so a consumer assigning `el.onfoo = fn` after mount is seen. Reading
  // the value eagerly is exactly what the helper is written not to do.
  // svelte-ignore state_referenced_locally
  const dispatchers = $derived(dispatchEvents(hostEl, props));
</script>

<Accordion bind:element {...props} {...dispatchers}>
  {#snippet children()}
    <slot></slot>
  {/snippet}
</Accordion>

<style>
  /* A custom element defaults to `display: inline`, which has no definite
     width for a percentage to resolve against -- so a component sizing itself
     with `width: 100%` resolved against the wrong ancestor, and layout depended
     on the consumer's surrounding markup rather than on the component. The value
     matches this component's own root element (block-level), and is a token so a
     consumer can change it without reaching inside the shadow root -- which they
     could not do, since a stylesheet cannot add a rule there. */
  :host {
    display: var(--sui-accordion-display, block);
  }
</style>
