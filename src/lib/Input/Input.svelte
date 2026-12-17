<script lang="ts">
  import FieldMessage from '../_field/FieldMessage.svelte';
  import { prefersReducedMotion } from '../utils';
  import { getActiveElement } from '../_interaction/focus';
  import { describeField } from '../_field/description';
  import { watchFormReset } from '../_field/form-reset';
  import { validateInput } from '#lib/utils.js';
  import type { InputProperties } from './properties';
  import type { ValidationState } from '#lib/types.js';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    native = false,
    unstyled = false,
    nativeAttrs,
    // eslint-disable-next-line no-useless-assignment -- Bindable output is assigned when the native field attaches.
    element = $bindable(),
    value = $bindable(''),
    placeholder = '',
    dataType = 'text',
    label = '',
    labelSuffix,
    autofocus = false,
    onErrorMessage = '',
    infoMessage = '',
    validators = [],
    disable = false,
    readonly = false,
    spellcheck = null,
    validationPattern = null,
    inProgressPattern = null,
    addFocusColor = false,
    maxLength,
    minLength = 0,
    min,
    max,
    actionInput = false,
    useTextArea = false,
    autoComplete = 'on',
    inputMode,
    name = '',
    id,
    testId = '',
    textTransformers = [],
    textViewPresentation = [],
    onfocus: onfocusProp,
    onFocus: onFocusLegacy,
    onfocusout: onfocusoutProp,
    onFocusout: onFocusoutLegacy,
    onblur: onblurProp,
    onBlur: onBlurLegacy,
    oninput: oninputProp,
    onInput: onInputLegacy,
    onpaste: onpasteProp,
    onPaste: onPasteLegacy,
    // Called unguarded below, so it keeps the no-op default the resolver gave it.
    onstatechange: onstatechangeProp,
    onStateChange: onStateChangeLegacy,
    onclick: onclickProp,
    onClick: onClickLegacy,
    onkeydown: onkeydownProp,
    onKeyDown: onKeyDownLegacy,
    classes,
    role,
    ariaLabel,
    ariaExpanded,
    ariaAutocomplete,
    ariaControls,
    ariaActivedescendant,
    leftIcon,
    rightIcon,
    onlefticonclick: onlefticonclickProp,
    onLeftIconClick: onLeftIconClickLegacy,
    onrighticonclick: onrighticonclickProp,
    onRightIconClick: onRightIconClickLegacy,
    leftIconLabel = 'Leading action',
    rightIconLabel = 'Trailing action',
    searchable = false,
    clearable = false,
    clearLabel = 'Clear',
    debounceMs,
    mandatory = false,
    required,
    forceError = false,
    rows,
    autoResize = false,
    minRows,
    maxRows,
    resize = 'none',
    showCount = false
  }: InputProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onlefticonclick = $derived(
    resolveDeprecatedProp(
      'Input',
      'onLeftIconClick',
      'onlefticonclick',
      onLeftIconClickLegacy,
      onlefticonclickProp
    )
  );
  const onrighticonclick = $derived(
    resolveDeprecatedProp(
      'Input',
      'onRightIconClick',
      'onrighticonclick',
      onRightIconClickLegacy,
      onrighticonclickProp
    )
  );
  const oninput = $derived(
    resolveDeprecatedProp('Input', 'onInput', 'oninput', onInputLegacy, oninputProp)
  );
  const onfocus = $derived(
    resolveDeprecatedProp('Input', 'onFocus', 'onfocus', onFocusLegacy, onfocusProp)
  );
  const onfocusout = $derived(
    resolveDeprecatedProp('Input', 'onFocusout', 'onfocusout', onFocusoutLegacy, onfocusoutProp)
  );
  const onblur = $derived(
    resolveDeprecatedProp('Input', 'onBlur', 'onblur', onBlurLegacy, onblurProp)
  );
  const onpaste = $derived(
    resolveDeprecatedProp('Input', 'onPaste', 'onpaste', onPasteLegacy, onpasteProp)
  );
  const onclick = $derived(
    resolveDeprecatedProp('Input', 'onClick', 'onclick', onClickLegacy, onclickProp)
  );
  const onstatechange = $derived(
    resolveDeprecatedProp(
      'Input',
      'onStateChange',
      'onstatechange',
      onStateChangeLegacy,
      onstatechangeProp
    ) ?? (() => {})
  );
  const onkeydown = $derived(
    resolveDeprecatedProp('Input', 'onKeyDown', 'onkeydown', onKeyDownLegacy, onkeydownProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(
      onlefticonclick,
      onrighticonclick,
      oninput,
      onfocus,
      onfocusout,
      onblur,
      onpaste,
      onclick,
      onstatechange,
      onkeydown
    );
  });

  // `required` decides when it is supplied at all, so a caller migrating one call site
  // at a time gets an unambiguous direction; `mandatory` answers only when `required`
  // was not passed. Checked with typeof rather than a default, so an explicit
  // `required={false}` beside a legacy `mandatory` really does turn the field optional.
  const isRequired = $derived(typeof required === 'boolean' ? required : mandatory);

  /* `for` on a <label> resolves against an element's id, never its name. The label
     was emitted with for={name} while the field itself carried only name={name},
     so the association never completed for any caller. Derive the id from name so
     every existing caller that already passes label + name becomes correctly
     labelled with no change on their part; an explicit id wins, for callers who
     need uniqueness across repeated rows or who set no name. */
  const uid = $props.id();
  const effectiveId = $derived(id || (name !== '' ? `${name}-${uid}` : uid));
  const hasVisibleLabel = $derived(typeof label === 'string' && label !== '' && !actionInput);

  export function focus() {
    try {
      inputElement?.focus();
      // A scrollIntoView `behavior` is not a style, so no media query reaches it.
      // 'auto' still brings the field into view -- it just arrives instead of gliding.
      inputElement?.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'center'
      });
    } catch (error) {
      console.error('Error focusing or scrolling inputElement:', error);
    }
  }

  export function blur() {
    try {
      inputElement?.blur();
    } catch (error) {
      console.error('Error blurring inputElement:', error);
    }
  }

  export function getInputRef(): HTMLInputElement | HTMLTextAreaElement | null {
    return inputElement;
  }

  // The mounted field owns its reference. Replacing a caller's props object can
  // omit the output binding; that must not erase the field used by validation.
  let inputElement = $state<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const assignElement = (node: HTMLInputElement | HTMLTextAreaElement | null) => {
    inputElement = node;
    element = node;
  };
  let inputRevision = 0;

  // Reset changes the native value without dispatching input/change. Wait for
  // its default action and parent reset handlers before synchronizing bindings.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const node = inputElement;
    if (!node) {
      return;
    }
    let pending: ReturnType<typeof setTimeout> | null = null;
    const stop = watchFormReset(node, (event) => {
      if (pending !== null) {
        clearTimeout(pending);
      }
      const revision = inputRevision;
      const previousValue = value;
      // Capture-listener microtasks can run before later reset handlers cancel
      // the event. Settle after dispatch, without overwriting a newer edit.
      pending = setTimeout(() => {
        if (
          !event.defaultPrevented &&
          node.isConnected &&
          node === inputElement &&
          revision === inputRevision &&
          value === previousValue
        ) {
          value = node.defaultValue;
        }
      }, 0);
    });
    return () => {
      stop();
      if (pending !== null) {
        clearTimeout(pending);
      }
    };
  });

  // Guarded to once per mount: without hasAutoFocused, a later element swap
  // (useTextArea toggling, or a left/right-icon layout change moving
  // fieldElement's render site) replaces inputElement and this effect would
  // refocus the field again, long after the user may have moved on.
  let hasAutoFocused = false;
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (autofocus && inputElement && !hasAutoFocused) {
      inputElement.focus();
      hasAutoFocused = true;
    }
  });

  let validationState = $derived.by(() => {
    if (native) {
      return 'Valid';
    }
    const valueValidation: ValidationState = validateInput(
      value,
      dataType,
      validationPattern,
      inProgressPattern,
      validators
    );
    if (
      valueValidation === 'InProgress' &&
      value.length > 0 &&
      inputElement !== null &&
      inputElement !== getActiveElement(inputElement)
    ) {
      return 'Invalid';
    }
    return valueValidation;
  });

  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (!native) {
      onstatechange(validationState);
    }
  });

  const showErrorMessage = $derived(validationState === 'Invalid');
  // forceError lets consumers drive the error border from server/runtime validation,
  // independent of validationPattern.
  const showError = $derived(showErrorMessage || forceError);
  // `actionInput` renders no error/info UI at all, so it gates the whole field
  // description off rather than being threaded through describeField itself.
  const effectiveShowError = $derived(showError && !actionInput);
  // `onErrorMessage` is `string | null`, so null has to be excluded explicitly: `null !== ''`
  // is true, which would describe the field by an alert element carrying no message.
  // forceError with no message still has to mark the field invalid -- describeField's
  // `invalid` override exists for exactly that -- but it cannot be described by an
  // element that will not be rendered, so only a real message is passed as `error`.
  const field = $derived(
    describeField(effectiveId, {
      error:
        effectiveShowError && onErrorMessage != null && onErrorMessage !== ''
          ? onErrorMessage
          : null,
      info: !actionInput && infoMessage !== '' ? infoMessage : null,
      invalid: effectiveShowError
    })
  );
  const describedBy = $derived(
    [nativeAttrs?.['aria-describedby'], field.describedBy].filter(Boolean).join(' ') || null
  );

  const hasCustomLeftIcon = $derived(typeof leftIcon === 'function');
  const hasCustomRightIcon = $derived(typeof rightIcon === 'function');
  // A snippet always wins over a built-in, so a consumer's own icon is never displaced.
  const showSearchGlyph = $derived(searchable === true && !hasCustomLeftIcon);
  const showClearButton = $derived(
    clearable === true &&
      !hasCustomRightIcon &&
      !disable &&
      !readonly &&
      typeof value === 'string' &&
      value.length > 0
  );
  // A clearable field keeps its wrapper even while the button is hidden: dropping it would
  // re-create the <input> the moment the button vanishes, and focus would be lost.
  const hasLeftIcon = $derived(hasCustomLeftIcon || showSearchGlyph);
  const hasRightIcon = $derived(hasCustomRightIcon || showClearButton);

  const inputDelay = $derived(
    typeof debounceMs === 'number' && Number.isInteger(debounceMs) && debounceMs > 0
      ? debounceMs
      : 0
  );
  let pendingInput: ReturnType<typeof setTimeout> | null = null;
  let queuedValue = '';
  let lastInputDelay = 0;
  // A native input event is dispatched on clear so listeners on the element see it; the
  // component's own handler must not count that one a second time.
  let suppressNativeInput = false;
  const cancelPendingInput = (): void => {
    if (pendingInput !== null) {
      clearTimeout(pendingInput);
      pendingInput = null;
    }
  };
  // With no delay this is a direct call, exactly as before. With one, the last call in a
  // burst wins and the rest are dropped.
  function emitInput(next: string, event: Event): void {
    if (inputDelay === 0) {
      oninput?.(next, event);
      return;
    }
    cancelPendingInput();
    queuedValue = next;
    pendingInput = setTimeout(() => {
      pendingInput = null;
      oninput?.(next, event);
    }, inputDelay);
  }
  // A queued value that no longer matches the field (a parent reset it, a form reset it) or a
  // changed delay would otherwise fire later with a stale value, so both drop it.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const current = value;
    const delay = inputDelay;
    if (pendingInput !== null && (current !== queuedValue || delay !== lastInputDelay)) {
      cancelPendingInput();
    }
    lastInputDelay = delay;
  });
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => cancelPendingInput);

  function clearField(event: MouseEvent): void {
    cancelPendingInput();
    inputRevision++;
    value = '';
    const field = inputElement;
    if (field !== null) {
      field.value = '';
      field.focus();
      // Listeners added to the element (the custom element's own, or a form) see a clear as
      // the input it is; this component's handler skips it, as oninput is called just below.
      suppressNativeInput = true;
      field.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      suppressNativeInput = false;
    }
    oninput?.('', event);
  }

  const charCount = $derived(value?.length ?? 0);
  // Every numeric use below is either tel-only normalisation or the character
  // counter; `null` means "no attribute", not "no ceiling on those paths".
  const effectiveMaxLength = $derived(maxLength ?? 1000);
  const fieldMaxLength = $derived(
    nativeAttrs?.maxlength ??
      (native
        ? (maxLength ?? null)
        : dataType === 'tel' || maxLength === null
          ? null
          : effectiveMaxLength)
  );
  const effectiveResize = $derived(autoResize ? 'none' : resize);

  // Grow the textarea to fit its content between minRows and maxRows.
  function adjustTextAreaHeight(): void {
    const el = inputElement;
    if (!el || !useTextArea || !autoResize) {
      return;
    }
    el.style.height = 'auto';
    const styles = window.getComputedStyle(el);
    const lineHeight = parseFloat(styles.lineHeight) || 20;
    const verticalPadding = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
    const border = parseFloat(styles.borderTopWidth) + parseFloat(styles.borderBottomWidth);
    const lower = minRows ?? rows ?? 2;
    const minHeight = lower * lineHeight + verticalPadding + border;
    const rowsCeiling =
      maxRows != null ? maxRows * lineHeight + verticalPadding + border : Number.POSITIVE_INFINITY;
    // --input-max-height is a ceiling too. Reading only maxRows left it at Infinity, so the
    // inline height grew past the CSS clamp and overflowY was set to `hidden` — the box
    // stopped at the right size but its overflow became unreachable instead of scrollable.
    const styleCeiling = parseFloat(styles.maxHeight);
    const maxHeight = Math.min(
      rowsCeiling,
      Number.isFinite(styleCeiling) ? styleCeiling : Number.POSITIVE_INFINITY
    );
    const nextHeight = Math.min(Math.max(el.scrollHeight, minHeight), maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }

  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    // Re-run on every value change (and on mount) while auto-resize is enabled.
    void value;
    if (useTextArea && autoResize) {
      adjustTextAreaHeight();
    }
  });

  function handleOnInput(event: Event) {
    if (suppressNativeInput || inputElement === null) {
      return;
    }
    inputRevision++;

    if (native) {
      value = inputElement.value;
      emitInput(value, event);
      return;
    }

    let currentValue = inputElement.value;
    if (dataType === 'tel' && currentValue.length > 0) {
      currentValue = textTransformers.reduce((prevValue, currIndexFunction) => {
        let newValue = currIndexFunction(prevValue);
        return newValue;
      }, currentValue);
      currentValue = currentValue.replace(/\D+|\D/gm, '');
      const numberLength = currentValue.length;
      if (numberLength === 0) {
        inputElement.value = value;
        return;
      }
      if (numberLength > effectiveMaxLength) {
        const existingInput = value;
        if (existingInput.length === effectiveMaxLength) {
          inputElement.value = applyTextPresentation(value);
          return;
        }
        /**
         * choose last max length number of digits if length is bigger than max length passed in props
         */
        currentValue = currentValue.substring(numberLength - effectiveMaxLength);
      }
      currentValue = applyTextPresentation(currentValue);
      inputElement.value = currentValue;
    }
    value = inputElement.value;
    emitInput(inputElement.value, event);
  }

  /**
   *
   * @param event
   * ENABLED ONLY FOR 'dataType = tel'
   */
  function handleOnPaste(event: ClipboardEvent) {
    if (inputElement === null) {
      return;
    }

    if (native) {
      onpaste?.(event);
      return;
    }

    // Everything below the tel branch is tel-specific digit normalisation, and
    // onpaste was only ever invoked from inside it — so a non-tel field (notably
    // useTextArea) had no way to observe a paste at all. Hand the event over
    // before that branch and return, leaving tel's behaviour byte-identical.
    if (dataType !== 'tel') {
      onpaste?.(event);
      return;
    }

    if (event.clipboardData) {
      if (dataType === 'tel') {
        let unfilteredNumber = event.clipboardData.getData('text');
        unfilteredNumber = textTransformers.reduce((prevValue, currIndexFunction) => {
          let newValue = currIndexFunction(prevValue);
          return newValue;
        }, unfilteredNumber);
        /**
         * removes everything except numbers
         */
        const filteredNumber = unfilteredNumber.replace(/\D+|\D/gm, '');
        const filteredNumberLength = filteredNumber.length;
        /**
         * pasted text is non numeric
         */
        if (filteredNumber.length === 0) {
          event.preventDefault();
        }
        /**
         * user pasted 10+ digit number , overrides all cases
         */
        if (filteredNumber.length > effectiveMaxLength) {
          /**
           * choose last max length number of digits if length is bigger than max length passed in props
           */
          const finalValue = applyTextPresentation(
            filteredNumber.substring(filteredNumberLength - effectiveMaxLength)
          );
          // Adding reactivity
          value = finalValue;
          onpaste?.(event);
          event.preventDefault(); // prevent bubble and let finalValue be entered
        }
        /**
         * if numeric pasted text has length less than max length, bubble to oninput.
         */
      }
    }
  }

  function applyTextPresentation(currentValue: string): string {
    return textViewPresentation.reduce((prevValue, currIndexFunction) => {
      let newValue = currIndexFunction(prevValue);
      return newValue;
    }, currentValue);
  }

  function _onFocusOut(event: FocusEvent) {
    if (validationState === 'InProgress' && value.length > 0) {
      validationState = 'Invalid';
    }
    onfocusout?.(event);
    onblur?.(event);
  }
</script>

{#snippet fieldElement()}
  {#if useTextArea}
    <textarea
      class:input-unstyled={unstyled}
      class={unstyled ? (classes ?? '') : null}
      {...nativeAttrs}
      id={effectiveId}
      {value}
      {placeholder}
      aria-label={hasVisibleLabel ? null : (ariaLabel ?? null)}
      autocomplete={autoComplete}
      inputmode={inputMode}
      {name}
      {role}
      aria-expanded={ariaExpanded}
      aria-autocomplete={ariaAutocomplete}
      aria-controls={ariaControls}
      aria-activedescendant={ariaActivedescendant}
      aria-required={isRequired || null}
      aria-invalid={nativeAttrs?.['aria-invalid'] ?? field.ariaInvalid}
      aria-describedby={describedBy}
      required={isRequired || null}
      {onfocus}
      onfocusout={_onFocusOut}
      oninput={handleOnInput}
      onpaste={handleOnPaste}
      {onclick}
      {onkeydown}
      data-pw={testId}
      testID={testId}
      class:action-input={actionInput}
      style="--focus-border: {addFocusColor ? 1 : 0}px;"
      style:resize={effectiveResize}
      rows={rows ?? null}
      disabled={disable}
      readonly={readonly || null}
      {spellcheck}
      bind:this={() => inputElement, assignElement}
      maxlength={fieldMaxLength}
      minlength={minLength}
    ></textarea>
  {:else}
    <input
      class:input-unstyled={unstyled}
      class={unstyled ? (classes ?? '') : null}
      {...nativeAttrs}
      id={effectiveId}
      type={dataType}
      {value}
      {placeholder}
      aria-label={hasVisibleLabel ? null : (ariaLabel ?? null)}
      autocomplete={autoComplete}
      inputmode={inputMode}
      {name}
      {role}
      aria-expanded={ariaExpanded}
      aria-autocomplete={ariaAutocomplete}
      aria-controls={ariaControls}
      aria-activedescendant={ariaActivedescendant}
      aria-required={isRequired || null}
      aria-invalid={nativeAttrs?.['aria-invalid'] ?? field.ariaInvalid}
      aria-describedby={describedBy}
      required={isRequired || null}
      {onfocus}
      onfocusout={_onFocusOut}
      oninput={handleOnInput}
      onpaste={handleOnPaste}
      {onclick}
      {onkeydown}
      data-pw={testId}
      testID={testId}
      class:action-input={actionInput}
      disabled={disable}
      readonly={readonly || null}
      {spellcheck}
      bind:this={() => inputElement, assignElement}
      maxlength={fieldMaxLength}
      minlength={minLength}
      {min}
      {max}
    />
  {/if}
{/snippet}

{#if unstyled}
  {@render fieldElement()}
{:else}
  <div class="input-container {classes ?? ''}" class:input-error={showError && !actionInput}>
    <!-- One chain, so the label-only default is the same single block it always was. -->
    {#if hasVisibleLabel && typeof labelSuffix === 'function'}
      <div class="label-row">
        <label class="label" for={effectiveId}>
          {label}{#if isRequired}<span class="input-mandatory-asterisk" aria-hidden="true">*</span
            >{/if}
        </label>
        <span>{@render labelSuffix()}</span>
      </div>
    {:else if hasVisibleLabel}
      <label class="label" for={effectiveId}>
        {label}{#if isRequired}<span class="input-mandatory-asterisk" aria-hidden="true">*</span
          >{/if}
      </label>
    {/if}

    {#if hasLeftIcon || hasRightIcon || clearable === true}
      <div
        class="input-field-wrap"
        class:has-left-icon={hasLeftIcon}
        class:has-right-icon={hasRightIcon || clearable === true}
      >
        {#if showSearchGlyph}
          <span class="input-icon input-icon-left input-search-glyph" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="100%"
              height="100%"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              focusable="false"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
        {:else if hasLeftIcon}
          {#if onlefticonclick}
            <button
              type="button"
              class="input-icon input-icon-left input-icon-button"
              aria-label={leftIconLabel}
              onclick={onlefticonclick}
            >
              {@render leftIcon?.()}
            </button>
          {:else}
            <span class="input-icon input-icon-left">{@render leftIcon?.()}</span>
          {/if}
        {/if}
        {@render fieldElement()}
        {#if showClearButton}
          <button
            type="button"
            class="input-icon input-icon-right input-icon-button input-clear-button"
            aria-label={clearLabel}
            onmousedown={(event) => event.preventDefault()}
            onclick={clearField}
          >
            <svg
              viewBox="0 0 24 24"
              width="100%"
              height="100%"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              focusable="false"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        {:else if hasRightIcon}
          {#if onrighticonclick}
            <button
              type="button"
              class="input-icon input-icon-right input-icon-button"
              aria-label={rightIconLabel}
              onclick={onrighticonclick}
            >
              {@render rightIcon?.()}
            </button>
          {:else}
            <span class="input-icon input-icon-right">{@render rightIcon?.()}</span>
          {/if}
        {/if}
      </div>
    {:else}
      {@render fieldElement()}
    {/if}

    {#if field.showsError}
      <FieldMessage
        id={field.errorId}
        text={onErrorMessage}
        testId={typeof testId === 'string' && testId.length > 0 ? `${testId}-error-message` : null}
        alert
        classes="error-message sui-input-field-message"
      />
    {/if}
    {#if field.showsInfo}
      <FieldMessage
        id={field.infoId}
        text={infoMessage}
        testId={typeof testId === 'string' && testId.length > 0 ? `${testId}-info-message` : null}
        classes="info-message sui-input-field-message"
      />
    {/if}
    {#if useTextArea && showCount && !actionInput}
      <div class="input-char-count" class:at-limit={charCount >= effectiveMaxLength}>
        {charCount}/{effectiveMaxLength}
      </div>
    {/if}
  </div>
{/if}

<style>
  textarea:where(:not(.input-unstyled)),
  input:where(:not(.input-unstyled)) {
    box-sizing: var(--input-box-sizing, border-box);
    height: var(--input-height, fit-content);

    /* Both default to the CSS initial value, so a consumer that sets neither is
       byte-identical to before. A textarea:where(:not(.input-unstyled)) that grows with its content needs a
       ceiling before it can scroll, and one used as a paste target needs a floor;
       neither was reachable through the --input-* surface. */
    min-height: var(--input-min-height, auto);
    max-height: var(--input-max-height, none);
    background-color: var(--input-background, white);
    font-size: var(--input-font-size, 16px) !important;
    font-family: var(--input-font-family, inherit);
    border-radius: var(--input-radius, var(--radius, 4px));
    outline: none;
    padding: var(--input-padding, 16px);
    font-weight: var(--input-font-weight, 500);

    /* `normal` is what a textarea:where(:not(.input-unstyled))/input:where(:not(.input-unstyled)) computes today regardless of any inherited
       value — the UA sheet sets it, and inheritance loses to a UA declaration on the
       element itself. So the default here is byte-identical for existing consumers,
       and this is the only way a consumer can set it at all. */
    line-height: var(--input-line-height, normal);
    width: var(--input-width, fit-content);
    margin: var(--input-margin, 0);
    appearance: none !important;
    -webkit-appearance: none !important; /* For Safari MWeb */
    box-shadow: var(--input-box-shadow, 0px 1px 8px #2f537733);
    border: var(--input-border, 1px solid transparent);
    resize: none;
    visibility: var(--input-visibility, visible);
    text-align: var(--input-text-align, left);
    text-transform: var(--input-text-transform, none);
    color: var(--input-text-color, #333333);
  }

  /* The fallback used to be `1px solid transparent` -- a border that changes
     width/style but not colour, so a mouse-focused OR keyboard-focused field
     looked identical to unfocused. Text inputs use a real :focus (not
     :focus-visible): unlike a button-shaped control, a text field's focus
     ring has to stay visible regardless of input:where(:not(.input-unstyled)) modality, since a mouse
     click into a field is itself the start of a keyboard interaction.
     --input-focus-border-color already exists for exactly this colour (see
     .input-icon-button:focus-visible below), so this reuses it instead of
     minting a second token for the same ring. */
  textarea:where(:not(.input-unstyled)):focus,
  input:where(:not(.input-unstyled)):focus {
    border: var(--input-focus-border, 1px solid var(--input-focus-border-color, #005fcc));
  }

  .input-error {
    --input-focus-border: var(
      --input-error-border,
      1px solid var(--input-error-msg-text-color, #c5120a)
    ) !important;
    --input-border: var(
      --input-error-border,
      1px solid var(--input-error-msg-text-color, #c5120a)
    ) !important;
  }

  .action-input {
    border-radius: var(--input-radius, var(--radius, 4px) 0 0 var(--radius, 4px));
    box-shadow: var(--input-box-shadow, 0px 0px 0px #ffffff);
    margin-bottom: 0;
  }

  .input-container {
    display: flex;
    flex-direction: column;
    margin: var(--input-container-margin, 0);
    padding: var(--input-container-padding, 0);
    width: var(--input-container-width, fit-content);
  }

  /* Only present when labelSuffix is supplied (and written as a direct child of the
     container, so a `label-row` class a consumer passes through `classes`, which lands
     on the container itself, cannot match): a flex item's own margin is
     space around just that item, not something later content in the column
     can rely on to open up room below the whole row, so the row itself
     carries the margin a lone .label used to carry on its own below. */
  .input-container > .label-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--input-label-row-gap, 8px);
    margin: var(--input-label-msg-margin, 0px 0px 6px 0px);
  }

  /* A row-wrapped label hands its margin to the row above, so it does not
     take it twice. Only exists in the labelSuffix branch. */
  .input-container > .label-row > .label {
    margin: 0;
  }

  .label {
    font-weight: var(--input-label-msg-text-weight, 400);
    font-size: var(--input-label-msg-text-size, 12px);
    color: var(--input-label-msg-text-color, #4d6174);
    margin: var(--input-label-msg-margin, 0px 0px 6px 0px);
    padding: var(--input-label-msg-padding);
  }

  .input-mandatory-asterisk {
    color: var(--input-mandatory-color, var(--input-error-msg-text-color, #c5120a));
    margin-left: var(--input-mandatory-gap, 2px);
  }

  /* Icon wrapper: only rendered when leftIcon/rightIcon is supplied, so non-icon
     consumers keep the exact prior DOM. The field's bottom margin moves to the
     wrap so the absolutely-positioned icons centre on the field, not the margin. */
  .input-field-wrap {
    position: relative;
    display: block;
    margin: var(--input-margin, 0);
  }

  .input-field-wrap > :global(textarea:where(:not(.input-unstyled))),
  .input-field-wrap > :global(input:where(:not(.input-unstyled))) {
    margin: 0 !important;
    width: var(--input-width, 100%);
  }

  .input-icon {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--input-icon-size, 20px);
    height: var(--input-icon-size, 20px);
    color: var(--input-icon-color, inherit);
    pointer-events: none;
  }

  .input-icon-button {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    pointer-events: auto;
  }

  .input-icon-button:focus-visible {
    outline: var(--input-icon-focus-outline, 2px solid var(--input-focus-border-color, #005fcc));
    outline-offset: var(--input-icon-focus-outline-offset, 2px);
    border-radius: var(--input-icon-focus-radius, var(--radius, 4px));
  }

  .input-icon-left {
    left: var(--input-icon-gap, 12px);
    color: var(--input-left-icon-color, var(--input-icon-color, inherit));
  }

  .input-icon-right {
    right: var(--input-icon-gap, 12px);
  }

  .input-field-wrap.has-left-icon > :global(textarea:where(:not(.input-unstyled))),
  .input-field-wrap.has-left-icon > :global(input:where(:not(.input-unstyled))) {
    padding-left: calc(var(--input-icon-size, 20px) + var(--input-icon-gap, 12px) * 2);
  }

  .input-field-wrap.has-right-icon > :global(textarea:where(:not(.input-unstyled))),
  .input-field-wrap.has-right-icon > :global(input:where(:not(.input-unstyled))) {
    padding-right: calc(var(--input-icon-size, 20px) + var(--input-icon-gap, 12px) * 2);
  }

  :global(.error-message.sui-input-field-message) {
    font-weight: var(--input-error-msg-text-weight, 400);
    font-size: var(--input-error-msg-text-size, 12px);
    /* #c5120a clears WCAG AA (6.06:1 on white) at this 12px size; the prior #fa1405
       default was only 4.06:1, so the error message itself failed to be legible. */
    color: var(--input-error-msg-text-color, #c5120a);
    margin: var(--input-error-msg-margin);
    padding: var(--input-error-msg-padding);
  }

  :global(.info-message.sui-input-field-message) {
    font-weight: var(--input-info-msg-text-weight, 400);
    font-size: var(--input-info-msg-text-size, 12px);
    /* Neutral on purpose -- this used to default to the same red as .error-message,
       so helper text with no error visually read as a failed field (color-alone
       signalling, WCAG 1.4.1). #52525b is the muted-text tone already used for
       ChatToolStatus/ThinkingIndicator elsewhere in this library, at 7.73:1. */
    color: var(--input-info-msg-text-color, #52525b);
    margin: var(--input-info-msg-margin);
    padding: var(--input-info-msg-padding);
  }

  .input-char-count {
    align-self: flex-end;
    font-size: var(--input-char-count-size, 12px);
    color: var(--input-char-count-color, #5c6b7a);
    margin: var(--input-char-count-margin, 4px 0 0);
    font-variant-numeric: tabular-nums;
  }

  .input-char-count.at-limit {
    color: var(--input-char-count-limit-color, var(--input-error-msg-text-color, #c5120a));
  }

  :where(:not(.input-unstyled))::placeholder {
    color: var(--input-placeholder-color, #5c6b7a);
  }
</style>
