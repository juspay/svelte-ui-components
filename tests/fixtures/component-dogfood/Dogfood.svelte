<script lang="ts">
  import Select from '../../../src/lib/Select/Select.svelte';
  import Toggle from '../../../src/lib/Toggle/Toggle.svelte';
  import RatingGroup from '../../../src/lib/RatingGroup/RatingGroup.svelte';
  import ChipInput from '../../../src/lib/ChipInput/ChipInput.svelte';
  import KeyValue from '../../../src/lib/KeyValue/KeyValue.svelte';
  import AttachmentChipRow from '../../../src/lib/AttachmentChipRow/AttachmentChipRow.svelte';

  const long = 'InternationalFinanceOperationsReconciliationReference0123456789';
  const options = [
    { id: 'us', label: 'US' },
    { id: 'uk', label: 'UK' },
    { id: 'read', label: 'International Finance and Operations — Read only' },
    { id: 'write', label: 'International Finance and Operations — Full access' },
    { id: 'token', label: long }
  ];

  let country = $state(['us']);
  let destinations = $state(['uk', 'us']);
  let requiredCountry = $state<string[]>([]);
  let rating = $state(2);
  let notify = $state(false);
  let form: HTMLFormElement;
  let submitted = $state('');
  let resetSnapshot = $state('');
  let invalidSubmitted = $state(0);
  let cancelReset = $state(false);
  let chips = $state(['Benefits']);
  let attachmentAction = $state('');
  let portalValue = $state(['us']);
  let inlineValue = $state(['us']);
  let edgeValue = $state(['us']);
  let fixedValue = $state(['us']);

  function serialize(owner: HTMLFormElement): string {
    return JSON.stringify([...new FormData(owner)]);
  }
</script>

<main data-fixture-ready="true">
  <h1>Component behavior in constrained layouts and native forms</h1>

  <section>
    <h2>Select layouts</h2>
    <div style="display: inline-flex;">
      <Select ariaLabel="Inline permissions" items={options} bind:value={inlineValue} />
    </div>
    <div class="edge">
      <Select ariaLabel="Portal permissions" items={options} usePortal bind:value={portalValue} />
    </div>
    <div class="edge">
      <Select ariaLabel="Inline edge permissions" items={options} bind:value={edgeValue} />
    </div>
    <div style="width: 160px; --select-dropdown-width: 190px;">
      <Select
        ariaLabel="Themed permissions"
        items={options}
        bind:value={fixedValue}
        searchable
        searchPosition="menu"
      />
    </div>
  </section>

  <label><input type="checkbox" bind:checked={cancelReset} /> Cancel reset</label>

  <form
    aria-label="Preferences"
    bind:this={form}
    onsubmit={(event) => {
      event.preventDefault();
      submitted = serialize(event.currentTarget);
    }}
    onreset={(event) => {
      if (cancelReset) {
        event.preventDefault();
      }
    }}
  >
    <h2>Preferences</h2>
    <div class="slot">
      <Select ariaLabel="Country" items={options} bind:value={country} name="country" />
      <Select
        ariaLabel="Destinations"
        items={options}
        bind:value={destinations}
        name="destinations"
        multiple
      />
      <RatingGroup ariaLabel="Rating" bind:value={rating} name="rating" />
      <Toggle ariaLabel="Notifications" text="Notifications" bind:checked={notify} name="notify" />
    </div>
    <div>
      <button type="reset">Reset preferences</button>
      <button type="submit">Submit preferences</button>
      <button
        type="button"
        onclick={() => {
          form.reset();
          resetSnapshot = serialize(form);
        }}>Reset and read immediately</button
      >
    </div>
    <button
      type="button"
      onclick={() => {
        form.reset();
        cancelReset = true;
        form.reset();
        cancelReset = false;
      }}>Reset then cancel a second reset</button
    >
    <p data-pw="form-state">
      Country: {country.join(', ')} · Destinations: {destinations.join(', ')} · Rating: {rating} · Notifications:
      {notify}
    </p>
    <p data-pw="form-data">{submitted}</p>
    <p data-pw="reset-snapshot">{resetSnapshot}</p>
  </form>

  <form
    aria-label="Required selection"
    onsubmit={(event) => {
      event.preventDefault();
      invalidSubmitted += 1;
    }}
  >
    <h2>Required selection</h2>
    <div class="slot">
      <Select
        ariaLabel="Required country"
        items={options}
        bind:value={requiredCountry}
        name="requiredCountry"
        required
      />
    </div>
    <button type="submit">Submit required field</button>
    <p data-pw="required-submits">{invalidSubmitted}</p>
  </form>

  <section class="slot">
    <h2>Long tags</h2>
    <ChipInput
      testId="tags"
      ariaLabel="Tags"
      placeholder="Add a tag"
      editable
      bind:values={chips}
    />
  </section>

  <section class="slot" data-pw="key-value-slot">
    <h2>Details</h2>
    <KeyValue
      layout="horizontal"
      items={[
        { label: 'Identifier', value: long },
        { label: 'Status', value: 'Ready' }
      ]}
    />
  </section>

  <section class="slot">
    <h2>Attachments</h2>
    <AttachmentChipRow
      files={[
        { id: 'jan', filename: long + '-Jan.pdf' },
        { id: 'feb', filename: long + '-Feb.pdf' },
        { id: 'wide-pdf', filename: 'WWWWWWWW.pdf' },
        { id: 'wide-csv', filename: 'WWWWWWWW.csv' }
      ]}
      onopenfile={(file) => (attachmentAction = file.id)}
      onremovefile={(id) => (attachmentAction = `remove:${id}`)}
    />
    <p data-pw="attachment-action">{attachmentAction}</p>
  </section>
</main>

<style>
  main {
    padding: 16px;
    display: grid;
    gap: 24px;
    font: 16px/1.5 system-ui;
  }
  .slot {
    width: 220px;
    max-width: 100%;
    outline: 1px solid #a7b0ba;
  }
  .edge {
    display: flex;
    width: max-content;
    margin-inline-start: auto;
  }
</style>
