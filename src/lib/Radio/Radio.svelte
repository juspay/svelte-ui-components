<script lang="ts">
  import FieldMessage from '../_field/FieldMessage.svelte';
  import { describeField } from '../_field/description';
  import type { RadioProperties } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    name,
    value,
    selectedValue = $bindable(''),
    text = '',
    disabled = false,
    testId,
    onchange: onchangeProp,
    onChange: onChangeLegacy,
    classes,
    required = false,
    form,
    errorMessage,
    infoMessage,
    invalid = false
  }: RadioProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onchange = $derived(
    resolveDeprecatedProp('Radio', 'onChange', 'onchange', onChangeLegacy, onchangeProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onchange);
  });

  /* The control and the text that explains it were never linked: a screen-reader
     user reaching this control heard its name and nothing about why it was
     rejected. `describeField` composes the reference from the messages that are
     actually rendered, so aria-describedby never points at an id that is not in
     the DOM -- which passes an attribute assertion and resolves to nothing in a
     real reader.

     `aria-invalid` is deliberately NOT put on the input. WAI-ARIA 1.2 supports it on
     radiogroup (and checkbox, textbox, ...) but not on role="radio", where the
     attribute is deprecated, so emitting it was an unsupported attribute that the
     compiler flagged and some assistive technology ignores. The error is reachable
     the way FileInput's is -- aria-describedby on the control plus role="alert" on
     the message -- and the state is exposed as `data-invalid` for styling. A group
     is invalid as a whole, so that state belongs on the consumer's
     role="radiogroup" wrapper (see docs/Radio.md). */
  const fieldUid = $props.id();
  const field = $derived(
    describeField(fieldUid, { error: errorMessage, info: infoMessage, invalid })
  );

  let checked = $derived(selectedValue === value);

  function handleChange(): void {
    if (disabled) {
      return;
    }
    selectedValue = value;
    onchange?.(value);
  }
</script>

<label
  class="radio-container {classes ?? ''}"
  class:disabled
  data-pw={typeof testId === 'string' ? testId : null}
  testID={typeof testId === 'string' ? testId : null}
>
  <input
    type="radio"
    aria-describedby={field.describedBy}
    class="radio-input"
    {name}
    {value}
    {checked}
    {disabled}
    {required}
    form={typeof form === 'string' ? form : null}
    data-state={checked ? 'checked' : 'unchecked'}
    data-disabled={disabled ? '' : null}
    data-invalid={field.ariaInvalid === null ? null : ''}
    onchange={handleChange}
  />
  <span class="radio-indicator" class:checked class:disabled>
    <span class="radio-dot" class:checked class:disabled></span>
  </span>
  {#if text.length > 0}
    <span class="radio-text" class:disabled>{text}</span>
  {/if}
</label>

{#if field.showsError}
  <FieldMessage
    id={field.errorId}
    text={errorMessage}
    testId={typeof testId === 'string' ? `${testId}-error-message` : null}
    alert
  />
{/if}
{#if field.showsInfo}
  <FieldMessage
    id={field.infoId}
    text={infoMessage}
    testId={typeof testId === 'string' ? `${testId}-info-message` : null}
  />
{/if}

<style>
  .radio-container {
    position: relative;
    display: var(--radio-container-display, inline-flex);
    align-items: var(--radio-container-align-items, center);
    gap: var(--radio-container-gap, 8px);
    cursor: var(--radio-container-cursor, pointer);
    opacity: var(--radio-container-opacity, 1);
  }

  .radio-container.disabled {
    cursor: not-allowed;
  }

  .radio-input {
    position: absolute;
    opacity: 0;
    width: var(--radio-size, 20px);
    height: var(--radio-size, 20px);
    inset-inline-start: 0;
    top: 50%;
    transform: translateY(-50%);
    margin: 0;
    pointer-events: none;
  }

  .radio-indicator {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--radio-size, 20px);
    height: var(--radio-size, 20px);
    border: var(--radio-border, 2px solid #9e9e9e);
    border-radius: var(--radio-border-radius, 50%);
    background-color: var(--radio-background, #ffffff);
    /* --radio-transition wraps the WHOLE value, not just the duration -- see the
       matching comment on Checkbox's .box rule for why appending a separate
       easing term after it (the prior shape here) breaks a consumer override
       that already includes its own timing function. */
    transition: var(
      --radio-transition,
      var(--radio-transition-duration, var(--duration-base, var(--motion-duration, 0.2s)))
        var(--radio-transition-easing, var(--motion-easing, ease))
    );
    box-sizing: border-box;
    flex-shrink: 0;
  }

  .radio-indicator.checked {
    border: var(--radio-selected-border, 2px solid #2196f3);
    background-color: var(--radio-selected-background, #ffffff);
  }

  .radio-indicator.disabled {
    border: var(--radio-disabled-border, 2px solid #cccccc);
    background-color: var(--radio-disabled-background, #f5f5f5);
  }

  .radio-container:not(.disabled):hover .radio-indicator:not(.checked) {
    border: var(--radio-hover-border, 2px solid #2196f3);
  }

  .radio-input:focus-visible + .radio-indicator {
    box-shadow: var(--radio-focus-shadow, 0 0 0 3px rgba(33, 150, 243, 0.3));
  }

  .radio-dot {
    width: 0;
    height: 0;
    border-radius: var(--radio-dot-border-radius, 50%);
    background-color: var(--radio-dot-color, #2196f3);
    transition: var(
      --radio-transition,
      var(--radio-transition-duration, var(--duration-base, var(--motion-duration, 0.2s)))
        var(--radio-transition-easing, var(--motion-easing, ease))
    );
  }

  .radio-dot.checked {
    width: var(--radio-dot-size, 10px);
    height: var(--radio-dot-size, 10px);
  }

  .radio-dot.checked.disabled {
    background-color: var(--radio-disabled-dot-color, #cccccc);
  }

  .radio-text {
    font-size: var(--radio-text-font-size, 14px);
    font-weight: var(--radio-text-font-weight, 400);
    color: var(--radio-text-color, #333333);
  }

  .radio-text.disabled {
    color: var(--radio-disabled-text-color, #999999);
  }
</style>
