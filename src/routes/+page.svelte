<script lang="ts">
  import { tick } from 'svelte';
  import { snapshot } from '$app/navigation';
  import Button from '#lib/Button/Button.svelte';
  import Card from '#lib/Card/Card.svelte';
  import Input from '#lib/Input/Input.svelte';
  import Pill from '#lib/Pill/Pill.svelte';
  import Select from '#lib/Select/Select.svelte';
  import CopyableSnippet from './CopyableSnippet.svelte';
  import Tabs from '#lib/Tabs/Tabs.svelte';
  import Toast from '#lib/Toast/Toast.svelte';
  import Toggle from '#lib/Toggle/Toggle.svelte';
  import { componentHref } from './components/_href';
  import { componentNav } from './components/_nav';
  import { SITE_TITLE } from './components/_titles';
  import { previewCode, svelteExample, wcExample } from './home-examples';
  import './home.css';

  const environments = [
    { id: 'preview', label: 'Preview' },
    { id: 'staging', label: 'Staging' },
    { id: 'production', label: 'Production' }
  ];

  type ReleaseSettings = { environment: string; notify: boolean };

  let environment = $state(['staging']);
  let notify = $state(true);
  let saved = $state<ReleaseSettings | null>(null);
  let toast = $state(0);
  const showcaseTabs = [
    { key: 'live', label: 'Live example', id: 'home-live-tab', panelId: 'home-live-panel' },
    { key: 'source', label: 'Svelte source', id: 'home-source-tab', panelId: 'home-source-panel' }
  ];
  const quickstartTabs = [
    { key: 'svelte', label: 'Svelte', id: 'home-svelte-tab', panelId: 'home-svelte-panel' },
    { key: 'web', label: 'Web Components', id: 'home-web-tab', panelId: 'home-web-panel' }
  ];
  let showcaseTab = $state('live');
  let quickstartTab = $state('svelte');
  let query = $state('');
  const initialCount = 9;
  let visibleCount = $state(initialCount);
  let catalogueList = $state<HTMLUListElement | null>(null);

  snapshot({
    capture: () => ({ query, visibleCount }),
    restore: (catalogueState) => {
      query = catalogueState.query;
      visibleCount = catalogueState.visibleCount;
    }
  });

  const currentEnvironment = $derived(environment.at(0) ?? '');
  const dirty = $derived(
    saved === null || saved.environment !== currentEnvironment || saved.notify !== notify
  );
  const environmentLabel = $derived(
    environments.find((item) => item.id === currentEnvironment)?.label ?? ''
  );

  function saveSettings(event: SubmitEvent): void {
    event.preventDefault();
    if (currentEnvironment === '') {
      return;
    }
    saved = { environment: currentEnvironment, notify };
    toast += 1;
  }

  const catalogue = componentNav.flatMap((group) =>
    group.items.map((item) => ({ ...item, category: group.category }))
  );
  const featured = [
    'select',
    'dialog',
    'table',
    'button',
    'date-range-picker',
    'tabs',
    'chat-composer',
    'toast',
    'card'
  ];
  const orderedCatalogue = [
    ...featured.flatMap((slug) => catalogue.filter((item) => item.slug === slug)),
    ...catalogue.filter((item) => !featured.includes(item.slug))
  ];
  const results = $derived(
    orderedCatalogue.filter((item) =>
      `${item.name} ${item.slug} ${item.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
  );

  async function showMoreComponents(): Promise<void> {
    const firstNewEntry = visibleCount;
    visibleCount += initialCount;
    await tick();
    catalogueList
      ?.querySelectorAll<HTMLAnchorElement>('a.component-entry')
      .item(firstNewEntry)
      ?.focus();
  }
</script>

<svelte:head>
  <meta
    name="description"
    content={`Themeable components for Svelte and Web Components. Try ${SITE_TITLE} in an interactive example and browse the component documentation.`}
  />
</svelte:head>

<div class="docs-home">
  <section class="home-hero" aria-labelledby="home-title">
    <div class="home-wrap hero-grid">
      <div class="hero-copy">
        <h1 id="home-title">Build with<br /><span>{SITE_TITLE}.</span></h1>
        <p>
          Themeable components for Svelte and Web Components. See how they work together, then take
          the code.
        </p>
        <div class="hero-actions">
          <Button href="#components" variant="primary" text="Browse components" size="lg" />
          <Button href="#getting-started" variant="secondary" text="Get started" size="lg" />
        </div>
        <div class="hero-install">
          <CopyableSnippet text="npm install @juspay/svelte-ui-components" />
        </div>
      </div>

      <div class="hero-stage">
        <Card classes="release-workbench">
          <div class="workbench-header">
            <Tabs
              items={showcaseTabs}
              ariaLabel="Release settings example"
              activeKey={showcaseTab}
              onkeychange={(key) => (showcaseTab = key)}
            />
          </div>
          <div
            id="home-live-panel"
            role="tabpanel"
            aria-labelledby="home-live-tab"
            class="workbench-panel"
            hidden={showcaseTab !== 'live'}
          >
            {#if showcaseTab === 'live'}
              <form onsubmit={saveSettings} class="release-form">
                <div class="release-heading">
                  <h2>Release settings</h2>
                  <Pill text={dirty ? 'Draft' : 'Saved'} />
                </div>
                <div class="release-field">
                  <span class="field-label">Deploy to</span>
                  <Select
                    ariaLabel="Deploy to"
                    items={environments}
                    bind:value={environment}
                    name="environment"
                    showSelectedTick
                    required
                    usePortal
                  />
                </div>
                <div class="release-notification">
                  <div>
                    <label for="release-notify">Notify the team</label>
                    <span>Include a team update with the release.</span>
                  </div>
                  <Toggle id="release-notify" inputRole="switch" bind:checked={notify} />
                </div>
                <div class="release-footer">
                  <p>
                    {saved && !dirty
                      ? `Saved to ${environmentLabel}`
                      : 'Changes apply to this example.'}
                  </p>
                  <Button type="submit" text="Save settings" />
                </div>
              </form>
            {/if}
          </div>
          <div
            id="home-source-panel"
            role="tabpanel"
            aria-labelledby="home-source-tab"
            tabindex="0"
            class="workbench-panel source-panel"
            hidden={showcaseTab !== 'source'}
          >
            {#if showcaseTab === 'source'}
              <CopyableSnippet text={previewCode} multiline prompt="" />
            {/if}
          </div>
        </Card>
      </div>
    </div>
  </section>

  <section id="components" class="home-catalogue" aria-labelledby="catalogue-title">
    <div class="home-wrap catalogue-inner">
      <div class="catalogue-intro">
        <div>
          <h2 id="catalogue-title">Find a component.</h2>
          <p>
            Explore examples, props, and styling tokens for all {catalogue.length} components in the catalogue.
          </p>
        </div>
        <div class="catalogue-search">
          <Input
            bind:value={query}
            ariaLabel="Search the component catalogue"
            placeholder="Search components"
            native
            oninput={() => (visibleCount = initialCount)}
          />
        </div>
      </div>
      {#if results.length > 0}
        <ul class="component-results" bind:this={catalogueList}>
          {#each results.slice(0, visibleCount) as item (item.slug)}
            <li>
              <Card href={componentHref(item.slug)} classes="component-entry">
                <div class="component-entry-content">
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.category}</span>
                  </div>
                  <span class="entry-chevron" aria-hidden="true"></span>
                </div>
              </Card>
            </li>
          {/each}
        </ul>
      {:else}
        <p role="status" class="catalogue-empty">
          No components match “{query.trim()}”. Try a component name or category.
        </p>
      {/if}
      {#if visibleCount < results.length}
        <div class="catalogue-more">
          <Button variant="secondary" text="Show more components" onclick={showMoreComponents} />
        </div>
      {/if}
    </div>
  </section>

  <section id="getting-started" class="home-start" aria-labelledby="start-title">
    <div class="home-wrap start-grid">
      <div>
        <h2 id="start-title">Start with a button.</h2>
        <p>
          Install the package above, then import a Svelte component or register its custom element.
        </p>
        <Button href={componentHref('button')} variant="secondary" text="Read the Button docs" />
      </div>
      <Card classes="quickstart-workbench">
        <div class="workbench-header">
          <Tabs
            items={quickstartTabs}
            ariaLabel="Getting started examples"
            activeKey={quickstartTab}
            onkeychange={(key) => (quickstartTab = key)}
          />
        </div>
        {#each quickstartTabs as tab (tab.key)}
          <div
            id={tab.panelId}
            class="quickstart-panel"
            role="tabpanel"
            aria-labelledby={tab.id}
            hidden={quickstartTab !== tab.key}
          >
            {#if quickstartTab === tab.key}
              <CopyableSnippet
                text={tab.key === 'svelte' ? svelteExample : wcExample}
                multiline
                prompt=""
              />
            {/if}
          </div>
        {/each}
      </Card>
    </div>
  </section>

  <footer class="home-footer">
    <div class="home-wrap home-footer-inner">
      <span>{SITE_TITLE}</span>
      <Button
        href="https://github.com/juspay/svelte-ui-components"
        text="GitHub"
        variant="ghost"
        size="sm"
      />
    </div>
  </footer>

  {#if toast > 0}
    {#key toast}
      <Toast
        type="success"
        classes="home-save-toast"
        direction="bottom-to-top"
        inAnimationOffset={12}
        message={`Settings saved to ${saved ? environments.find((item) => item.id === saved?.environment)?.label : ''}`}
        ontoasthide={() => (toast = 0)}
      />
    {/key}
  {/if}
</div>
