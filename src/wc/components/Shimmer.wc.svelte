<svelte:options
  customElement={{
    tag: 'sui-shimmer',
    shadow: 'open',
    props: {
      classes: { type: 'String' },
      rows: { type: 'Number' },
      label: { type: 'String' },
      testId: { type: 'String', attribute: 'test-id' }
    }
  }}
/>

<script lang="ts">
  import Shimmer from '#lib/Shimmer/Shimmer.svelte';
  let props = $props();
</script>

<Shimmer {...props} />

<style>
  /* A custom element defaults to `display: inline`, which has no definite
     width for a percentage to resolve against -- so a component sizing itself
     with `width: 100%` resolved against the wrong ancestor, and layout depended
     on the consumer's surrounding markup rather than on the component. The value
     matches this component's own root element (block-level), and is a token so a
     consumer can change it without reaching inside the shadow root -- which they
     could not do, since a stylesheet cannot add a rule there. */
  :host {
    display: var(--sui-shimmer-display, block);
  }
</style>
