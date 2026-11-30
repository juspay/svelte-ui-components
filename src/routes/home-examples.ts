export const previewCode = `<script>
  import { Button, Select, Toggle, Toast } from '@juspay/svelte-ui-components';

  const items = [
    { id: 'preview', label: 'Preview' },
    { id: 'staging', label: 'Staging' },
    { id: 'production', label: 'Production' }
  ];

  let environment = $state(['staging']);
  let notify = $state(true);
  let saved = $state('');
  let saveCount = $state(0);

  function save(event) {
    event.preventDefault();
    const label = items.find((item) => item.id === environment.at(0))?.label;
    saved = label ? \`Saved settings for \${label}\` : '';
    saveCount += 1;
  }
</script>

<form onsubmit={save}>
  <Select ariaLabel="Deploy to" {items} bind:value={environment} required />
  <Toggle text="Notify the team" bind:checked={notify} />
  <Button type="submit" text="Save settings" />
</form>

{#if saved}
  {#key saveCount}
    <Toast type="success" message={saved} />
  {/key}
{/if}`;

export const svelteExample = `<script>
  import { Button } from '@juspay/svelte-ui-components';
</script>

<Button text="Save settings" />`;

export const wcExample = `<script type="module">
  import '@juspay/svelte-ui-components/wc/button';
</script>

<sui-button text="Save settings"></sui-button>`;
