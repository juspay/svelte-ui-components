<script lang="ts">
  import Button from '#lib/Button/Button.svelte';
  import Skeleton from '#lib/Skeleton/Skeleton.svelte';
  import Table from '#lib/Table/Table.svelte';
  import Toggle from '#lib/Toggle/Toggle.svelte';

  const examples = $state(
    [
      ['card', 'Profile card'],
      ['stats', 'Stat tiles'],
      ['table', 'Campaign table'],
      ['form', 'Form submission'],
      ['scroll', 'Sticky header and scrolling'],
      ['scale', 'Scaled card (80%)'],
      ['nested', 'Nested loaders'],
      ['list', '620 readings · 600 block limit'],
      ['font', 'Web font · Nunito Sans'],
      ['dark', 'Dark theme']
    ].map(([id, title]) => ({ id, title, loading: true, clicks: 0 }))
  );

  const campaigns = [
    ['Spring launch', '241'],
    ['Referrals', '107'],
    ['Newsletter', '53']
  ];
  const placeholders = campaigns.map(() => ['••••••••', '••']);
  let result = $state('');

  function submit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    result = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
  }
</script>

<div class="page-header">
  <span class="category-badge">Feedback & Status</span>
  <h1>Skeleton</h1>
  <p>Switch loading off to reveal the same layout with real values.</p>
</div>

{#each examples as example (example.id)}
  {@const pending = example.loading}
  {@const name = pending ? '••••••••' : 'Maya Chen'}
  <section data-pw={'case-' + example.id}>
    <div class="heading">
      <h2>{example.title}</h2>
      <Toggle text="Loading" inputRole="switch" bind:checked={example.loading} />
    </div>

    {#snippet preview()}
      <div class:scaled={example.id === 'scale'} data-theme={example.id === 'dark' ? 'dark' : null}>
        <Skeleton loading={pending} label={'Loading ' + example.title} testId={example.id}>
          <div class="surface">
            {#if example.id === 'stats'}
              <div class="tiles">
                {#each ['Orders', 'Customers', 'Returns'] as metric, index (metric)}
                  <div class="tile">
                    <span>{pending ? '••••••' : metric}</span>
                    <strong>{pending ? '•••' : [482, 329, 12].at(index)}</strong>
                  </div>
                {/each}
              </div>
            {:else if example.id === 'table'}
              <div data-shimmer-ignore-header>
                <Table
                  sortable={false}
                  tableHeaders={['Campaign', 'Orders']}
                  tableData={pending ? placeholders : campaigns}
                />
              </div>
            {:else if example.id === 'form'}
              <label>Name <input name="name" value={name} /></label>
              <label>City <input name="city" value={pending ? '••••••' : 'Pune'} /></label>
            {:else if example.id === 'scroll'}
              <div class="scrollport" data-shimmer-ignore-header>
                <table>
                  <thead
                    ><tr><th>Campaign</th><th>Region</th><th>Orders</th><th>Revenue</th></tr></thead
                  >
                  <tbody>
                    {#each { length: 18 } as _, index (index)}
                      <tr>
                        <td>{pending ? '••••••••' : 'Campaign ' + (index + 1)}</td>
                        <td>{pending ? '••••' : 'West'}</td>
                        <td>{pending ? '••' : index + 12}</td>
                        <td>{pending ? '••••••' : '$' + (320 + index)}</td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </div>
            {:else if example.id === 'nested'}
              <strong>{name}</strong>
              <Skeleton loading={pending} label="Loading city" testId="inner">
                <span>{pending ? '••••••' : 'Pune'}</span>
              </Skeleton>
            {:else if example.id === 'list'}
              <ul>
                {#each { length: 620 } as _, index (index)}
                  <li>{pending ? '••' : index % 100}</li>
                {/each}
              </ul>
            {:else if example.id === 'font'}
              <p class="web-font">
                <span
                  >{pending ? 'Monthly performance summary' : 'Revenue increased 12% in May.'}</span
                >
              </p>
            {:else}
              <div class="profile">
                <svg width="48" height="48" viewBox="0 0 48 48" role="img" aria-label="Avatar">
                  <circle cx="24" cy="24" r="24" fill="currentColor" />
                  <circle cx="24" cy="17" r="8" fill="white" />
                  <path d="M9 40a15 14 0 0 1 30 0" fill="white" />
                </svg>
                <div>
                  <strong>{name}</strong>
                  <p>{pending ? '••••••••••••••••' : 'Growth analyst · Pune'}</p>
                </div>
              </div>
            {/if}
            <Button type="button" text="View details" onclick={() => example.clicks++} />
          </div>
        </Skeleton>
      </div>
    {/snippet}

    {#if example.id === 'form'}
      <form onsubmit={submit}>
        <input type="hidden" name="source" value="demo" />
        {@render preview()}
        <Button type="submit" text="Show FormData" />
        <pre>{result}</pre>
      </form>
    {:else}
      {@render preview()}
    {/if}
    <p data-pw="clicks">Detail clicks: {example.clicks}</p>
  </section>
{/each}

<style>
  section {
    max-width: 42rem;
    margin-bottom: 2rem;
  }
  .heading,
  .profile,
  .tiles {
    display: flex;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .heading {
    justify-content: space-between;
  }
  .surface,
  .tile {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
    gap: 1rem;
    border: 1px solid var(--doc-border, #e5e7eb);
    border-radius: 12px;
    padding: 1rem;
    background: var(--doc-bg, #fff);
    color: var(--doc-text-primary, #374151);
  }
  .surface > div,
  .tiles {
    width: 100%;
  }
  .tile {
    flex: 1;
  }
  .profile svg {
    border-radius: 50%;
    color: var(--doc-accent, #4f46e5);
  }
  .profile p {
    margin: 0;
  }
  .scaled {
    transform: scale(0.8);
    transform-origin: top left;
  }
  .web-font {
    font:
      700 1.25rem 'Nunito Sans',
      sans-serif;
  }
  .scrollport {
    overflow: auto;
    max-height: 11rem;
  }
  table {
    min-width: 65rem;
    border-spacing: 0;
  }
  th,
  td {
    padding: 0.75rem;
    text-align: left;
  }
  th {
    position: sticky;
    top: 0;
    background: var(--doc-table-header-bg, #f9fafb);
  }
  ul {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(auto-fit, minmax(24px, 1fr));
    list-style: none;
    padding: 0;
    gap: 4px;
    font-size: 12px;
  }
</style>
