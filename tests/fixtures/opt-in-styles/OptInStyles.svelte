<script lang="ts">
  import Card from '#lib/Card/Card.svelte';
  import EmptyState from '#lib/EmptyState/EmptyState.svelte';
  import Input from '#lib/Input/Input.svelte';
  import Loader from '#lib/Loader/Loader.svelte';
  import Shimmer from '#lib/Shimmer/Shimmer.svelte';

  // A 24x24 picture with no intrinsic size beyond its viewBox, like a real vector logo.
  const picture =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' fill='%23888'/%3E%3C/svg%3E";
  let searchValue = $state('abc');
</script>

<div style="display: grid; gap: 24px; padding: 16px; width: 600px;">
  <section>
    <Card testId="card-flat" title="Flat" />
    <Card testId="card-raised" variant="raised" title="Raised" />
  </section>
  <section style="display: flex; gap: 16px; align-items: center;">
    <Loader testId="loader-border" variant="border" />
    <Loader testId="loader-border-sm" variant="border" size="sm" />
  </section>
  <section>
    <div style="width: 240px;"><Shimmer testId="shimmer-single" /></div>
    <div style="width: 240px; --shimmer-rows-gap: 10px;">
      <Shimmer testId="shimmer-rows" rows={3} label="Loading" />
    </div>
  </section>
  <section>
    <EmptyState testId="empty-default" title="No orders" description="Default" />
    <EmptyState
      testId="empty-nodata"
      variant="nodata"
      title="No orders"
      description="No data"
      illustration={picture}
      illustrationWidth={64}
      illustrationHeight={64}
    />
  </section>
  <section style="width: 320px;">
    <Input testId="input-plain" value="abc" />
    <Input testId="input-clearable" clearable bind:value={searchValue} />
  </section>
</div>
