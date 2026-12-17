<script lang="ts">
  import FieldMessage from '../_field/FieldMessage.svelte';
  import { describeField } from '../_field/description';
  import { watchFormReset } from '../_field/form-reset';
  import { provideFileInputOwner } from './context';
  import type { FileInputProperties } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    native = false,
    name,
    required,
    nativeAttrs,
    // eslint-disable-next-line no-useless-assignment -- Bindable output is assigned by the mounted DOM reference.
    element = $bindable(),
    trigger,
    activation = 'region',
    accept,
    multiple = false,
    maxSizeBytes,
    disabled = false,
    testId,
    classes,
    onfiles: onfilesProp,
    onFiles: onFilesLegacy,
    onerror: onerrorProp,
    onError: onErrorLegacy,
    errorMessage,
    infoMessage,
    invalid
  }: FileInputProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onfiles = $derived(
    resolveDeprecatedProp('FileInput', 'onFiles', 'onfiles', onFilesLegacy, onfilesProp)
  );
  const onerror = $derived(
    resolveDeprecatedProp('FileInput', 'onError', 'onerror', onErrorLegacy, onerrorProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onfiles, onerror);
  });

  /* The drop zone is a `role="button"` with no linked text, so a rejected
     file (wrong type, too large) had nowhere to be announced. It takes
     `aria-describedby` but deliberately not `aria-invalid`: ARIA does not
     support that attribute on `button`, and an unsupported attribute is not a
     harmless extra -- it is one a reader is entitled to ignore. The error text
     itself is the announcement, through `role="alert"`. */
  const fieldUid = $props.id();
  const field = $derived(
    describeField(fieldUid, { error: errorMessage, info: infoMessage, invalid })
  );

  /* One upload action, one interactive owner. Left alone, the region is that
     owner and `trigger` content is plain content inside it. A consumer who wants
     a real control inside (a Button with its own loading state, say) hands
     ownership to it instead, and the region stops being a second control: no
     role, no tab stop, no click or key handling -- only drag and drop. */
  const regionOwnsActivation = $derived(activation !== 'trigger');
  provideFileInputOwner({
    get regionOwnsActivation() {
      return regionOwnsActivation;
    }
  });

  let dragOver = $state(false);
  let inputEl = $state<HTMLInputElement | null>(null);
  const assignInputElement = (node: HTMLInputElement | null) => {
    inputEl = node;
    element = node;
  };
  let pickerBusy = false;
  let selectionBeforePicker: File[] | null = null;
  let resetDuringPicker: Event | null = null;

  // A cancelled picker must not undo a reset that happened while it was open.
  // Retain the event so a consumer's later preventDefault is respected as well.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const node = inputEl;
    if (!native || !node) {
      return;
    }
    const stop = watchFormReset(
      node,
      (event) => {
        if (selectionBeforePicker !== null) {
          resetDuringPicker = event;
        }
      },
      () => {
        if (node.form) {
          return node.form;
        }
        const root = node.getRootNode();
        const owner = root instanceof ShadowRoot ? Reflect.get(root.host, 'form') : null;
        return owner instanceof HTMLFormElement ? owner : null;
      }
    );
    return () => {
      stop();
      selectionBeforePicker = null;
      resetDuringPicker = null;
    };
  });

  export const openFilePicker = (): void => {
    if (disabled || pickerBusy) {
      return;
    }
    // Idempotent within one click dispatch: if an inner trigger control wires
    // openFilePicker AND the wrapper's own onclick fires for the same user click,
    // the second call is a no-op (guarding against a double-open). Released on the
    // next microtask — after the whole click has finished bubbling — so a genuinely
    // separate later click still opens the picker.
    pickerBusy = true;
    inputEl?.click();
    queueMicrotask(() => {
      pickerBusy = false;
    });
  };

  function isAccepted(file: File): boolean {
    if (typeof accept !== 'string' || accept.length === 0) {
      return true;
    }
    const tokens = accept.split(',').map((token) => token.trim().toLowerCase());
    const fileName = file.name.toLowerCase();
    const fileMime = file.type.toLowerCase();

    return tokens.some((token) => {
      if (token.startsWith('.')) {
        return fileName.endsWith(token);
      }
      if (token.endsWith('/*')) {
        const baseType = token.slice(0, -2);
        return fileMime.startsWith(baseType + '/');
      }
      return fileMime === token;
    });
  }

  function processFiles(rawFiles: FileList | null): void {
    if (rawFiles === null || rawFiles.length === 0) {
      return;
    }

    const fileArray = Array.from(rawFiles);
    const rejected: string[] = [];
    const accepted: File[] = [];

    for (const file of fileArray) {
      if (!isAccepted(file)) {
        rejected.push(`"${file.name}" has an unsupported type.`);
        continue;
      }
      if (typeof maxSizeBytes === 'number' && file.size > maxSizeBytes) {
        const limitMb = (maxSizeBytes / (1024 * 1024)).toFixed(1);
        rejected.push(`"${file.name}" exceeds the ${limitMb} MB limit.`);
        continue;
      }
      accepted.push(file);
    }

    if (rejected.length > 0) {
      onerror?.(rejected.join(' '));
    }
    if (accepted.length > 0) {
      onfiles?.(accepted);
    }
  }

  function handleInputChange(event: Event): void {
    const target = event.currentTarget;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    selectionBeforePicker = null;
    resetDuringPicker = null;
    processFiles(target.files);
    if (!native) {
      target.value = '';
    }
  }

  function prepareNativePicker(event: MouseEvent): void {
    const target = event.currentTarget;
    if (disabled || !(target instanceof HTMLInputElement)) {
      return;
    }
    selectionBeforePicker = Array.from(target.files ?? []);
    resetDuringPicker = null;
    target.value = '';
  }

  function cancelNativePicker(event: Event): void {
    const target = event.currentTarget;
    if (target !== inputEl) {
      return;
    }
    if (
      target instanceof HTMLInputElement &&
      selectionBeforePicker?.length &&
      (!resetDuringPicker || resetDuringPicker.defaultPrevented)
    ) {
      const transfer = new DataTransfer();
      selectionBeforePicker.forEach((file) => transfer.items.add(file));
      target.files = transfer.files;
    }
    selectionBeforePicker = null;
    resetDuringPicker = null;
  }

  function handleDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!disabled) {
      dragOver = true;
    }
  }

  function handleDragLeave(event: DragEvent): void {
    event.preventDefault();
    dragOver = false;
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    dragOver = false;
    if (!disabled) {
      processFiles(event.dataTransfer?.files ?? null);
    }
  }

  function handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openFilePicker();
    }
  }

  function handleClick(event: MouseEvent): void {
    if (disabled) {
      return;
    }
    // openFilePicker() calls inputEl.click(), whose click bubbles back up to this
    // wrapper — ignore it so we don't re-enter openFilePicker in a loop. Consumers
    // whose trigger already wires openFilePicker on an inner control should NOT also
    // rely on this handler (it would double-open); clicking the trigger is enough.
    if (event.target === inputEl) {
      return;
    }
    openFilePicker();
  }
</script>

{#if native}
  <input
    {...nativeAttrs}
    bind:this={() => inputEl, assignInputElement}
    type="file"
    class={classes ?? ''}
    class:file-input-native={true}
    {accept}
    {multiple}
    {disabled}
    name={name ?? nativeAttrs?.name}
    required={required ?? nativeAttrs?.required}
    aria-invalid={nativeAttrs?.['aria-invalid'] ?? field.ariaInvalid}
    aria-describedby={[nativeAttrs?.['aria-describedby'], field.describedBy]
      .filter(Boolean)
      .join(' ') || null}
    data-pw={testId}
    onclick={prepareNativePicker}
    oncancel={cancelNativePicker}
    onchange={handleInputChange}
  />
{:else}
  <!-- The role is a ternary Svelte cannot resolve, so it reads the element as a plain div. Whenever
     the tabindex renders, the role is "button" on the very same expression. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="file-input {classes ?? ''}"
    class:file-input-dragover={dragOver}
    class:file-input-disabled={disabled}
    class:file-input-passive={!regionOwnsActivation}
    data-pw={testId}
    testID={testId}
    role={regionOwnsActivation ? 'button' : null}
    tabindex={regionOwnsActivation ? (disabled ? -1 : 0) : null}
    aria-disabled={regionOwnsActivation ? disabled : null}
    aria-describedby={regionOwnsActivation ? field.describedBy : null}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
    onkeydown={regionOwnsActivation ? handleKeyDown : null}
    onclick={regionOwnsActivation ? handleClick : null}
  >
    <input
      bind:this={() => inputEl, assignInputElement}
      type="file"
      class="file-input-hidden"
      {accept}
      {multiple}
      {disabled}
      data-pw={typeof testId === 'string' ? `${testId}-input` : null}
      testID={typeof testId === 'string' ? `${testId}-input` : null}
      onchange={handleInputChange}
      tabindex="-1"
      aria-hidden="true"
    />

    {@render trigger?.({ openFilePicker, dragOver, disabled, describedBy: field.describedBy })}
  </div>
{/if}

{#if field.showsError}
  <FieldMessage
    id={field.errorId}
    text={errorMessage}
    testId={typeof testId === 'string' ? `${testId}-error-message` : null}
    alert
    classes="field-error sui-fileinput-field-message"
  />
{/if}
{#if field.showsInfo}
  <FieldMessage
    id={field.infoId}
    text={infoMessage}
    testId={typeof testId === 'string' ? `${testId}-info-message` : null}
    classes="field-info sui-fileinput-field-message"
  />
{/if}

<style>
  :global(.field-error.sui-fileinput-field-message) {
    color: var(--file-input-error-color, #b3261e);
    font-size: var(--file-input-error-font-size, 12px);
    margin-top: var(--file-input-error-margin-top, 4px);
  }
  :global(.field-info.sui-fileinput-field-message) {
    color: var(--file-input-info-color, #5f6368);
    font-size: var(--file-input-info-font-size, 12px);
    margin-top: var(--file-input-info-margin-top, 4px);
  }

  /* The native control keeps the browser's look, but not a width wider than its
     container: Linux WebKit draws an unstyled file input 347px wide, past a 320px
     screen. Zero specificity, so any consumer width still wins. */
  :where(.file-input-native) {
    max-width: 100%;
  }

  .file-input:where(:not(.file-input-native)) {
    display: var(--file-input-display, inline-flex);
    flex-direction: var(--file-input-flex-direction, column);
    align-items: var(--file-input-align-items, center);
    justify-content: var(--file-input-justify-content, center);
    padding: var(--file-input-padding);
    border: var(--file-input-border);
    border-radius: var(--file-input-radius, var(--radius, 4px));
    background: var(--file-input-background);
    gap: var(--file-input-gap);
    text-align: var(--file-input-text-align, center);
    transition: var(--file-input-transition);
    cursor: pointer;
  }

  /* The region is not the control here, so it must not look like one. */
  .file-input-passive {
    cursor: auto;
  }

  /* The region is the one Tab stop of its upload action, so it is also the only thing that can
     show where focus is. With no fallback this resolved to `outline: none` -- invisible to a
     keyboard user, and only masked while a nested button supplied its own ring. `currentColor`
     is the library's convention for a ring that needs no colour literal (Card, Pill, StatCard):
     it follows the surrounding text colour, so it clears 3:1 on the light and the dark ground
     alike and stays visible in forced-colors mode. :focus-visible keeps it off pointer clicks. */
  .file-input:where(:not(.file-input-native)):focus-visible {
    outline: var(--file-input-focus-outline, 2px solid currentColor);
    outline-offset: var(--file-input-focus-outline-offset, 2px);
  }

  .file-input-dragover {
    background: var(--file-input-dragover-background);
    border-color: var(--file-input-dragover-border-color);
  }

  .file-input-disabled {
    opacity: var(--file-input-disabled-opacity, 0.5);
    cursor: var(--file-input-disabled-cursor, not-allowed);
    pointer-events: none;
  }

  .file-input-hidden {
    display: none;
  }
</style>
