<script lang="ts">
  import FieldMessage from '../_field/FieldMessage.svelte';
  import {
    viewportPortalPosition,
    viewportPortalTarget,
    watchViewport
  } from '../_interaction/viewport';
  import { eventHitsInside, registerDismissible } from '../_interaction/dismissal';
  import { getActiveElement } from '../_interaction/focus';
  import { watchFieldsetDisabled } from '../_field/fieldset-disabled';
  import { describeField } from '../_field/description';
  import { watchSettledFormReset } from '../_field/form-reset';
  import { onMount, tick, untrack } from 'svelte';
  import type { SelectItem, SelectPlacement, SelectProperties } from './properties';
  import Pill from '#lib/Pill/Pill.svelte';
  import Img from '#lib/Img/Img.svelte';
  import { computeSelectDropdownPosition } from './dropdownPosition';
  import chevronDownSvg from '#lib/assets/chevron-down.svg?raw';
  import checkmarkSvg from '#lib/assets/checkmark.svg?raw';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    native = false,
    children,
    required = false,
    id,
    nativeAttrs,
    element = $bindable(),
    items: rawItems,
    value = $bindable([]),
    multiple = false,
    searchable = false,
    searchPosition = 'trigger',
    placeholder = '',
    ariaLabel,
    ariaLabelledby,
    disabled: explicitlyDisabled = false,
    error = false,
    errorMessage,
    clearable = false,
    onclear,
    bottomContent,
    optionIndicator,
    showSelectAll = false,
    selectAllLabel = 'Select all',
    showSelectedTick = false,
    triggerSummary,
    triggerPrefix,
    testId,
    itemTestId,
    onchange: onchangeProp,
    onChange: onChangeLegacy,
    onopen: onopenProp,
    onOpen: onOpenLegacy,
    onclose: oncloseProp,
    onClose: onCloseLegacy,
    classes,
    open = $bindable(false),
    dropdownAlign = 'left',
    placement,
    hierarchy = 'default',
    leftIcon,
    leftIconTestId,
    usePortal = false,
    name
  }: SelectProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onchange = $derived(
    resolveDeprecatedProp('Select', 'onChange', 'onchange', onChangeLegacy, onchangeProp)
  );
  const onopen = $derived(
    resolveDeprecatedProp('Select', 'onOpen', 'onopen', onOpenLegacy, onopenProp)
  );
  const onclose = $derived(
    resolveDeprecatedProp('Select', 'onClose', 'onclose', onCloseLegacy, oncloseProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onchange, onopen, onclose);
  });

  function normalizeItems(source: SelectItem[] | string[]): SelectItem[] {
    return source.map((entry) => (typeof entry === 'string' ? { id: entry, label: entry } : entry));
  }

  let items: SelectItem[] = $derived(normalizeItems(rawItems));
  let query = $state('');
  let restoringFocus = false;
  let highlightedIndex = $state(-1);
  let containerEl: HTMLDivElement | null = $state(null);
  let searchInputEl: HTMLInputElement | null = $state(null);
  let triggerEl: HTMLDivElement | null = $state(null);
  let dropdownEl: HTMLDivElement | null = $state(null);
  let dropdownWidth = $state(0);
  let dropdownHeight = $state(0);
  // Portal placement reads untracked DOM (trigger rect, viewport size); bump on
  // scroll/resize so the derived style re-runs while the dropdown is open.
  let portalTick = $state(0);
  let portalTheme = $state('');
  const initialValue = untrack(() => [...value]);
  let formSelect: HTMLSelectElement | null = $state(null);
  let validationAttempted = $state(false);
  let fieldsetDisabled = $state(false);
  const disabled = $derived(explicitlyDisabled || (!native && fieldsetDisabled));
  const missingSelection = $derived(
    validationAttempted && required && !disabled && value.length === 0
  );
  const displayedError = $derived(
    error && typeof errorMessage === 'string' && errorMessage.trim().length > 0
      ? errorMessage
      : missingSelection
        ? 'Choose an option to continue.'
        : null
  );

  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const node = containerEl;
    if (node === null) {
      fieldsetDisabled = false;
      return;
    }
    return watchFieldsetDisabled(node, (locked) => {
      fieldsetDisabled = locked;
      if (locked && untrack(() => open)) {
        close();
      }
    });
  });

  // A corrected choice starts a new validation attempt if it is later cleared.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (value.length > 0 || !required) {
      validationAttempted = false;
    }
  });

  // Keep both option sets in the carrier so FormData observes the correct order
  // immediately after native reset, even when the current selection is reordered.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const node = formSelect;
    // Track the selection array as well as replacement of the array itself.
    void [...value];
    if (node === null) {
      return;
    }
    for (const option of node.options) {
      option.selected = option.hasAttribute('data-current');
    }
  });

  // Keep pending native reset reconciliation alive across selection updates.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    const node = formSelect;
    if (node === null) {
      return;
    }
    const root = node.getRootNode();
    const host =
      root instanceof ShadowRoot && root.host.localName === 'sui-select' ? root.host : null;
    const invalid = () => {
      validationAttempted = true;
    };
    host?.addEventListener('invalid', invalid);
    const stop = watchSettledFormReset(
      host ?? node,
      () => [...value],
      (previous) => {
        validationAttempted = false;
        // The form-associated custom element restores its own default.
        if (
          host === null &&
          value.length === previous.length &&
          value.every((id, index) => id === previous.at(index))
        ) {
          value = [...initialValue];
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
        (searchInputEl ?? triggerEl)?.focus();
      }
    });
  }

  // Gap between trigger and portaled panel, matching the --select-dropdown-gap
  // default. The in-flow panel still honours the CSS var via its margin-top.
  const PORTAL_DROPDOWN_GAP = 4;

  /** Viewport padding the `'auto'` placement keeps between the panel and the edges. */
  const AUTO_PLACEMENT_VIEWPORT_MARGIN = 8;

  /* An unset `placement` is the pre-5.0 contract, kept exactly: the in-flow panel
     always opens downward and only the portaled one flips on fit. Setting it opts
     both paths into one resolved corner, which is the whole point of the prop. */
  let placementRequest: SelectPlacement = $derived(
    placement ?? (dropdownAlign === 'right' ? 'bottom-right' : 'bottom-left')
  );
  let placementPinned: boolean = $derived(placement != null && placement !== 'auto');

  /** Corner an `'auto'` measuring pass settled on; null until it has run. */
  let autoResolved: Exclude<SelectPlacement, 'auto'> | null = $state(null);

  /* Derived rather than assigned when the dropdown opens: `open` is bindable and
     documented as something a parent can drive, so the panel can be rendered
     without `openDropdown` ever running. Assigning on the click path left an
     explicitly placed Select rendering at the default corner whenever its parent
     opened it. */
  let resolvedPlacement: Exclude<SelectPlacement, 'auto'> = $derived(
    placementRequest === 'auto' ? (autoResolved ?? 'bottom-left') : placementRequest
  );
  /** True while an `'auto'` open measures the hidden panel -- suppresses paint. */
  let measuringPlacement: boolean = $derived(placementRequest === 'auto' && autoResolved === null);

  /* `$derived.by` rather than `$derived`: a bare expression here is evaluated in
     the declaration's control flow, where TypeScript has `resolvedPlacement`
     still narrowed to its initialiser literal and calls the comparison
     unreachable. The closure resets that narrowing. */
  let placementAlign: 'left' | 'right' = $derived.by(() =>
    resolvedPlacement === 'bottom-right' || resolvedPlacement === 'top-right' ? 'right' : 'left'
  );

  /**
   * Resolves `'auto'` against live geometry, mirroring Menu's pass: the panel is
   * rendered hidden at the default corner first so it has real dimensions, then
   * flips right/up only where the default overflows and the opposite side fits.
   */
  function resolveAutoPlacement(panel: HTMLElement): Exclude<SelectPlacement, 'auto'> {
    if (containerEl === null || typeof window === 'undefined') {
      return 'bottom-left';
    }
    const containerRect = containerEl.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const overflowsRight =
      containerRect.left + panelRect.width > viewportWidth - AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const fitsRightAnchored =
      containerRect.right - panelRect.width >= AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const moreRoomOnLeft = containerRect.right > viewportWidth - containerRect.left;
    const horizontal = overflowsRight && (fitsRightAnchored || moreRoomOnLeft) ? 'right' : 'left';

    const overflowsBottom =
      containerRect.bottom + panelRect.height > viewportHeight - AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const fitsAbove = containerRect.top - panelRect.height >= AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const vertical = overflowsBottom && fitsAbove ? 'top' : 'bottom';

    return `${vertical}-${horizontal}`;
  }

  const instanceId = $props.id();
  const listboxId = `select-listbox-${instanceId}`;

  /* `searchable` alone no longer says where the input goes, so every place
     that used to branch on it now asks which of the two it meant. Filtering
     still keys off `searchable`, since that is true in both placements. */
  const searchInTrigger = $derived(searchable && searchPosition !== 'menu');
  const searchInMenu = $derived(searchable && searchPosition === 'menu');

  const field = $derived(
    describeField(listboxId, { error: displayedError, invalid: error || missingSelection })
  );

  /* The field's name, applied to every element a user can land on: the combobox
     trigger, the text input that replaces its label when the filter lives in the
     trigger (which is the control that actually takes focus there, and would
     otherwise be named only by its placeholder), and the listbox they open.
     Blank strings are dropped rather than emitted, so `aria-label=""` can never
     erase the name an element would otherwise get. The component API gives
     `ariaLabel` priority over `ariaLabelledby`, following Slider's contract. */
  const accessibleName = $derived(
    typeof ariaLabel === 'string' && ariaLabel.trim() !== '' ? ariaLabel : null
  );
  const accessibleLabelledby = $derived(
    accessibleName === null && typeof ariaLabelledby === 'string' && ariaLabelledby.trim() !== ''
      ? ariaLabelledby.trim()
      : null
  );

  /* Nothing selected means nothing to clear, so the control is not rendered at
     all rather than rendered inert -- a disabled × that never enables reads as
     broken. Same for `disabled`, where the whole field is inert already. */
  const showClearButton = $derived(clearable && !disabled && value.length > 0);

  function handleClear(event: MouseEvent): void {
    /* The point of a trigger-level clear is that it does NOT open the menu.
       The trigger's own click handler sits on the ancestor, so without this
       the click would clear and then immediately open. */
    event.stopPropagation();
    if (value.length === 0) {
      return;
    }
    value = [];
    onchange?.(value);
    onclear?.();
    if (searchable && searchInputEl !== null) {
      restoringFocus = true;
      searchInputEl.focus();
      restoringFocus = false;
    } else {
      triggerEl?.focus();
    }
  }

  function getLabel(id: string): string {
    const found = items.find((item) => item.id === id);
    return typeof found === 'object' ? found.label : id;
  }

  let filteredItems: SelectItem[] = $derived(
    searchable && query.length > 0
      ? items.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
      : items
  );

  type SelectRow = { kind: 'select-all' } | { kind: 'item'; item: SelectItem };

  let selectAllVisible: boolean = $derived(multiple && showSelectAll && filteredItems.length > 0);

  let selectedFilteredCount: number = $derived(
    filteredItems.filter((item) => value.includes(item.id)).length
  );
  let allFilteredSelected: boolean = $derived(
    filteredItems.length > 0 && selectedFilteredCount === filteredItems.length
  );
  let selectAllIndeterminate: boolean = $derived(
    selectedFilteredCount > 0 && selectedFilteredCount < filteredItems.length
  );

  // Unified, keyboard-navigable row list: the optional "select all" row shares the same
  // highlightedIndex space as the options, so arrow-key navigation needs no special casing.
  let optionRows: SelectRow[] = $derived(
    selectAllVisible
      ? [
          { kind: 'select-all' },
          ...filteredItems.map((item): SelectRow => ({ kind: 'item', item }))
        ]
      : filteredItems.map((item): SelectRow => ({ kind: 'item', item }))
  );

  let displayText = $derived.by(() => {
    const firstId = value.at(0);
    if (typeof firstId !== 'string') {
      return '';
    }
    return getLabel(firstId);
  });

  let triggerText = $derived.by(() => {
    const compact = items.find((item) => item.id === value.at(0))?.displayLabel;
    return typeof compact === 'string' && compact.trim().length > 0 ? compact : displayText;
  });

  // "Status: " before the value in a single-choice, non-searchable trigger; empty otherwise.
  let prefixText = $derived(
    typeof triggerPrefix === 'string' && triggerPrefix.length > 0 ? `${triggerPrefix}: ` : ''
  );

  let highlightedOptionId: string | null = $derived(
    open && !disabled && highlightedIndex >= 0 && highlightedIndex < optionRows.length
      ? `${listboxId}-option-${highlightedIndex}`
      : null
  );

  let searchPlaceholder = $derived(open && displayText.length > 0 ? displayText : placeholder);

  // Keep the portaled panel anchored to its trigger while the page scrolls or
  // resizes. Mirrors the chart-tooltip portal pattern; $effect is the sanctioned
  // reactive escape hatch here for untracked window listeners. Reposition work is
  // coalesced into one animation frame so fast/inertial scrolling can't thrash
  // layout with a getBoundingClientRect on every event.
  // eslint-disable-next-line no-restricted-syntax
  $effect(() => {
    if (!open || typeof window === 'undefined') {
      return;
    }
    return watchViewport(() => {
      portalTick += 1;
    });
  });

  /**
   * Svelte action: relocates the dropdown out to its root when usePortal is set,
   * so a position:fixed panel is never clipped by an overflow/scroll ancestor
   * (e.g. a table cell). No-op otherwise; `use:` actions never run during SSR.
   */
  const portalToRoot = (node: HTMLElement) => {
    if (!usePortal) {
      return;
    }
    const owner = containerEl ?? node.parentElement;
    const widthProperties = new Set([
      '--select-dropdown-width',
      '--select-dropdown-min-width',
      '--select-dropdown-max-width'
    ]);
    const refreshTheme = () => {
      if (!owner) {
        return;
      }
      const style = getComputedStyle(owner);
      const declarations: string[] = [];
      const triggerWidth =
        triggerEl?.getBoundingClientRect().width ?? owner.getBoundingClientRect().width;
      for (let index = 0; index < style.length; index++) {
        const property = style.item(index);
        if (property.startsWith('--select-')) {
          const value = style.getPropertyValue(property);
          // Percentages meant the select's containing block before portal adoption.
          // Resolve those widths against its trigger, never the viewport/body.
          const resolved = widthProperties.has(property)
            ? value.replace(
                /([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)%/gi,
                (_match, percentage: string) => `${(Number(percentage) * triggerWidth) / 100}px`
              )
            : value;
          declarations.push(`${property}:${resolved};`);
        }
      }
      declarations.push(
        `font-family:${style.fontFamily};font-size:${style.fontSize};font-weight:${style.fontWeight};line-height:${style.lineHeight};letter-spacing:${style.letterSpacing};color:${style.color};direction:${style.direction};text-align:${style.textAlign};`
      );
      portalTheme = declarations.join('');
    };
    refreshTheme();
    const observer = new MutationObserver(refreshTheme);
    let ancestor: Element | null = owner;
    while (ancestor) {
      observer.observe(ancestor, {
        attributes: true,
        attributeFilter: ['class', 'style', 'theme', 'data-theme', 'dir']
      });
      const root = ancestor.getRootNode();
      ancestor = ancestor.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    }
    window.addEventListener('resize', refreshTheme);
    viewportPortalTarget(node, true).appendChild(node);
    return {
      destroy: () => {
        observer.disconnect();
        window.removeEventListener('resize', refreshTheme);
        portalTheme = '';
        node.remove();
      }
    };
  };

  let portalPlacement = $derived.by(() => {
    if (!usePortal || !open || triggerEl === null) {
      return null;
    }
    void portalTick;
    const rect = triggerEl.getBoundingClientRect();
    const viewport =
      typeof window === 'undefined'
        ? { width: Number.POSITIVE_INFINITY, height: Number.POSITIVE_INFINITY }
        : { width: window.innerWidth, height: window.innerHeight };
    const placement = computeSelectDropdownPosition({
      trigger: {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width
      },
      dropdown: { width: dropdownWidth, height: dropdownHeight },
      matchTriggerWidth: false,
      viewport,
      align: placementAlign,
      /* Unset and explicit 'auto' placements keep the fit-based flip and viewport
         clamp; only a caller-pinned corner overrides the vertical fit. */
      vertical: placementPinned
        ? resolvedPlacement === 'top-left' || resolvedPlacement === 'top-right'
          ? 'top'
          : 'bottom'
        : 'auto',
      gap: PORTAL_DROPDOWN_GAP
    });
    return placement;
  });

  const dropdownBorderWidth = $derived.by(() => {
    void dropdownWidth;
    void portalTheme;
    if (dropdownEl === null) {
      return 0;
    }
    const style = getComputedStyle(dropdownEl);
    return Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.borderRightWidth);
  });

  let portalStyle: string = $derived.by(() => {
    const placement = portalPlacement;
    if (placement === null || triggerEl === null) {
      return '';
    }
    const fixed = viewportPortalPosition(
      viewportPortalTarget(triggerEl, true),
      placement.left,
      placement.top
    );
    const transform =
      fixed.transform === '' ? '' : `transform-origin:0 0;transform:${fixed.transform};`;
    const maxWidth = Math.max(0, document.documentElement.clientWidth - 16 - dropdownBorderWidth);
    const minimumRule = `min-width:max(min(${placement.minWidth}px,${maxWidth}px),var(--select-dropdown-min-width,0px));`;
    return `top:${fixed.top}px;left:${fixed.left}px;${transform}--_select-available-width:${maxWidth}px;${minimumRule}${portalTheme}`;
  });

  const inlineStyle = $derived.by(() => {
    if (usePortal || !open || containerEl === null || typeof window === 'undefined') {
      return '';
    }
    void portalTick;
    const rect = containerEl.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const margin = AUTO_PLACEMENT_VIEWPORT_MARGIN;
    const fitsEitherSide = placement == null || measuringPlacement;
    const available = fitsEitherSide
      ? viewportWidth - margin * 2
      : placementAlign === 'right'
        ? rect.right - margin
        : viewportWidth - rect.left - margin;
    const maxWidth = Math.max(0, available - dropdownBorderWidth);
    const minWidth = Math.max(
      0,
      rect.width - (placementAlign === 'left' ? dropdownBorderWidth : 0)
    );
    let style = `--_select-available-width:${maxWidth}px;--_select-trigger-min-width:${Math.min(minWidth, maxWidth)}px;`;
    if (placement == null && dropdownWidth > 0) {
      const anchor = placementAlign === 'right' ? rect.right - dropdownWidth : rect.left;
      const left = Math.max(margin, Math.min(anchor, viewportWidth - margin - dropdownWidth));
      const shift = placementAlign === 'right' ? anchor - left : left - anchor;
      style += `--_select-dropdown-shift:${shift}px;`;
    }
    return style;
  });

  /* A portaled panel's side comes from the geometry, which still flips on fit
     when `placement` is unset. Reporting the requested corner there would make
     `data-placement` disagree with where the panel actually is -- the exact
     thing the attribute exists to tell a consumer. */
  let effectivePlacement: Exclude<SelectPlacement, 'auto'> = $derived.by(() => {
    const placement = portalPlacement;
    if (placement === null) {
      return resolvedPlacement;
    }
    if (placement.flippedUp) {
      return placementAlign === 'right' ? 'top-right' : 'top-left';
    }
    return placementAlign === 'right' ? 'bottom-right' : 'bottom-left';
  });

  /**
   * Svelte action on the panel itself: `openDropdown` is not the only way the
   * panel appears, so the `'auto'` measuring pass is driven by the panel's own
   * lifecycle rather than by the open handler. Resetting on destroy is what
   * makes a reopen re-measure against the trigger's current position.
   */
  const resolveAutoPlacementOnMount = (node: HTMLElement) => {
    if (placementRequest === 'auto') {
      void tick().then(() => {
        autoResolved = resolveAutoPlacement(node);
      });
    }
    return {
      destroy: () => {
        autoResolved = null;
      }
    };
  };

  async function openDropdown(): Promise<void> {
    if (disabled || open) {
      return;
    }
    open = true;
    onopen?.();
    highlightedIndex = -1;
    query = '';
    if (searchInTrigger) {
      await tick();
      if (searchInputEl !== null) {
        searchInputEl.focus();
      }
    }
  }

  function close(): void {
    typeahead = '';
    typedAt = 0;
    open = false;
    onclose?.();
    query = '';
    highlightedIndex = -1;
  }

  function selectItem(id: string): void {
    if (disabled) {
      return;
    }
    if (items.find((item) => item.id === id)?.disabled === true) {
      return;
    }
    if (multiple) {
      value = value.includes(id) ? value.filter((v) => v !== id) : [...value, id];
    } else {
      value = [id];
      close();
      // Focus was in the menu's own search box, which is now gone; without
      // this it falls back to <body> and the keyboard user loses their place.
      if (searchInMenu) {
        triggerEl?.focus();
      }
    }
    onchange?.(value);
  }

  function removeItem(id: string): void {
    if (disabled) {
      return;
    }
    value = value.filter((v) => v !== id);
    onchange?.(value);
  }

  function toggleSelectAll(): void {
    if (disabled) {
      return;
    }
    if (allFilteredSelected) {
      value = value.filter((id) => !filteredItems.some((item) => item.id === id));
    } else {
      value = [...new Set([...value, ...filteredItems.map((item) => item.id)])];
    }
    onchange?.(value);
  }

  function selectHighlighted(): void {
    if (highlightedIndex < 0 || highlightedIndex >= optionRows.length) {
      return;
    }
    const row = optionRows.at(highlightedIndex);
    if (typeof row !== 'object' || row === null) {
      return;
    }
    if (row.kind === 'select-all') {
      toggleSelectAll();
    } else {
      selectItem(row.item.id);
    }
  }

  async function moveHighlight(delta: number): Promise<void> {
    const next = highlightedIndex + delta;
    const inBounds = next >= 0 && next < optionRows.length;
    // Off either end, wrap to the opposite edge instead of stopping -- landing
    // on the nearest selectable row there the same way moveHighlightToEdge
    // does for Home/End, rather than the raw first/last row which may be
    // disabled. Wrapping only makes sense once the panel is open and has rows
    // to land on; ArrowUp (unlike ArrowDown) reaches here even while closed,
    // and closed this must stay the plain out-of-bounds no-op it always was.
    const target = inBounds ? next : open ? nearestSelectableEdge(next < 0 ? 'last' : 'first') : -1;
    if (target < 0) {
      return;
    }
    await highlightOption(target);
  }

  async function highlightOption(index: number): Promise<void> {
    highlightedIndex = index;
    await tick();
    const el = dropdownEl?.querySelector('.select-option.highlighted');
    if (el instanceof HTMLElement) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }

  // The select-all row is always selectable; only an item row can opt out via
  // SelectItem.disabled. There is no group-header row kind to skip.
  function isRowSelectable(row: SelectRow): boolean {
    return row.kind === 'select-all' || row.item.disabled !== true;
  }

  function hasModifierKey(event: KeyboardEvent): boolean {
    return event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;
  }

  // The nearest selectable row from an edge, or -1 when nothing in that
  // direction is selectable (including an empty list). Shared by Home/End
  // (moveHighlightToEdge) and arrow-key wraparound (moveHighlight), which both
  // need to land on a real option rather than a disabled row sitting at the
  // very edge of the list.
  function nearestSelectableEdge(edge: 'first' | 'last'): number {
    return edge === 'first'
      ? optionRows.findIndex(isRowSelectable)
      : optionRows.findLastIndex(isRowSelectable);
  }

  /**
   * Home/End: jump the highlight to the first/last selectable row, skipping
   * disabled options the same way arrow-key wraparound does at the ends. A
   * no-op when no row in that direction is selectable, including an empty list.
   */
  async function moveHighlightToEdge(edge: 'first' | 'last'): Promise<void> {
    const target = nearestSelectableEdge(edge);
    if (target < 0) {
      return;
    }
    await highlightOption(target);
  }

  let typeahead = '';
  let typedAt = 0;

  function handleTypeahead(event: KeyboardEvent): void {
    if (
      !open ||
      searchable ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      Array.from(event.key).length !== 1
    ) {
      return;
    }

    const now = Date.now();
    const key = event.key.toLocaleLowerCase();
    const previous = now - typedAt < 500 ? typeahead : '';
    typeahead = previous + key;
    typedAt = now;
    const repeated = Array.from(typeahead).every((character) => character === key);
    const prefix = repeated ? key : typeahead;
    const from = repeated || previous === '' ? highlightedIndex + 1 : Math.max(0, highlightedIndex);

    for (let offset = 0; offset < optionRows.length; offset++) {
      const index = (from + offset) % optionRows.length;
      const row = optionRows.at(index);
      if (
        row?.kind === 'item' &&
        isRowSelectable(row) &&
        row.item.label.toLocaleLowerCase().startsWith(prefix)
      ) {
        event.preventDefault();
        void highlightOption(index);
        return;
      }
    }
  }

  function handleTriggerClick(event: MouseEvent): void {
    if (event.target instanceof HTMLInputElement) {
      if (!open) {
        openDropdown();
      }
      return;
    }
    // Clicks on the search input are handled above (kept open while typing), so a click
    // on the trigger chrome — including the chevron — can toggle even for a multi-select
    // searchable Select. The previous multiple && searchable branch never closed on click.
    if (open) {
      close();
    } else {
      openDropdown();
    }
  }

  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /* Options carry tabindex="-1", so this is the search box plus whatever the
     consumer pinned via bottomContent -- the panel's real tab stops. */
  function menuFocusables(): HTMLElement[] {
    return dropdownEl === null ? [] : [...dropdownEl.querySelectorAll<HTMLElement>(FOCUSABLE)];
  }

  /* Leaving the menu forwards should continue from the trigger, as if the
     panel had never been in the tab order -- which is literally true for a
     portaled one, whose DOM position is the end of <body>. */
  function focusAfterTrigger(trigger: HTMLElement): void {
    if (triggerEl === null || typeof document === 'undefined') {
      return;
    }
    const tabbable = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (element) => element.closest('.select-dropdown') === null
    );
    tabbable.at(tabbable.indexOf(trigger) + 1)?.focus();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (disabled) {
      return;
    }
    switch (event.key) {
      case 'Enter':
        event.preventDefault();
        if (open) {
          selectHighlighted();
        } else {
          openDropdown();
        }
        break;
      case ' ':
        if (!(event.target instanceof HTMLInputElement)) {
          event.preventDefault();
          if (open) {
            selectHighlighted();
          } else {
            openDropdown();
          }
        }
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (open) {
          moveHighlight(1);
        } else {
          openDropdown();
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveHighlight(-1);
        break;
      case 'Home':
        // A caret-bearing text filter input owns Home/End for itself; only the
        // dropdown's own chrome (or a non-searchable trigger) hands them to us.
        if (open && !(event.target instanceof HTMLInputElement) && !hasModifierKey(event)) {
          event.preventDefault();
          moveHighlightToEdge('first');
        }
        break;
      case 'End':
        if (open && !(event.target instanceof HTMLInputElement) && !hasModifierKey(event)) {
          event.preventDefault();
          moveHighlightToEdge('last');
        }
        break;
      case 'Backspace':
        if (multiple && query === '' && value.length > 0) {
          const lastId = value.at(-1);
          if (typeof lastId === 'string') {
            removeItem(lastId);
          }
        }
        break;
      case 'Tab': {
        if (!open) {
          break;
        }
        const menuStops = menuFocusables();
        const trigger = searchInTrigger && searchInputEl !== null ? searchInputEl : triggerEl;
        if (menuStops.length === 0 || trigger === null) {
          // Closing is rendered after this keydown. Firefox otherwise includes
          // the still-present scrollable dropdown in native Tab navigation,
          // then loses focus to body when that temporary target is removed.
          // Exclude the closing panel immediately so native forward and backward
          // navigation keep their real next stop, including across a shadow root.
          if (dropdownEl !== null) {
            dropdownEl.inert = true;
          }
          close();
          break;
        }
        const active = getActiveElement(triggerEl);
        if (event.shiftKey) {
          /* Backwards out of the trigger genuinely leaves the widget; every
             other Shift+Tab walks back through the menu and must not close
             it, or the search box could never be left and re-entered. */
          if (active === trigger) {
            close();
          } else if (active === menuStops[0]) {
            /* The trigger is not the portaled panel's DOM predecessor, so
               native Shift+Tab would land outside the widget entirely. */
            event.preventDefault();
            trigger.focus();
          }
          break;
        }
        if (active === trigger) {
          /* A portaled panel is appended to <body>, so it is not the
             trigger's DOM-order successor and native Tab would skip the whole
             menu. Moving focus explicitly makes the in-flow and portaled
             variants answer Tab identically. */
          event.preventDefault();
          menuStops[0].focus();
          break;
        }
        /* Forward Tab only leaves once there is nothing left to reach: the
           search box is followed by any pinned bottom actions, which were
           unreachable while Tab from the search closed the menu outright. */
        if (active === menuStops.at(-1)) {
          event.preventDefault();
          close();
          focusAfterTrigger(trigger);
        }
        break;
      }
      default:
        handleTypeahead(event);
    }
  }

  /* The panel handler exists for the pinned bottom actions, which have no
     handler of their own. The search box already carries one, and letting its
     bubbled event run a second time here moved the highlight twice per key. */
  function handleMenuKeydown(event: KeyboardEvent): void {
    if (event.key === 'Tab' && event.target !== searchInputEl) {
      handleKeydown(event);
    }
  }

  /* Attached imperatively: the panel is a plain container, and a keydown
     handler written in the template would demand an ARIA role that the
     wrapper around the search box and the listbox must not claim. */
  const menuKeys = (node: HTMLElement) => {
    node.addEventListener('keydown', handleMenuKeydown);
    return { destroy: () => node.removeEventListener('keydown', handleMenuKeydown) };
  };

  function handleSearchInput(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }
    query = event.target.value;
    /* An input event is only a request to open when the field it came from can be
       typed into while the panel is closed -- the in-trigger input, whose typing
       is how a closed Select opens. The in-menu search box exists only while the
       panel is open, so an event arriving from it with `open` already false is
       not the user typing: it is the browser clearing the field as Escape
       dismisses the panel. Firefox does that for an <input type="search"> and
       dispatches the input event synchronously inside the same keydown, before
       Svelte has flushed the close to the DOM -- so honouring it re-opened the
       panel that Escape had just closed (and fired onopen straight after
       onclose), leaving aria-expanded true and the next trigger click toggling
       it shut. Chromium clears after the flush and WebKit does not clear at all,
       which is why only Firefox showed it. */
    if (!open && !searchInMenu) {
      openDropdown();
    }
    highlightedIndex = -1;
  }

  function handleSearchFocus(): void {
    if (!open && !restoringFocus) {
      openDropdown();
    }
  }

  // Registered for exactly the dropdown's open span (the `{#if open && !disabled}`
  // block below), same as Menu's dismissalAction, so this dropdown only answers
  // Escape/outside-press while it is the topmost dismissible surface -- a select
  // opened inside a Modal, Sheet, Menu, ContextMenu or CommandMenu no longer closes
  // the layer behind it, and pressing Escape closes only this dropdown rather than
  // being intercepted by an enclosing layer's own Escape handler.
  function dismissalAction(_node: HTMLDivElement) {
    const release = registerDismissible({
      element: () => containerEl,
      // A portaled dropdown lives outside containerEl, so a click on an option is
      // not contained by it — treat the dropdown node as "inside" too, otherwise a
      // multi-select would close on every pick.
      onOutside: (event) => {
        if (eventHitsInside(dropdownEl, event)) {
          return;
        }
        close();
      },
      onEscape: () => {
        close();
        if (!searchInTrigger && triggerEl !== null) {
          triggerEl.focus();
        }
      }
    });
    return { destroy: release };
  }

  onMount(() => {
    return () => {
      if (open) {
        onclose?.();
      }
    };
  });
</script>

{#snippet nativeOptions()}
  {#if children}
    {@render children()}
  {:else}
    {#if placeholder}
      <option value="" disabled selected={value.length === 0}>{placeholder}</option>
    {/if}
    {#each items as item (item.id)}
      <option value={item.id} disabled={item.disabled} selected={value.includes(item.id)}
        >{item.label}</option
      >
    {/each}
  {/if}
{/snippet}

{#if native}
  {#if multiple}
    <select
      class:select-native={true}
      {...nativeAttrs}
      bind:this={element}
      {id}
      {name}
      multiple
      {required}
      {disabled}
      class={classes ?? ''}
      aria-label={ariaLabel ?? null}
      aria-labelledby={ariaLabelledby ?? null}
      data-pw={testId}
      bind:value={
        () => value,
        (selected) => {
          value = typeof selected === 'string' ? [selected] : selected;
          onchange?.(value);
        }
      }
    >
      {@render nativeOptions()}
    </select>
  {:else}
    <select
      class:select-native={true}
      {...nativeAttrs}
      bind:this={element}
      {id}
      {name}
      {required}
      {disabled}
      class={classes ?? ''}
      aria-label={ariaLabel ?? null}
      aria-labelledby={ariaLabelledby ?? null}
      data-pw={testId}
      bind:value={
        () => value[0] ?? '',
        (selected) => {
          value = typeof selected === 'string' ? [selected] : selected;
          onchange?.(value);
        }
      }
    >
      {@render nativeOptions()}
    </select>
  {/if}
{:else}
  <div
    class="select {classes ?? ''}"
    class:open
    class:disabled
    class:error={error || missingSelection}
    class:ghost={hierarchy === 'ghost'}
    bind:this={containerEl}
    {...typeof testId === 'string' ? { 'data-pw': testId, testID: testId } : {}}
  >
    {#if required || (typeof name === 'string' && name.length > 0)}
      <!-- A multiple carrier keeps one form entry per selected ID for both
           trigger modes and separates native validity from the search text. -->
      <select
        bind:this={formSelect}
        class="select-form-control"
        multiple
        tabindex={-1}
        aria-hidden="true"
        name={typeof name === 'string' && name.length > 0 ? name : null}
        {required}
        {disabled}
        onfocus={focusAfterValidation}
        oninvalid={() => (validationAttempted = true)}
      >
        {#each initialValue as id (id)}
          <option value={id} selected></option>
        {/each}
        {#each value as id (id)}
          <option value={id} data-current></option>
        {/each}
      </select>
    {/if}
    <div class="select-control" class:has-clear={showClearButton}>
      <div
        class="select-trigger"
        bind:this={triggerEl}
        onclick={handleTriggerClick}
        onkeydown={handleKeydown}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open && !disabled ? listboxId : null}
        aria-label={accessibleName}
        aria-labelledby={accessibleLabelledby}
        aria-disabled={disabled ? 'true' : null}
        aria-required={required ? 'true' : null}
        aria-invalid={field.ariaInvalid}
        aria-describedby={field.describedBy}
        {...highlightedOptionId !== null ? { 'aria-activedescendant': highlightedOptionId } : {}}
        tabindex={disabled ? -1 : searchInTrigger ? -1 : 0}
      >
        {#if typeof leftIcon === 'string' && leftIcon.length > 0}
          <Img
            inlineSvg
            src={leftIcon}
            alt=""
            fallback=""
            classes="select-left-icon"
            {...typeof leftIconTestId === 'string' ? { testId: leftIconTestId } : {}}
          />
        {/if}
        {#if multiple}
          {#if typeof triggerSummary === 'function'}
            {@render triggerSummary({ value, items })}
            {#if searchInTrigger}
              <input
                class="select-search"
                type="text"
                value={query}
                oninput={handleSearchInput}
                onfocus={handleSearchFocus}
                bind:this={searchInputEl}
                placeholder={value.length === 0 ? placeholder : ''}
                {disabled}
                aria-label={accessibleName}
                aria-labelledby={accessibleLabelledby}
                aria-required={required ? 'true' : null}
                aria-invalid={field.ariaInvalid}
                aria-describedby={field.describedBy}
                autocomplete="off"
                tabindex={disabled ? -1 : 0}
                data-pw={typeof testId === 'string' ? `${testId}-search` : null}
                testID={typeof testId === 'string' ? `${testId}-search` : null}
              />
            {/if}
          {:else}
            {#each value as id (id)}
              <Pill
                text={getLabel(id)}
                dismissible
                {disabled}
                ondismiss={() => removeItem(id)}
                {...typeof testId === 'string' ? { testId: `${testId}-pill-${id}` } : {}}
              />
            {/each}
            {#if searchInTrigger}
              <input
                class="select-search"
                type="text"
                value={query}
                oninput={handleSearchInput}
                onfocus={handleSearchFocus}
                bind:this={searchInputEl}
                placeholder={value.length === 0 ? placeholder : ''}
                {disabled}
                aria-label={accessibleName}
                aria-labelledby={accessibleLabelledby}
                aria-required={required ? 'true' : null}
                aria-invalid={field.ariaInvalid}
                aria-describedby={field.describedBy}
                autocomplete="off"
                tabindex={disabled ? -1 : 0}
                data-pw={typeof testId === 'string' ? `${testId}-search` : null}
                testID={typeof testId === 'string' ? `${testId}-search` : null}
              />
            {:else if value.length === 0}
              <span class="select-placeholder">{placeholder}</span>
            {/if}
          {/if}
        {:else if searchInTrigger}
          <input
            class="select-search"
            type="text"
            value={open ? query : displayText}
            oninput={handleSearchInput}
            onfocus={handleSearchFocus}
            bind:this={searchInputEl}
            placeholder={searchPlaceholder}
            {disabled}
            aria-label={accessibleName}
            aria-labelledby={accessibleLabelledby}
            aria-required={required ? 'true' : null}
            aria-invalid={field.ariaInvalid}
            aria-describedby={field.describedBy}
            autocomplete="off"
            tabindex={disabled ? -1 : 0}
            data-pw={typeof testId === 'string' ? `${testId}-search` : null}
            testID={typeof testId === 'string' ? `${testId}-search` : null}
          />
        {:else}
          <span
            class={displayText.length > 0 ? 'select-value' : 'select-placeholder'}
            title={triggerText !== displayText ? displayText : void 0}
          >
            {#if displayText.length > 0 && triggerText !== displayText}
              <span aria-hidden="true">{prefixText}{triggerText}</span><span
                class="select-a11y-value">{displayText}</span
              >
            {:else}{prefixText}{displayText.length > 0 ? displayText : placeholder}{/if}
          </span>
        {/if}
        <!-- eslint-disable svelte/no-at-html-tags -->
        <span class="select-arrow">{@html chevronDownSvg}</span>
      </div>
      {#if showClearButton}
        <button
          type="button"
          class="select-clear"
          aria-label="Clear selection"
          onkeydown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.stopPropagation();
            }
          }}
          onclick={handleClear}
          data-pw={typeof testId === 'string' ? `${testId}-clear` : null}
          testID={typeof testId === 'string' ? `${testId}-clear` : null}
        >
          <span aria-hidden="true">×</span>
        </button>
      {/if}
    </div>

    {#if field.showsError}
      <FieldMessage
        id={field.errorId}
        text={displayedError}
        testId={typeof testId === 'string' ? `${testId}-error-message` : null}
        alert
        classes="select-error-message sui-select-field-message"
      />
    {/if}

    {#snippet menuOptions()}
      {#if filteredItems.length === 0}
        <div class="select-empty">No results</div>
      {:else}
        {#each optionRows as row, index (row.kind === 'select-all' ? 'select-all' : row.item.id)}
          {#if row.kind === 'select-all'}
            <div
              class="select-option select-all"
              class:multi={multiple}
              class:selected={allFilteredSelected}
              class:highlighted={index === highlightedIndex}
              role="option"
              id={`${listboxId}-option-${index}`}
              aria-selected={allFilteredSelected}
              aria-label={selectAllIndeterminate
                ? `${selectAllLabel}, ${selectedFilteredCount} of ${filteredItems.length} selected`
                : selectAllLabel}
              tabindex="-1"
              {...typeof testId === 'string'
                ? { 'data-pw': `${testId}-select-all`, testID: `${testId}-select-all` }
                : {}}
              onclick={toggleSelectAll}
              onmouseenter={() => (highlightedIndex = index)}
            >
              {#if typeof optionIndicator === 'function'}
                {@render optionIndicator({
                  checked: allFilteredSelected,
                  indeterminate: selectAllIndeterminate
                })}
              {:else}
                <span
                  class="select-option-indicator"
                  class:checked={allFilteredSelected}
                  class:indeterminate={selectAllIndeterminate}
                  aria-hidden="true"
                  data-checked={allFilteredSelected ? 'true' : 'false'}
                  data-pw={typeof testId === 'string' ? `${testId}-select-all-indicator` : null}
                  testID={typeof testId === 'string' ? `${testId}-select-all-indicator` : null}
                >
                  {#if allFilteredSelected}
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    <span class="select-option-check">{@html checkmarkSvg}</span>
                  {:else if selectAllIndeterminate}
                    <span
                      class="select-option-dash"
                      data-pw={typeof testId === 'string' ? `${testId}-select-all-dash` : null}
                      testID={typeof testId === 'string' ? `${testId}-select-all-dash` : null}
                    ></span>
                  {/if}
                </span>
              {/if}
              {selectAllLabel}
            </div>
          {:else}
            <div
              class="select-option"
              class:multi={multiple}
              class:tickable={showSelectedTick && !multiple}
              class:selected={value.includes(row.item.id)}
              class:highlighted={index === highlightedIndex}
              class:select-option-disabled={row.item.disabled === true}
              role="option"
              id={`${listboxId}-option-${index}`}
              aria-selected={value.includes(row.item.id)}
              aria-disabled={row.item.disabled === true ? 'true' : null}
              tabindex="-1"
              {...typeof row.item.testId === 'string'
                ? { 'data-pw': row.item.testId, testID: row.item.testId }
                : typeof itemTestId === 'string'
                  ? {
                      'data-pw': `${itemTestId}-${row.item.id}`,
                      testID: `${itemTestId}-${row.item.id}`
                    }
                  : typeof testId === 'string'
                    ? { 'data-pw': `${testId}-${row.item.id}`, testID: `${testId}-${row.item.id}` }
                    : {}}
              onclick={() => selectItem(row.item.id)}
              onmouseenter={() => {
                if (row.item.disabled !== true) {
                  highlightedIndex = index;
                }
              }}
            >
              {#if multiple}
                {#if typeof optionIndicator === 'function'}
                  {@render optionIndicator({
                    checked: value.includes(row.item.id),
                    indeterminate: false
                  })}
                {:else}
                  <span
                    class="select-option-indicator"
                    class:checked={value.includes(row.item.id)}
                    aria-hidden="true"
                    data-checked={value.includes(row.item.id) ? 'true' : 'false'}
                    data-pw={typeof testId === 'string'
                      ? `${testId}-option-indicator-${row.item.id}`
                      : null}
                    testID={typeof testId === 'string'
                      ? `${testId}-option-indicator-${row.item.id}`
                      : null}
                  >
                    {#if value.includes(row.item.id)}
                      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                      <span class="select-option-check">{@html checkmarkSvg}</span>
                    {/if}
                  </span>
                {/if}
              {/if}
              {#if typeof row.item.icon === 'string' && row.item.icon.length > 0}
                <Img
                  inlineSvg
                  src={row.item.icon}
                  alt=""
                  fallback=""
                  classes="select-option-icon"
                />
              {/if}
              <span class="select-option-label">{row.item.label}</span>
              {#if showSelectedTick && !multiple && value.includes(row.item.id)}
                <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                <span class="select-option-tick" aria-hidden="true">{@html checkmarkSvg}</span>
              {/if}
            </div>
          {/if}
        {/each}
      {/if}
    {/snippet}

    {#if open && !disabled}
      {#if searchInMenu || typeof bottomContent === 'function'}
        <!-- The panel itself carries no role here: a listbox may only contain
           options, so the search box has to be a SIBLING of the listbox rather
           than a child of it. `aria-controls` on the trigger still points at
           the inner element that actually holds the options. -->
        <div
          class="select-dropdown"
          class:select-dropdown-right={placementAlign === 'right'}
          class:select-dropdown-up={!usePortal &&
            (effectivePlacement === 'top-left' || effectivePlacement === 'top-right')}
          class:select-dropdown-measuring={measuringPlacement}
          class:select-dropdown-portal={usePortal}
          data-placement={effectivePlacement}
          use:resolveAutoPlacementOnMount
          bind:this={dropdownEl}
          bind:clientWidth={dropdownWidth}
          bind:clientHeight={dropdownHeight}
          style={usePortal ? portalStyle : inlineStyle}
          use:menuKeys
          use:portalToRoot
          use:dismissalAction
        >
          {#if searchInMenu}
            <input
              class="select-menu-search"
              type="search"
              value={query}
              oninput={handleSearchInput}
              onkeydown={handleKeydown}
              bind:this={searchInputEl}
              placeholder={placeholder.length > 0 ? placeholder : 'Search'}
              aria-label="Search options"
              aria-controls={listboxId}
              autocomplete="off"
              data-pw={typeof testId === 'string' ? `${testId}-menu-search` : null}
              testID={typeof testId === 'string' ? `${testId}-menu-search` : null}
            />
          {/if}
          <!-- tabindex="-1" because the list scrolls, and a scroll container is
             a tab stop of its own in Chromium -- which swallowed the Tab that
             should reach the pinned bottom actions. The options are navigated
             from the search box via aria-activedescendant, so the list itself
             never needs to hold focus. -->
          <div
            class:select-menu-list={searchInMenu}
            role="listbox"
            id={listboxId}
            aria-label={accessibleName}
            aria-labelledby={accessibleLabelledby}
            aria-multiselectable={multiple}
            tabindex="-1"
          >
            {@render menuOptions()}
          </div>
          {#if typeof bottomContent === 'function'}
            <!-- Outside the listbox: a listbox may only contain options, so
               pinned actions (clear-all, apply) would be invalid children and
               assistive tech would announce them as options. -->
            <div class="select-bottom-content">
              {@render bottomContent()}
            </div>
          {/if}
        </div>
      {:else}
        <div
          class="select-dropdown"
          class:select-dropdown-right={placementAlign === 'right'}
          class:select-dropdown-up={!usePortal &&
            (effectivePlacement === 'top-left' || effectivePlacement === 'top-right')}
          class:select-dropdown-measuring={measuringPlacement}
          class:select-dropdown-portal={usePortal}
          data-placement={effectivePlacement}
          use:resolveAutoPlacementOnMount
          bind:this={dropdownEl}
          bind:clientWidth={dropdownWidth}
          bind:clientHeight={dropdownHeight}
          role="listbox"
          id={listboxId}
          aria-label={accessibleName}
          aria-labelledby={accessibleLabelledby}
          aria-multiselectable={multiple}
          style={usePortal ? portalStyle : inlineStyle}
          use:portalToRoot
          use:dismissalAction
        >
          {@render menuOptions()}
        </div>
      {/if}
    {/if}
  </div>
{/if}

<style>
  .select-a11y-value {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
  .select {
    position: relative;
    width: var(--select-width, 100%);
    font-family: var(--select-font-family, inherit);
    font-size: var(--select-font-size, 14px);
    color: var(--select-color, #333333);
  }

  .select.disabled {
    opacity: var(--select-disabled-opacity, 0.5);
    cursor: var(--select-disabled-cursor, not-allowed);
    pointer-events: none;
  }

  .select-trigger:where(:not(.select-native)) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--select-trigger-gap, 4px);
    min-height: var(--select-trigger-min-height, 40px);
    padding: var(--select-trigger-padding, 8px 12px);
    background: var(--select-trigger-background, #ffffff);
    border: var(--select-trigger-border, 1px solid #cccccc);
    border-radius: var(--select-trigger-border-radius, var(--radius, 4px));
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
    transition: var(
      --select-trigger-transition,
      border-color
        var(
          --select-trigger-transition-duration,
          var(--duration-quick, var(--motion-duration, 0.15s))
        )
        var(--select-trigger-transition-easing, var(--motion-easing, ease)),
      box-shadow
        var(
          --select-trigger-transition-duration,
          var(--duration-quick, var(--motion-duration, 0.15s))
        )
        var(--select-trigger-transition-easing, var(--motion-easing, ease))
    );
  }

  .select-trigger:where(:not(.select-native)) :global(.select-left-icon) {
    --image-width: var(--select-left-icon-size, 16px);
    --image-height: var(--select-left-icon-size, 16px);
    --image-object-fit: contain;

    /* The icon inlines, so a currentColor asset resolves against this. Defaults to
       `inherit` — the trigger's text colour, which is what it already did — so this is
       a hook, not a change. Without it a consumer cannot tint the icon independently
       of the label, and an icon migrated to currentColor is forced to match its label
       exactly, flattening any deliberate muted-icon/strong-label hierarchy. */
    color: var(--select-left-icon-color, inherit);
    flex: none;
  }

  .select-trigger:where(:not(.select-native)):hover:not(
      .disabled .select-trigger:where(:not(.select-native))
    ) {
    border-color: var(--select-trigger-hover-border-color, #999999);
  }

  .select-trigger:where(:not(.select-native)):focus-within,
  .select.open .select-trigger:where(:not(.select-native)) {
    border-color: var(--select-trigger-focus-border-color, #2563eb);
    box-shadow: var(--select-trigger-focus-shadow, 0 0 0 2px rgba(37, 99, 235, 0.2));
  }

  /* Pressed feedback on the trigger. `:active` only, so it lasts exactly as
     long as the pointer is down and never lingers as a stuck state the way a
     class-driven one can. */
  .select:not(.disabled) .select-trigger:where(:not(.select-native)):active {
    background: var(--select-trigger-pressed-background, #ededed);
  }

  /* The error border has to outrank BOTH hover and focus/open, or the field
     stops reading as invalid the moment the user enters it -- which is the one
     moment they most need to see it. Listed after them, at equal or higher
     specificity, rather than reached for with !important. */
  .select.error .select-trigger:where(:not(.select-native)),
  .select.error .select-trigger:where(:not(.select-native)):hover,
  .select.error .select-trigger:where(:not(.select-native)):focus-within,
  .select.error.open .select-trigger:where(:not(.select-native)) {
    border-color: var(--select-trigger-error-border-color, #dc2626);
  }

  .select.error .select-trigger:where(:not(.select-native)):focus-within,
  .select.error.open .select-trigger:where(:not(.select-native)) {
    box-shadow: var(--select-trigger-error-shadow, 0 0 0 2px rgba(220, 38, 38, 0.2));
  }

  :global(.select-error-message.sui-select-field-message) {
    margin-top: var(--select-error-message-margin-top, 4px);
    font-size: var(--select-error-message-font-size, 12px);
    color: var(--select-error-message-color, #dc2626);
  }

  .select-control {
    position: relative;
  }

  .select-control.has-clear .select-trigger:where(:not(.select-native)) {
    padding-inline-end: calc(max(24px, var(--select-clear-size, 18px)) + 36px);
  }

  .select-control.has-clear .select-arrow {
    position: absolute;
    right: 12px;
  }

  .select-clear {
    position: absolute;
    right: 32px;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: max(24px, var(--select-clear-size, 18px));
    height: max(24px, var(--select-clear-size, 18px));
    margin: 0;
    padding: 0;
    border: none;
    border-radius: var(--select-clear-border-radius, var(--radius, 4px));
    background: var(--select-clear-background, transparent);
    color: var(--select-clear-color, #666666);
    font-size: var(--select-clear-font-size, 16px);
    line-height: 1;
    cursor: pointer;
  }

  .select-clear:focus-visible {
    outline: var(--select-clear-focus-outline, 2px solid currentColor);
    outline-offset: 2px;
  }

  .select-clear:hover {
    background: var(--select-clear-hover-background, #ededed);
    color: var(--select-clear-hover-color, #111111);
  }

  .select-clear:active {
    background: var(--select-clear-pressed-background, #e0e0e0);
  }

  .select-value {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: var(--select-value-align, left);
  }

  .select-placeholder {
    flex: 1;
    color: var(--select-placeholder-color, #666666);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: var(--select-value-align, left);
  }

  .select-search {
    flex: 1;
    min-width: 60px;
    border: none;
    outline: none;
    background: transparent;
    font-family: inherit;
    font-size: inherit;
    color: inherit;
    padding: 0;
    cursor: text;
  }

  .select-search::placeholder {
    color: var(--select-placeholder-color, #6b7280);
  }

  .select-arrow {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--select-arrow-size, 16px);
    height: var(--select-arrow-size, 16px);
    color: var(--select-arrow-color, #666666);
    flex-shrink: 0;
    transition: transform
      var(--select-arrow-transition-duration, var(--duration-quick, var(--motion-duration, 0.15s)))
      var(--select-arrow-transition-easing, var(--motion-easing, ease));
  }

  .select.open .select-arrow {
    transform: rotate(180deg);
  }

  .select-arrow :global(svg) {
    width: 100%;
    height: 100%;
  }

  /* Anchors the in-flow panel above the trigger. `margin-top` is what the
     downward panel uses for the gap, so it has to be unset here or the panel
     sits a gap's width too high. */
  .select-dropdown.select-dropdown-up {
    top: auto;
    bottom: 100%;
    margin-top: 0;
    margin-bottom: var(--select-dropdown-gap, 4px);
  }

  /* One-tick measuring pass for placement="auto": the panel needs rendered
     dimensions before the corner is chosen, without a visible flash at the
     wrong corner. */
  .select-dropdown.select-dropdown-measuring {
    visibility: hidden;
  }

  .select-form-control {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
    pointer-events: none;
  }

  .select-dropdown {
    position: absolute;
    top: 100%;
    left: var(--select-dropdown-left, var(--_select-dropdown-shift, 0));
    right: var(--select-dropdown-right, var(--_select-right, unset));
    min-width: var(--select-dropdown-min-width, var(--_select-trigger-min-width, 100%));
    max-width: var(--select-dropdown-max-width, var(--_select-available-width, calc(100vw - 16px)));
    width: var(--select-dropdown-width, max-content);
    margin-top: var(--select-dropdown-gap, 4px);
    background: var(--select-dropdown-background, #ffffff);
    border: var(--select-dropdown-border, 1px solid #cccccc);
    border-radius: var(--select-dropdown-border-radius, var(--radius, 4px));
    box-shadow: var(--select-dropdown-shadow, 0 4px 12px rgba(0, 0, 0, 0.1));
    max-height: var(--select-dropdown-max-height, 200px);
    overflow-y: auto;
    z-index: var(--select-dropdown-z-index, 10);
  }

  /* With the search box inside the panel, the PANEL must stop scrolling and
     the list scroll instead -- otherwise the search box scrolls away as soon
     as the user moves down the results, which is the one control they still
     need. The max-height moves down with the scrolling, so the panel keeps
     growing to fit the search box plus a list of the same height as before. */
  .select-dropdown:has(> .select-menu-list) {
    max-height: none;
    overflow-y: visible;
    display: flex;
    flex-direction: column;
  }

  .select-menu-list {
    max-height: var(--select-dropdown-max-height, 200px);
    overflow-y: auto;
  }

  .select-menu-search::placeholder {
    color: var(--select-placeholder-color, #6b7280);
    opacity: 1;
  }

  .select-menu-search {
    flex: none;
    margin: var(--select-menu-search-margin, 6px);
    padding: var(--select-menu-search-padding, 6px 8px);
    border: var(--select-menu-search-border, 1px solid #cccccc);
    border-radius: var(--select-menu-search-border-radius, var(--radius, 4px));
    background: var(--select-menu-search-background, #ffffff);
    color: var(--select-menu-search-color, inherit);
    font-family: inherit;
    font-size: var(--select-menu-search-font-size, inherit);
    outline: none;
  }

  .select-menu-search:focus-visible {
    border-color: var(--select-menu-search-focus-border-color, #2563eb);
    box-shadow: var(--select-menu-search-focus-shadow, 0 0 0 2px rgba(37, 99, 235, 0.2));
  }

  .select-dropdown-right {
    left: auto;
    --_select-right: var(--_select-dropdown-shift, 0);
  }

  .select-dropdown.select-dropdown-portal {
    /* Portaled to <body>: fixed positioning escapes overflow/scroll ancestors
       (e.g. a table cell). Placement (top/left/width/min-width) is set inline
       from the trigger rect, so neutralise the in-flow anchoring here. */
    position: fixed;
    right: auto;
    margin-top: 0;
    /* In the root stacking context the panel competes with modals/sheets rather
       than painting above same-container siblings, so default it into the
       top-layer band (consumers still override via --select-dropdown-z-index). */
    z-index: var(--select-dropdown-z-index, 1000);
  }

  .select-option {
    overflow-wrap: anywhere;
    padding: var(--select-option-padding, 8px 12px);
    color: var(--select-option-color, #333333);
    font-size: var(--select-option-font-size, inherit);
    cursor: pointer;
    transition: background var(--select-option-transition-duration, var(--motion-duration, 0.1s))
      var(--select-option-transition-easing, var(--motion-easing, ease));
  }

  /* Per-option leading icon (SelectItem.icon). Kept inline + vertically centred so
     it needs no change to the option's display and can't regress icon-less lists. */
  .select-option :global(.select-option-icon) {
    --image-width: var(--select-option-icon-size, 16px);
    --image-height: var(--select-option-icon-size, 16px);
    --image-object-fit: contain;

    color: var(--select-option-icon-color, inherit);
    vertical-align: middle;
    margin-right: var(--select-option-icon-gap, 8px);
  }

  .select-option.multi {
    display: flex;
    align-items: center;
    gap: var(--select-option-gap, 0);
  }

  .select-option:hover,
  .select-option.highlighted {
    background: var(--select-option-hover-background, #f0f0f0);
    color: var(--select-option-hover-color, var(--select-option-color, #333333));
  }

  .select-option.selected {
    background: var(--select-option-selected-background, #e8f0fe);
    color: var(--select-option-selected-color, var(--select-option-color, #333333));
  }

  .select-option-disabled {
    opacity: var(--select-option-disabled-opacity, 0.4);
    cursor: var(--select-option-disabled-cursor, not-allowed);
    pointer-events: none;
  }

  .select-option.selected.highlighted {
    background: var(
      --select-option-selected-hover-background,
      var(--select-option-selected-background, #e8f0fe)
    );
  }

  /* Pressed feedback comes last, and each selector carries enough specificity
     to outrank its non-active counterpart above. An option is always hovered
     when pressed and is often selected too, so a single low-specificity rule
     earlier in the sheet would be correct in isolation and invisible in
     practice -- which is how a pressed state ends up shipping as dead CSS.
     A press on an already-selected row still has to confirm the tap landed. */
  .select-option:active,
  .select-option.selected:active,
  .select-option.selected.highlighted:active {
    background: var(--select-option-pressed-background, #ededed);
  }

  .select-option-indicator {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-sizing: border-box;
    width: var(--select-option-indicator-size, 18px);
    height: var(--select-option-indicator-size, 18px);
    border: var(--select-option-indicator-border, 2px solid #757575);
    border-radius: var(--select-option-indicator-border-radius, var(--radius, 4px));
    background-color: var(--select-option-indicator-background, transparent);
    color: var(--select-option-indicator-color, currentColor);
    transition:
      background-color
        var(
          --select-option-indicator-transition-duration,
          var(--duration-quick, var(--motion-duration, 0.15s))
        )
        var(--select-option-indicator-transition-easing, var(--motion-easing, ease)),
      border-color
        var(
          --select-option-indicator-transition-duration,
          var(--duration-quick, var(--motion-duration, 0.15s))
        )
        var(--select-option-indicator-transition-easing, var(--motion-easing, ease));
  }

  .select-option-indicator.checked {
    background-color: var(--select-option-indicator-checked-background, #2196f3);
    border-color: var(--select-option-indicator-checked-border-color, #2196f3);
  }

  .select-option-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: var(--select-option-indicator-check-size, 12px);
    height: var(--select-option-indicator-check-size, 12px);
    color: var(--select-option-indicator-check-color, #ffffff);
  }

  .select-option-check :global(svg) {
    width: 100%;
    height: 100%;
  }

  .select-option-indicator.indeterminate {
    background-color: var(--select-option-indicator-checked-background, #2196f3);
    border-color: var(--select-option-indicator-checked-border-color, #2196f3);
  }

  .select-option-dash {
    width: var(--select-option-indicator-dash-size, 10px);
    height: var(--select-option-indicator-dash-thickness, 2px);
    border-radius: 1px;
    background-color: var(--select-option-indicator-dash-color, #ffffff);
  }

  .select-option.select-all {
    border-bottom: var(--select-all-border, none);
    font-weight: var(--select-all-font-weight, inherit);
  }

  .select-empty {
    padding: var(--select-empty-padding, 8px 12px);
    color: var(--select-empty-color, #999999);
    font-style: var(--select-empty-font-style, italic);
    font-size: var(--select-empty-font-size, inherit);
  }

  .select-bottom-content {
    border-top: var(--select-bottom-content-border, none);
    padding: var(--select-bottom-content-padding, 8px 12px);
  }

  .select-trigger:where(:not(.select-native)) :global(.pill) {
    --pill-background: var(--select-pill-background, #e0e0e0);
    --pill-color: var(--select-pill-color, #333333);
    --pill-border-radius: var(--select-pill-border-radius, 999px);
    --pill-padding: var(--select-pill-padding, 2px 8px);
    --pill-font-size: var(--select-pill-font-size, 13px);
  }

  /* Ghost hierarchy: transparent, borderless trigger */
  .select.ghost .select-trigger:where(:not(.select-native)) {
    background: var(--select-ghost-trigger-background, transparent);
    border-color: var(--select-ghost-trigger-border-color, transparent);
    box-shadow: none;
  }

  .select.ghost
    .select-trigger:where(:not(.select-native)):hover:not(
      .disabled .select-trigger:where(:not(.select-native))
    ) {
    border-color: var(--select-ghost-trigger-hover-border-color, transparent);
    background: var(--select-ghost-trigger-hover-background, rgba(0, 0, 0, 0.04));
  }

  .select.ghost.open .select-trigger:where(:not(.select-native)) {
    border-color: var(--select-ghost-trigger-open-border-color, transparent);
    background: var(--select-ghost-trigger-open-background, rgba(0, 0, 0, 0.06));
    box-shadow: none;
  }

  /* Single-select right-edge tick (showSelectedTick) */
  .select-option.tickable {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .select-option.tickable .select-option-label {
    flex: 1 1 auto;
    min-width: 0;
  }

  .select-option-tick {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: var(--select-option-tick-size, 16px);
    height: var(--select-option-tick-size, 16px);
    color: var(--select-option-tick-color, #2563eb);
  }

  .select-option-tick :global(svg) {
    width: 100%;
    height: 100%;
  }

  /* The chevron rotates between closed and open. Small, but it is a transform,
     and the two end states are each meaningful, so dropping the tween just makes
     the flip instant. */
  @media (prefers-reduced-motion: reduce) {
    .select-arrow {
      transition: none;
    }
  }
</style>
