<svelte:options
  customElement={{
    tag: 'sui-skeleton',
    shadow: 'open',
    props: {
      loading: { type: 'Boolean' },
      label: { type: 'String' },
      minDuration: { type: 'Number', attribute: 'min-duration' },
      classes: { type: 'String' },
      testId: { type: 'String', attribute: 'test-id' }
    }
  }}
/>

<script lang="ts">
  import Skeleton from '#lib/Skeleton/Skeleton.svelte';
  let { loading = false, ...props } = $props();
</script>

<Skeleton {loading} {...props}>
  {#snippet children()}
    <slot></slot>
  {/snippet}
</Skeleton>

<style>
  :host {
    display: var(--sui-skeleton-display, block);
  }
</style>
