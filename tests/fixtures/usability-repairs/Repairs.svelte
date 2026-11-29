<script lang="ts">
  import {
    Button,
    Combobox,
    Dialog,
    Menu,
    Phone,
    RatingGroup,
    Select,
    Tooltip,
    tooltip,
    WindowedList
  } from '#lib';

  const options = [
    { id: 'us', label: 'US' },
    { id: 'de', label: 'Germany' },
    { id: 'jp', label: 'Japan', disabled: true },
    { id: 'jm', label: 'Jamaica' },
    { id: 'jo', label: 'Jordan' },
    { id: 'fr', label: 'France' }
  ];
  const messages = Array.from({ length: 5 }, (_, index) => ({
    id: String(index + 1),
    text: `Message ${index + 1}`
  }));
  const entries = (form: HTMLFormElement) => JSON.stringify([...new FormData(form)]);

  let selectedId = $state('');
  let legacyEntries = $state('');
  let shipmentEntries = $state('');
  let selectedForm: HTMLFormElement;
  let selectedValue = $state('');
  let selectionRequired = $state(true);
  let selectionDisabled = $state(false);
  let comboboxResetEntries = $state('');

  function resetCombobox(cancel = false): void {
    if (cancel) {
      selectedForm.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    }
    selectedForm.reset();
    comboboxResetEntries = entries(selectedForm);
  }

  function shadowReveal(host: HTMLElement, showEarlier: () => void): void {
    const root = host.attachShadow({ mode: 'open' });
    const button = host.ownerDocument.createElement('button');
    button.textContent = 'Reveal from shadow';
    button.onclick = showEarlier;
    root.append(button);
  }
  let locked = $state(true);
  let country = $state(['de']);
  let stars = $state(2);
  let optionalRating = $state(0);
  let defaultRating = $state(2);
  let immediateRatingEntries = $state('');
  let form: HTMLFormElement;

  function resetRating(cancel = false): void {
    if (cancel) {
      form.addEventListener('reset', (event) => event.preventDefault(), { once: true });
    }
    form.reset();
    immediateRatingEntries = entries(form);
  }

  let dialogOpen = $state(false);
  let action = $state('');
  let requiredValue = $state<string[]>([]);
  let currentValue = $state(['us']);
  let saved = $state(0);
</script>

<main>
  <section aria-label="Combobox commitments">
    <form
      aria-label="Legacy shipment"
      onsubmit={(event) => {
        event.preventDefault();
        legacyEntries = entries(event.currentTarget);
      }}
    >
      <Combobox
        ariaLabel="Legacy destination"
        name="country"
        items={options}
        bind:value={selectedId}
      />
      <button type="submit">Submit legacy</button>
    </form>
    <p data-pw="committed-id">{selectedId}</p>
    <p data-pw="legacy-entries">{legacyEntries}</p>
    <form
      aria-label="Selection shipment"
      bind:this={selectedForm}
      onsubmit={(event) => {
        event.preventDefault();
        shipmentEntries = entries(event.currentTarget);
      }}
    >
      <Combobox
        ariaLabel="Selected destination"
        name="country"
        items={options}
        bind:value={selectedValue}
        requireSelection={selectionRequired}
        disabled={selectionDisabled}
      />
      <button type="submit">Submit selected</button>
    </form>
    <button type="button" onclick={() => resetCombobox()}>Reset selected</button>
    <button type="button" onclick={() => resetCombobox(true)}>Cancel selected reset</button>
    <button type="button" onclick={() => (selectionDisabled = !selectionDisabled)}>
      Toggle destination disabled
    </button>
    <button type="button" onclick={() => (selectionRequired = !selectionRequired)}>
      Toggle selection requirement
    </button>
    <p data-pw="selection-committed">{selectedValue}</p>
    <p data-pw="selection-reset">{comboboxResetEntries}</p>
    <p data-pw="shipment-entries">{shipmentEntries}</p>
  </section>

  <section aria-label="Locked controls">
    <button type="button" onclick={() => (locked = !locked)}
      >{locked ? 'Unlock preferences' : 'Lock preferences'}</button
    >
    <form>
      <fieldset disabled={locked}>
        <legend><button type="button">Legend action</button></legend>
        <Select
          ariaLabel="Locked country"
          items={options}
          bind:value={country}
          searchable
          searchPosition="menu"
        />
        <RatingGroup ariaLabel="Locked rating" bind:value={stars} />
      </fieldset>
    </form>
  </section>

  <section aria-label="Immediate rating reset">
    <form bind:this={form}>
      <input type="hidden" name="rating" value="sibling" />
      <RatingGroup ariaLabel="Optional rating" name="rating" bind:value={optionalRating} />
      <RatingGroup ariaLabel="Default rating" name="rating" bind:value={defaultRating} />
      <input type="hidden" name="rating" value="tail" />
      <button type="button" onclick={() => resetRating()}>Reset and read entries</button>
      <button type="button" onclick={() => resetRating(true)}>Cancel rating reset</button>
    </form>
    <p data-pw="immediate-rating">{immediateRatingEntries}</p>
  </section>

  <section aria-label="Dialog ownership">
    <button type="button" onclick={() => (dialogOpen = true)}>Open shipment dialog</button>
    <Dialog bind:open={dialogOpen} nativeAttrs={{ 'aria-label': 'Shipment actions' }}>
      <Menu
        items={[{ value: 'dispatch', label: 'Dispatch parcel' }]}
        usePortal
        interactiveTrigger
        onselect={(item) => (action = item.label)}
      >
        {#snippet trigger(props)}<Button {...props} text="Manage shipment" />{/snippet}
      </Menu>
      <Tooltip text="Moves the delivery date" usePortal>
        <button type="button">Reschedule</button>
      </Tooltip>
      <button type="button" use:tooltip={{ text: 'Opens the shipment invoice' }}>Invoice</button>
      <p data-pw="shipment-action">{action}</p>
      <button type="button" onclick={() => (dialogOpen = false)}>Close shipment dialog</button>
    </Dialog>
  </section>

  <section aria-label="Message history">
    <div style="height:13rem; overflow:auto">
      <WindowedList items={messages} getKey={(message) => message.id} initialCount={3} step={1}>
        {#snippet row({ item })}
          <p><a href={`#message-${item.id}`} tabindex="0">{item.text}</a></p>
        {/snippet}
      </WindowedList>
    </div>
    <button type="button">After message history</button>
  </section>

  <section aria-label="Shadow message history">
    <WindowedList items={messages.slice(0, 2)} getKey={(message) => message.id} initialCount={1}>
      {#snippet earlier({ showEarlier })}
        <span use:shadowReveal={showEarlier}></span>
      {/snippet}
      {#snippet row({ item })}
        {#if item.id === '1'}
          <button type="button" disabled>Unavailable message</button>
        {:else}
          <button type="button">Available message</button>
        {/if}
      {/snippet}
    </WindowedList>
  </section>

  <section aria-label="Required selection and keyboard search">
    <form
      onsubmit={(event) => {
        event.preventDefault();
        saved += 1;
      }}
    >
      <Select
        ariaLabel="Required permission"
        name="permission"
        items={options}
        bind:value={requiredValue}
        required
      />
      <button type="submit">Save permissions</button>
    </form>
    <p data-pw="successful-saves">{saved}</p>
    <Select ariaLabel="Keyboard country" items={options} bind:value={currentValue} />
    <p data-pw="keyboard-value">{currentValue.join(',')}</p>
  </section>

  <section aria-label="Stock phone">
    <Phone><p>A phone in the page column</p></Phone>
  </section>
</main>

<style>
  main {
    display: grid;
    gap: 1rem;
    max-width: 38rem;
    margin: 0 auto;
  }
  section {
    min-width: 0;
  }
</style>
