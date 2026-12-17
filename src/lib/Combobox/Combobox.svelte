<script lang="ts">
  import FieldMessage from '../_field/FieldMessage.svelte';
  import { registerDismissible } from '../_interaction/dismissal';
  import { describeField } from '../_field/description';
  import { tick, untrack } from 'svelte';
  import { watchSettledFormReset } from '../_field/form-reset';
  import { getActiveElement } from '../_interaction/focus';
  import Input from '../Input/Input.svelte';
  import Pill from '../Pill/Pill.svelte';
  import type { ComboboxItem, ComboboxProperties } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  function defaultFilter(item: ComboboxItem, query: string): boolean {
    return item.label.toLowerCase().includes(query.toLowerCase());
  }

  let {
    items,
    value = $bindable(''),
    inputValue = $bindable(''),
    open = $bindable(false),
    highlightedIndex = $bindable(-1),
    placeholder = '',
    disabled = false,
    name,
    requireSelection = false,
    testId,
    classes,
    noResultsText = 'No results',
    ariaLabel,
    filterFn = defaultFilter,
    inputProperties,
    inputEventProperties,
    itemSnippet,
    emptySnippet,
    inputPrefix,
    inputSuffix,
    dropdownHeader,
    dropdownFooter,
    // multi-select + create/action
    multiple = false,
    selected = $bindable([]),
    maxSelected,
    maxSelectedText,
    pillSnippet,
    allowCreate = false,
    createLabel = (query: string) => `Create "${query}"`,
    action,
    actionIcon,
    onselect: onselectProp,
    onSelect: onSelectLegacy,
    oninput: oninputProp,
    onInput: onInputLegacy,
    onopen: onopenProp,
    onOpen: onOpenLegacy,
    onclose: oncloseProp,
    onClose: onCloseLegacy,
    onkeydown,
    onfocus,
    onblur,
    onchange: onchangeProp,
    onChange: onChangeLegacy,
    onadd: onaddProp,
    onAdd: onAddLegacy,
    onremove: onremoveProp,
    onRemove: onRemoveLegacy,
    oncreate: oncreateProp,
    onCreate: onCreateLegacy,
    errorMessage,
    infoMessage,
    invalid = false
  }: ComboboxProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onselect = $derived(
    resolveDeprecatedProp('Combobox', 'onSelect', 'onselect', onSelectLegacy, onselectProp)
  );
  const oninput = $derived(
    resolveDeprecatedProp('Combobox', 'onInput', 'oninput', onInputLegacy, oninputProp)
  );
  const onopen = $derived(
    resolveDeprecatedProp('Combobox', 'onOpen', 'onopen', onOpenLegacy, onopenProp)
  );
  const onclose = $derived(
    resolveDeprecatedProp('Combobox', 'onClose', 'onclose', onCloseLegacy, oncloseProp)
  );
  const onchange = $derived(
    resolveDeprecatedProp('Combobox', 'onChange', 'onchange', onChangeLegacy, onchangeProp)
  );
  const onadd = $derived(
    resolveDeprecatedProp('Combobox', 'onAdd', 'onadd', onAddLegacy, onaddProp)
  );
  const onremove = $derived(
    resolveDeprecatedProp('Combobox', 'onRemove', 'onremove', onRemoveLegacy, onremoveProp)
  );
  const oncreate = $derived(
    resolveDeprecatedProp('Combobox', 'onCreate', 'oncreate', onCreateLegacy, oncreateProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onselect, oninput, onopen, onclose, onchange, onadd, onremove, oncreate);
  });

  /* The control and the text that explains it were never linked: a screen-reader
     user reaching this combobox heard its name and nothing about why the value
     was rejected. `describeField` composes the reference from the messages that
     are actually rendered, so aria-describedby never points at an id that is not
     in the DOM -- which passes an attribute assertion and resolves to nothing in
     a real reader.

     It goes on a group around the control rather than on the `role="combobox"`
     element itself, because that element is inside `Input` and `Input` exposes
     no `aria-describedby` seam -- it derives its own from the messages IT is
     given, which are a different pair of props. Per-control is the stronger
     placement and needs that seam; see docs/Combobox.md. The role is conditional
     so a Combobox with no messages keeps the accessibility tree it had before
     these props existed. */
  const fieldUid = $props.id();
  const committedIds = $derived(multiple ? selected : value === '' ? [] : [value]);
  const missingSelectionText = 'Choose an option to continue.';
  let validationAttempted = $state(false);
  const missingSelection = $derived(
    requireSelection && validationAttempted && !disabled && committedIds.length === 0
  );
  const displayedError = $derived(
    missingSelection && (typeof errorMessage !== 'string' || errorMessage.trim() === '')
      ? missingSelectionText
      : errorMessage
  );
  const field = $derived(
    describeField(fieldUid, { error: displayedError, info: infoMessage, invalid })
  );
  const describedGroup = $derived(field.describedBy !== null || field.ariaInvalid !== null);

  /* What names the text field. The input is where a screen reader lands, but the
     name used to stop at the listbox: `ariaLabel` was applied to the popup only,
     so the combobox itself announced as "combobox, blank" (or as its placeholder,
     which is not a name and disappears from a multi-select once a pill is picked).

     `inputProperties.ariaLabel` is the most specific and wins, as it always could;
     then `ariaLabel`; then `inputProperties.label`, which docs/Combobox.md has long
     said names the field but which Input never renders here (`actionInput`
     suppresses its <label>), so it is used as the name rather than dropped. The
     placeholder is the last resort so a consumer who named nothing still has a name
     that does not vanish when the placeholder does. */
  const accessibleName = (text?: string | null): string | null =>
    typeof text === 'string' && text.trim() !== '' ? text : null;
  const inputName = $derived(
    accessibleName(inputProperties?.ariaLabel) ??
      accessibleName(ariaLabel) ??
      accessibleName(inputProperties?.label) ??
      accessibleName(placeholder)
  );

  let containerEl: HTMLDivElement | null = $state(null);
  let inputRef: ReturnType<typeof Input> | null = $state(null);
  const initialValue = untrack(() => value);
  const initialSelected = untrack(() => [...selected]);
  const initialIds = $derived(
    multiple ? initialSelected : initialValue === '' ? [] : [initialValue]
  );
  let formSelect: HTMLSelectElement | null = $state(null);
  let inputRevision = 0;
  const selectionInputAttrs = $derived(
    missingSelection
      ? {
          ...inputProperties?.nativeAttrs,
          'aria-invalid': 'true' as const,
          'aria-describedby': [inputProperties?.nativeAttrs?.['aria-describedby'], field.errorId]
            .filter((id) => typeof id === 'string' && id !== '')
            .join(' ')
        }
      : inputProperties?.nativeAttrs
  );

  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (!requireSelection || committedIds.length > 0) {
      validationAttempted = false;
    }
  });

  // Default option selectedness drives native reset before FormData can be read.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    void [...committedIds];
    const carrier = formSelect;
    if (carrier === null) {
      return;
    }
    for (const option of carrier.options) {
      option.selected = option.hasAttribute('data-current');
    }
  });

  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const carrier = formSelect;
    if (carrier === null) {
      return;
    }
    const root = carrier.getRootNode();
    const host =
      root instanceof ShadowRoot && root.host.localName === 'sui-combobox' ? root.host : null;
    const invalid = () => (validationAttempted = true);
    host?.addEventListener('invalid', invalid);
    const stop = watchSettledFormReset(
      host ?? carrier,
      () => ({ value, selected: [...selected], multiple, revision: inputRevision }),
      (previous) => {
        validationAttempted = false;
        // The custom-element host restores both its selection and query defaults.
        if (
          host !== null ||
          previous.revision !== inputRevision ||
          previous.multiple !== multiple
        ) {
          return;
        }
        if (multiple) {
          if (
            selected.length === previous.selected.length &&
            selected.every((id, index) => id === previous.selected.at(index))
          ) {
            selected = [...initialSelected];
          }
        } else if (previous.value === value) {
          value = initialValue;
        }
      }
    );
    return () => {
      host?.removeEventListener('invalid', invalid);
      stop();
    };
  });

  function focusAfterValidation(event: FocusEvent & { currentTarget: HTMLSelectElement }): void {
    const carrier = event.currentTarget;
    queueMicrotask(() => {
      if (carrier === getActiveElement(carrier)) {
        focusInput();
      }
    });
  }

  export function getInputRef(): HTMLInputElement | HTMLTextAreaElement | null {
    return inputRef?.getInputRef() ?? null;
  }

  function focusInput(): void {
    inputRef?.getInputRef()?.focus();
  }

  const listboxId = `combobox-listbox-${Math.random().toString(36).slice(2, 9)}`;

  let selectedSet = $derived(new Set(selected));
  let trimmedQuery = $derived(inputValue.trim());

  let filteredItems: ComboboxItem[] = $derived(
    items.filter((item) => {
      if (multiple && selectedSet.has(item.id)) {
        return false;
      }
      return inputValue.length > 0 ? filterFn(item, inputValue) : true;
    })
  );

  let selectableItems: ComboboxItem[] = $derived(
    filteredItems.filter((item) => item.disabled !== true)
  );

  let exactMatch: ComboboxItem | null = $derived(
    items.find((item) => item.label.toLowerCase() === trimmedQuery.toLowerCase()) ?? null
  );

  let atLimit = $derived(
    multiple && typeof maxSelected === 'number' && selected.length >= maxSelected
  );

  let limitText = $derived(
    maxSelectedText ??
      (typeof maxSelected === 'number'
        ? `You can select up to ${maxSelected}.`
        : 'Selection limit reached.')
  );

  let showCreate = $derived(
    allowCreate &&
      !atLimit &&
      trimmedQuery !== '' &&
      exactMatch === null &&
      !(multiple && selectedSet.has(trimmedQuery))
  );

  // Navigable rows: selectable options (hidden at the limit) → create → action.
  let navItemCount = $derived(atLimit ? 0 : selectableItems.length);
  let createNavIndex = $derived(showCreate ? navItemCount : -1);
  let actionNavIndex = $derived(action ? navItemCount + (showCreate ? 1 : 0) : -1);
  let navCount = $derived(navItemCount + (showCreate ? 1 : 0) + (action ? 1 : 0));

  let highlightedOptionId: string | null = $derived(
    highlightedIndex >= 0 ? `${listboxId}-option-${highlightedIndex}` : null
  );

  const labelOf = (id: string): string => items.find((item) => item.id === id)?.label ?? id;

  function openDropdown() {
    if (disabled || open) {
      return;
    }
    open = true;
    highlightedIndex = -1;
    onopen?.();
  }

  function closeDropdown() {
    if (!open) {
      return;
    }
    open = false;
    highlightedIndex = -1;
    onclose?.();
  }

  function emitChange(): void {
    onchange?.([...selected]);
  }

  function addValue(id: string): void {
    if (atLimit || selectedSet.has(id)) {
      return;
    }
    selected = [...selected, id];
    inputValue = '';
    highlightedIndex = -1;
    onadd?.(id);
    emitChange();
    focusInput();
  }

  function removeValue(id: string): void {
    if (!selectedSet.has(id)) {
      return;
    }
    selected = selected.filter((current) => current !== id);
    onremove?.(id);
    emitChange();
  }

  function selectItem(item: ComboboxItem) {
    if (item.disabled === true) {
      return;
    }
    onselect?.(item);
    if (multiple) {
      addValue(item.id);
      return;
    }
    value = item.id;
    inputValue = item.label;
    closeDropdown();
  }

  function create(): void {
    const created = trimmedQuery;
    if (created === '') {
      return;
    }
    oncreate?.(created);
    if (multiple) {
      addValue(created);
      return;
    }
    value = created;
    inputValue = created;
    closeDropdown();
  }

  function runAction(): void {
    action?.onClick();
    if (!action?.keepOpen) {
      closeDropdown();
    }
  }

  async function moveHighlight(delta: number): Promise<void> {
    if (navCount === 0) {
      return;
    }
    let next = highlightedIndex + delta;
    if (next < 0) {
      next = navCount - 1;
    } else if (next >= navCount) {
      next = 0;
    }
    highlightedIndex = next;
    await tick();
    if (containerEl !== null) {
      const el = containerEl.querySelector('.combobox-option.highlighted');
      if (el instanceof HTMLElement && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function selectHighlighted() {
    if (highlightedIndex < 0 || highlightedIndex >= navCount) {
      return;
    }
    if (highlightedIndex < navItemCount) {
      const item = selectableItems.at(highlightedIndex);
      if (item) {
        selectItem(item);
      }
    } else if (highlightedIndex === createNavIndex) {
      create();
    } else if (highlightedIndex === actionNavIndex) {
      runAction();
    }
  }

  function getFilteredSelectableIndex(item: ComboboxItem): number {
    let selectableIdx = 0;
    for (let i = 0; i < filteredItems.length; i++) {
      if (filteredItems[i] === item) {
        return filteredItems[i].disabled === true ? -1 : selectableIdx;
      }
      if (filteredItems[i].disabled !== true) {
        selectableIdx++;
      }
    }
    return -1;
  }

  function handleInput(val: string, event: Event) {
    inputRevision += 1;
    if (!multiple && value !== '' && val !== labelOf(value)) {
      // An edited query is no longer the previously committed item.
      value = '';
    }
    inputValue = val;
    oninput?.(val);
    resolveDeprecatedProp(
      'Combobox',
      'inputEventProperties.onInput',
      'inputEventProperties.oninput',
      inputEventProperties?.onInput,
      inputEventProperties?.oninput
    )?.(val, event);
    if (!open) {
      openDropdown();
    }
    highlightedIndex = -1;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (disabled) {
      return;
    }
    onkeydown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) {
          openDropdown();
        } else {
          moveHighlight(1);
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (open) {
          moveHighlight(-1);
        }
        break;
      case 'Enter':
        if (open && highlightedIndex >= 0) {
          event.preventDefault();
          selectHighlighted();
        } else if (exactMatch && !(multiple && selectedSet.has(exactMatch.id))) {
          event.preventDefault();
          selectItem(exactMatch);
        } else if (showCreate) {
          event.preventDefault();
          create();
        }
        break;
      case 'Backspace':
        if (multiple && inputValue === '' && selected.length > 0) {
          removeValue(selected[selected.length - 1]);
        }
        break;
      case 'Tab':
        if (open) {
          closeDropdown();
        }
        break;
    }
  }

  function handleFocus(event: FocusEvent) {
    openDropdown();
    onfocus?.(event);
    resolveDeprecatedProp(
      'Combobox',
      'inputEventProperties.onFocus',
      'inputEventProperties.onfocus',
      inputEventProperties?.onFocus,
      inputEventProperties?.onfocus
    )?.(event);
  }

  function handleBlur(event: FocusEvent) {
    onblur?.(event);
    resolveDeprecatedProp(
      'Combobox',
      'inputEventProperties.onBlur',
      'inputEventProperties.onblur',
      inputEventProperties?.onBlur,
      inputEventProperties?.onblur
    )?.(event);
  }

  function handleControlClick() {
    if (multiple && !disabled) {
      focusInput();
      openDropdown();
    }
  }

  // Registered for exactly the dropdown's open span (the `{#if open && !disabled}`
  // block below), same as Menu's dismissalAction, so this dropdown only answers
  // Escape/outside-press while it is the topmost dismissible surface -- a combobox
  // opened inside a Modal, Sheet, Menu, ContextMenu or CommandMenu no longer closes
  // the layer behind it. Unlike Select's dropdown, this one is never portaled --
  // it is always a DOM descendant of containerEl -- so containerEl alone is enough
  // for the module's own inside/outside test; no second hit-test is needed here.
  function dismissalAction(_node: HTMLDivElement) {
    const release = registerDismissible({
      element: () => containerEl,
      onOutside: closeDropdown,
      onEscape: closeDropdown
    });
    return { destroy: release };
  }
</script>

{#snippet selectionError()}
  <FieldMessage
    id={field.errorId}
    text={displayedError}
    testId={typeof testId === 'string' ? `${testId}-error-message` : null}
    alert
  />
{/snippet}

<div
  class="combobox {classes ?? ''}"
  class:disabled
  bind:this={containerEl}
  role={describedGroup ? 'group' : null}
  aria-label={describedGroup ? inputName : null}
  aria-describedby={field.describedBy}
  aria-invalid={field.ariaInvalid}
  data-pw={testId}
  testID={testId}
>
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="combobox-input-wrapper" class:multiple onclick={handleControlClick}>
    {#if typeof inputPrefix === 'function'}
      <div class="combobox-input-prefix">{@render inputPrefix()}</div>
    {/if}
    {#if multiple}
      {#each selected as id (id)}
        {#if typeof pillSnippet === 'function'}
          {@render pillSnippet(id, () => !disabled && removeValue(id), disabled)}
        {:else}
          <Pill
            text={labelOf(id)}
            dismissible
            dismissLabel={`Remove ${labelOf(id)}${inputName ? ` from ${inputName}` : ''}`}
            {disabled}
            ondismiss={() => removeValue(id)}
          />
        {/if}
      {/each}
    {/if}
    {#if requireSelection}
      <select
        bind:this={formSelect}
        class="combobox-selection-control"
        {name}
        {disabled}
        required
        multiple
        tabindex={-1}
        aria-hidden="true"
        onfocus={focusAfterValidation}
        oninvalid={() => (validationAttempted = true)}
      >
        {#each initialIds as id (id)}
          <option value={id} selected></option>
        {/each}
        {#each committedIds as id (id)}
          <option value={id} data-current></option>
        {/each}
      </select>
    {/if}
    <div class="combobox-input">
      <Input
        {...inputProperties}
        nativeAttrs={selectionInputAttrs}
        bind:value={inputValue}
        bind:this={inputRef}
        placeholder={multiple && selected.length > 0 ? '' : placeholder}
        ariaLabel={inputName}
        name={requireSelection ? '' : name}
        disable={disabled}
        autoComplete="off"
        actionInput={true}
        testId={typeof testId === 'string' ? `${testId}-input` : ''}
        role="combobox"
        ariaExpanded={open}
        ariaAutocomplete="list"
        ariaControls={open ? listboxId : null}
        ariaActivedescendant={highlightedOptionId ?? null}
        oninput={handleInput}
        onkeydown={handleKeydown}
        onfocus={handleFocus}
        onblur={handleBlur}
      />
    </div>
    {#if typeof inputSuffix === 'function'}
      <div class="combobox-input-suffix">{@render inputSuffix()}</div>
    {/if}
  </div>

  {#if missingSelection && field.showsError}
    {@render selectionError()}
  {/if}

  {#if open && !disabled}
    <!-- tabindex="-1": Firefox gives keyboard focus to a scroll container that holds no
         tabbable child, and these options are all tabindex="-1". Tab from the open input
         then landed on the listbox, and the focus was lost when the Tab handler closed it. -->
    <div
      class="combobox-dropdown"
      role="listbox"
      id={listboxId}
      aria-label={ariaLabel ?? inputName}
      tabindex="-1"
      use:dismissalAction
    >
      {#if typeof dropdownHeader === 'function'}
        <div class="combobox-dropdown-header">{@render dropdownHeader()}</div>
      {/if}

      {#if atLimit}
        <div class="combobox-limit" role="alert">{limitText}</div>
      {:else if filteredItems.length === 0 && !showCreate && !action}
        {#if typeof emptySnippet === 'function'}
          {@render emptySnippet()}
        {:else}
          <div class="combobox-empty">{noResultsText}</div>
        {/if}
      {:else}
        {#each filteredItems as item, _index (item.id)}
          {@const selectableIndex = getFilteredSelectableIndex(item)}
          {@const isHighlighted = item.disabled !== true && selectableIndex === highlightedIndex}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <div
            class="combobox-option"
            class:highlighted={isHighlighted}
            class:selected={!multiple && item.id === value}
            class:combobox-option-disabled={item.disabled === true}
            role="option"
            id={`${listboxId}-option-${selectableIndex}`}
            aria-selected={!multiple && item.id === value}
            aria-disabled={item.disabled === true ? 'true' : null}
            tabindex="-1"
            onclick={() => selectItem(item)}
            onmouseenter={() => {
              if (item.disabled !== true) {
                highlightedIndex = selectableIndex;
              }
            }}
            data-pw={typeof testId === 'string' ? `${testId}-option-${item.id}` : null}
            testID={typeof testId === 'string' ? `${testId}-option-${item.id}` : null}
          >
            {#if typeof itemSnippet === 'function'}
              {@render itemSnippet(item, isHighlighted)}
            {:else}
              {item.label}
            {/if}
          </div>
        {/each}
      {/if}

      {#if showCreate}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="combobox-option combobox-create"
          class:highlighted={highlightedIndex === createNavIndex}
          class:with-divider={navItemCount > 0}
          role="option"
          id={`${listboxId}-option-${createNavIndex}`}
          aria-selected="false"
          tabindex="-1"
          onclick={() => create()}
          onmouseenter={() => (highlightedIndex = createNavIndex)}
          data-pw={typeof testId === 'string' ? `${testId}-create` : null}
          testID={typeof testId === 'string' ? `${testId}-create` : null}
        >
          <span class="combobox-create-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="14" height="14" fill="none">
              <path
                d="M10 4v12M4 10h12"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
              />
            </svg>
          </span>
          {createLabel(trimmedQuery)}
        </div>
      {/if}

      {#if action}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="combobox-option combobox-action"
          class:highlighted={highlightedIndex === actionNavIndex}
          class:with-divider={navItemCount > 0 || showCreate}
          role="option"
          id={`${listboxId}-option-${actionNavIndex}`}
          aria-selected="false"
          tabindex="-1"
          onclick={() => runAction()}
          onmouseenter={() => (highlightedIndex = actionNavIndex)}
          data-pw={typeof testId === 'string' ? `${testId}-action` : null}
          testID={typeof testId === 'string' ? `${testId}-action` : null}
        >
          {#if typeof actionIcon === 'function'}
            <span class="combobox-action-icon" aria-hidden="true">{@render actionIcon()}</span>
          {/if}
          {action.label}
        </div>
      {/if}

      {#if typeof dropdownFooter === 'function'}
        <div class="combobox-dropdown-footer">{@render dropdownFooter()}</div>
      {/if}
    </div>
  {/if}
</div>

{#if !missingSelection && field.showsError}
  {@render selectionError()}
{/if}
{#if field.showsInfo}
  <FieldMessage
    id={field.infoId}
    text={infoMessage}
    testId={typeof testId === 'string' ? `${testId}-info-message` : null}
  />
{/if}

<style>
  .combobox-selection-control {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }

  .combobox {
    position: relative;
    width: var(--combobox-width, 100%);
    font-family: var(--combobox-font-family, inherit);
    font-size: var(--combobox-font-size, 14px);
    color: var(--combobox-color, #333333);
  }

  .combobox.disabled {
    opacity: var(--combobox-disabled-opacity, 0.5);
    cursor: var(--combobox-disabled-cursor, not-allowed);
    pointer-events: none;
  }

  .combobox-input-wrapper {
    display: flex;
    align-items: center;
    background: var(--combobox-input-background, #ffffff);
    border: var(--combobox-input-border, 1px solid #cccccc);
    border-radius: var(--combobox-input-border-radius, var(--radius, 4px));
    transition: var(
      --combobox-input-transition,
      border-color
        var(
          --combobox-input-transition-duration,
          var(--duration-quick, var(--motion-duration, 0.15s))
        )
        var(--combobox-input-transition-easing, var(--motion-easing, ease)),
      box-shadow
        var(
          --combobox-input-transition-duration,
          var(--duration-quick, var(--motion-duration, 0.15s))
        )
        var(--combobox-input-transition-easing, var(--motion-easing, ease))
    );
  }

  /* Multi-select control: pills wrap above the typeahead input. */
  .combobox-input-wrapper.multiple {
    flex-wrap: wrap;
    gap: var(--combobox-pill-gap, 4px);
    padding: var(--combobox-multiple-padding, 4px 6px);
    cursor: text;
  }

  .combobox-input-wrapper:hover {
    border-color: var(--combobox-input-hover-border-color, #999999);
  }

  .combobox-input-wrapper:focus-within {
    border-color: var(--combobox-input-focus-border-color, #2563eb);
    box-shadow: var(--combobox-input-focus-shadow, 0 0 0 2px rgba(37, 99, 235, 0.2));
  }

  .combobox-input-prefix {
    display: flex;
    align-items: center;
    padding-left: var(--combobox-input-prefix-padding, 8px);
    flex-shrink: 0;
  }

  .combobox-input-suffix {
    display: flex;
    align-items: center;
    padding-right: var(--combobox-input-suffix-padding, 8px);
    flex-shrink: 0;
  }

  .combobox-input {
    flex: 1;
    min-width: 0;
    --input-border: none;
    --input-focus-border: none;
    --input-box-shadow: none;
    --input-margin: 0;
    --input-width: 100%;
    --input-padding: var(--combobox-input-padding, 8px 12px);
    --input-background: transparent;
    --input-font-size: inherit;
    --input-font-family: inherit;
    --input-font-weight: inherit;
    --input-text-color: inherit;
    --input-radius: 0;
  }

  .combobox-input-wrapper.multiple .combobox-input {
    flex: 1 1 60px;
    min-width: 60px;
    --input-padding: var(--combobox-multiple-input-padding, 2px 4px);
  }

  .combobox-input::placeholder {
    color: var(--combobox-placeholder-color, #999999);
  }

  .combobox-dropdown {
    position: absolute;
    top: var(--combobox-dropdown-top, 100%);
    left: var(--combobox-dropdown-left, 0);
    right: var(--combobox-dropdown-right, 0);
    margin-top: var(--combobox-dropdown-gap, 4px);
    background: var(--combobox-dropdown-background, #ffffff);
    border: var(--combobox-dropdown-border, 1px solid #cccccc);
    border-radius: var(--combobox-dropdown-border-radius, var(--radius, 4px));
    box-shadow: var(--combobox-dropdown-shadow, 0 4px 12px rgba(0, 0, 0, 0.1));
    max-height: var(--combobox-dropdown-max-height, 200px);
    overflow-y: auto;
    z-index: var(--combobox-dropdown-z-index, 10);
    padding: var(--combobox-dropdown-padding, 0);
  }

  .combobox-option {
    display: flex;
    align-items: center;
    gap: var(--combobox-option-gap, 8px);
    padding: var(--combobox-option-padding, 8px 12px);
    color: var(--combobox-option-color, #333333);
    font-size: var(--combobox-option-font-size, inherit);
    font-weight: var(--combobox-option-font-weight, inherit);
    cursor: pointer;
    transition: background var(--combobox-option-transition-duration, var(--motion-duration, 0.1s))
      var(--combobox-option-transition-easing, var(--motion-easing, ease));
  }

  .combobox-option:hover,
  .combobox-option.highlighted {
    background: var(--combobox-option-hover-background, #f0f0f0);
    color: var(--combobox-option-hover-color, var(--combobox-option-color, #333333));
  }

  .combobox-option.selected {
    background: var(--combobox-option-selected-background, #e8f0fe);
    color: var(--combobox-option-selected-color, var(--combobox-option-color, #333333));
    font-weight: var(
      --combobox-option-selected-font-weight,
      var(--combobox-option-font-weight, inherit)
    );
  }

  .combobox-option.selected.highlighted {
    background: var(
      --combobox-option-selected-hover-background,
      var(--combobox-option-selected-background, #e8f0fe)
    );
  }

  .combobox-option-disabled {
    opacity: var(--combobox-option-disabled-opacity, 0.4);
    cursor: var(--combobox-option-disabled-cursor, not-allowed);
    pointer-events: none;
  }

  .combobox-create {
    color: var(--combobox-create-color, #2563eb);
  }

  .combobox-action {
    color: var(--combobox-action-color, #374151);
  }

  .combobox-option.with-divider {
    border-top: var(--combobox-divider, 1px solid #e5e7eb);
  }

  .combobox-create-icon,
  .combobox-action-icon {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  .combobox-action-icon :global(svg) {
    width: 14px;
    height: 14px;
  }

  .combobox-limit {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: var(--combobox-limit-padding, 8px 12px);
    font-size: var(--combobox-limit-font-size, 13px);
    font-weight: 500;
    color: var(--combobox-limit-color, #b45309);
    background: var(--combobox-limit-background, #fffbeb);
  }

  .combobox-dropdown-header {
    border-bottom: var(--combobox-dropdown-header-border, none);
    padding: var(--combobox-dropdown-header-padding, 0);
  }

  .combobox-dropdown-footer {
    border-top: var(--combobox-dropdown-footer-border, none);
    padding: var(--combobox-dropdown-footer-padding, 0);
  }

  .combobox-empty {
    padding: var(--combobox-empty-padding, 8px 12px);
    color: var(--combobox-empty-color, #999999);
    font-style: var(--combobox-empty-font-style, italic);
  }
</style>
