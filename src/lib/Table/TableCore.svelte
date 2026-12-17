<script lang="ts">
  import type {
    TableProperties,
    TableCheckboxSelectionConfig,
    TableCellValue,
    TableColumn,
    TableRow,
    SortDirection
  } from './properties';
  import { normalizeColumns } from './normalizeColumns';
  import { rowContextLabels, selectionControlIds } from './a11y';
  import { projectRowOccurrences, uniqueRenderKeys } from './row-occurrences';
  import type { Component } from 'svelte';
  import type { JSONValue } from 'type-decoder';
  import { SvelteSet } from 'svelte/reactivity';
  import Button from '../Button/Button.svelte';
  import Input from '../Input/Input.svelte';
  import Menu from '../Menu/Menu.svelte';
  import Tooltip from '../Tooltip/Tooltip.svelte';
  import Pagination from '../Pagination/Pagination.svelte';
  import Select from '../Select/Select.svelte';
  import Checkbox from '../Checkbox/Checkbox.svelte';
  import chevronDownSmSvg from '#lib/assets/chevron-down-sm.svg?raw';
  import sortDefaultSvg from '#lib/assets/sort-default.svg?raw';
  import searchSvg from '#lib/assets/search.svg?raw';
  import closeSvg from '#lib/assets/close.svg?raw';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    tableTitle = '',
    tableHeaders = [],
    tableData = [],
    columns,
    rows,
    sortable = true,
    sortableColumns,
    sortMode = 'client',
    sortState,
    stickyHeader = false,
    isTableScrollable = false,
    isContentScrollable = false,
    testId,
    caption,
    focusHorizontalOverflow = false,
    sortAscIcon,
    sortDescIcon,
    sortDefaultIcon,
    cell,
    empty,
    onrowclick: onrowclickProp,
    onRowClick: onRowClickLegacy,
    onsort: onsortProp,
    onSort: onSortLegacy,
    onsortchange,
    classes,
    paginatorSlot,
    getRowTestId,
    getCellTestId,
    checkboxSelection,
    searchConfig,
    onsearchchange: onsearchchangeProp,
    onSearchChange: onSearchChangeLegacy,
    pagination,
    toolbarSlot,
    rowNumberColumn = false,
    rowNumberLabel = '#',
    summaryRowIndex = null,
    headerTooltipIcon,
    headerTooltipPosition,
    usePortal = false,
    mobileCardLayout = false,
    labels,
    builtinCell: BuiltinCell
  }: TableProperties & {
    builtinCell?: Component<{
      column: TableColumn;
      value: TableCellValue;
      rowIndex: number;
      originalIndex: number;
      ariaLabel: string;
      usePortal: boolean;
    }>;
  } = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onrowclick = $derived(
    resolveDeprecatedProp('Table', 'onRowClick', 'onrowclick', onRowClickLegacy, onrowclickProp)
  );
  const onsort = $derived(
    resolveDeprecatedProp('Table', 'onSort', 'onsort', onSortLegacy, onsortProp)
  );
  const onsearchchange = $derived(
    resolveDeprecatedProp(
      'Table',
      'onSearchChange',
      'onsearchchange',
      onSearchChangeLegacy,
      onsearchchangeProp
    )
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onrowclick, onsort, onsearchchange);
  });

  // ─── Keyed column model → positional projection ─────────────────────────────
  // When `columns` is provided, the keyed model is normalized once and the
  // positional engine below runs on the projection; when absent, the positional
  // props pass through untouched, preserving existing behavior exactly.
  let normalized = $derived(columns ? normalizeColumns(columns, rows ?? []) : null);
  let effectiveHeaders = $derived(normalized ? normalized.tableHeaders : tableHeaders);
  const rowProjection = $derived(projectRowOccurrences(normalized?.tableData ?? tableData));
  const effectiveData = $derived(rowProjection.data);
  const callerRow = (row: JSONValue[]): JSONValue[] => rowProjection.originals.get(row) ?? row;
  // Maps each row reference back to its index in the consumer-supplied `rows`
  // (pre-sort/pre-filter). Row refs are preserved through sort/filter/paginate,
  // so cell callbacks can hand consumers a sort-stable `originalIndex`.
  let originalIndexByRow = $derived(new Map(effectiveData.map((row, index) => [row, index])));
  const tableUid = $props.id();
  const selectionId = selectionControlIds(tableUid);
  let rowLabels = $derived(rowContextLabels(effectiveData, columns));
  let effectiveSortableColumns = $derived(
    normalized ? normalized.sortableColumns : sortableColumns
  );

  /**
   * Recovers the original keyed row from a projected positional row so
   * column-scoped `cell` snippets receive the keyed shape. Sorting and
   * filtering copy the outer array but keep row references, so reference
   * identity survives the whole pipeline.
   */
  let keyedRowByProjected = $derived.by((): Map<JSONValue[], TableRow> | null => {
    if (!normalized || !rows) {
      return null;
    }
    return new Map(
      normalized.tableData.map((projectedRow, rowIndex) => [projectedRow, rows[rowIndex]])
    );
  });

  // ─── Sort state ──────────────────────────────────────────────────────────────
  // Held as a column ID, never as a column index. The index of a field changes
  // when columns are reordered or hidden, so index-keyed state follows the
  // POSITION and silently starts sorting whichever field moved into it.
  let internalSortColumnId = $state<string | null>(null);
  let internalSortDirection = $state<SortDirection>('asc');

  /** Positional tables declare no identity, so the index string is the ID. */
  const columnIdAt = (colIndex: number): string => columns?.[colIndex]?.id ?? String(colIndex);

  // Controlled-sort overlay, mirroring the controlled-selection overlay below:
  // when the consumer supplies `sortState` (including `null`, meaning "sorted
  // by nothing"), Table renders FROM it and never mutates it. Absent — every
  // pre-existing consumer — the internal state behaves exactly as before.
  let isControlledSort = $derived(typeof sortState !== 'undefined');
  let activeSortColumnId = $derived(
    isControlledSort ? (sortState?.columnId ?? null) : internalSortColumnId
  );
  let sortDirection = $derived(
    isControlledSort ? (sortState?.direction ?? 'asc') : internalSortDirection
  );
  /** The sorted column's CURRENT index, or null when its ID matches none. */
  let sortColumn = $derived.by((): number | null => {
    if (activeSortColumnId === null) {
      return null;
    }
    const index = effectiveHeaders.findIndex(
      (_header, colIndex) => columnIdAt(colIndex) === activeSortColumnId
    );
    return index === -1 ? null : index;
  });

  const isColumnSortable = (colIndex: number): boolean => {
    if (!sortable) {
      return false;
    }
    if (effectiveSortableColumns) {
      return effectiveSortableColumns.includes(colIndex);
    }
    return true;
  };

  const handleSort = (colIndex: number): void => {
    if (!isColumnSortable(colIndex)) {
      return;
    }

    const columnId = columnIdAt(colIndex);
    const nextDirection: SortDirection =
      activeSortColumnId === columnId && sortDirection === 'asc' ? 'desc' : 'asc';

    if (!isControlledSort) {
      internalSortColumnId = columnId;
      internalSortDirection = nextDirection;
    }
    onsort?.(colIndex, nextDirection);
    onsortchange?.({ columnId, direction: nextDirection });
  };

  // ─── Row click ───────────────────────────────────────────────────────────────
  const handleRowClick = (
    event: MouseEvent,
    rowIndex: number,
    rowData: JSONValue[],
    originalIndex: number
  ): void => {
    if (isRowActivationIgnored(event.target)) {
      return;
    }
    onrowclick?.(rowIndex, callerRow(rowData), originalIndex);
  };

  /**
   * Enter/Space activates the row only when the ROW ITSELF holds focus.
   *
   * Built-in cells stop propagation, but a caller's `cell` snippet deliberately
   * does not, so every key pressed inside a custom control used to bubble here:
   * typing a space in an editable cell opened the record AND lost the space to
   * `preventDefault()`, and Enter on a cell button fired the button and the row.
   * Asking whether the row is the event's target answers that exactly — a key
   * event targets the focused element — without an allowlist of "interactive"
   * tags, which cannot be complete for inputs, editable regions, custom
   * elements or portaled controls.
   */
  const handleRowKeydown = (
    event: KeyboardEvent,
    rowIndex: number,
    rowData: JSONValue[],
    originalIndex: number
  ): void => {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onrowclick?.(rowIndex, callerRow(rowData), originalIndex);
    }
  };

  let isRowClickable = $derived(typeof onrowclick === 'function');
  let isStickyHeader = $derived(stickyHeader || isTableScrollable);

  /**
   * Click is NOT guarded the way keydown is, because "click anywhere on the row
   * to open it" is the feature — a guard by event target would break clicking
   * the row's own text, which is most of the row. Interactive custom-cell
   * content opts out instead, by marking itself:
   *
   *   <button data-row-activation="ignore">Retry</button>
   *
   * An attribute rather than an exported action, so it needs no import and
   * survives being written by a consumer who only has markup. Built-in cells
   * already stop propagation themselves and need nothing. Portaled controls
   * (in-cell Menu/Select with `usePortal`) render outside the row entirely, so
   * their clicks never reach it — they are safe without the marking, which is
   * why this is deliberately not sold as a complete "is interactive" test.
   */
  const IGNORE_SELECTOR = '[data-row-activation="ignore"]';

  const isRowActivationIgnored = (target: EventTarget | null): boolean => {
    return target instanceof Element && target.closest(IGNORE_SELECTOR) !== null;
  };

  // ─── Horizontal-scroll affordance ────────────────────────────────────────
  // The table clips columns behind an internal horizontal scroll on narrow
  // viewports, but a bare scroll container gives no visual hint that more
  // columns exist. Track whether either edge has hidden content and surface
  // it as edge scrims (see .table-scroll-shell styles).
  // Caption identity must reach the actual keyboard scroll owner, not only its
  // descendant table. Groups keep nested axes out of the landmark namespace and
  // add no tab stop or keyboard handler; native overflow/fit focus stays intact.
  let scrollCaption = $derived(
    typeof caption === 'string' && caption.trim().length > 0 ? caption : null
  );
  let hasVerticalScrollOwner = $state(false);
  let canScrollLeft = $state(false);
  let canScrollRight = $state(false);
  let hasHorizontalOverflow = $state(false);

  const trackHorizontalScroll = (scrollNode: HTMLElement) => {
    const containerNode = scrollNode.closest<HTMLElement>('.table-container');
    const updateScrollHints = () => {
      const verticalOverflow = containerNode ? getComputedStyle(containerNode).overflowY : '';
      hasVerticalScrollOwner =
        containerNode !== null &&
        (verticalOverflow === 'auto' || verticalOverflow === 'scroll') &&
        containerNode.scrollHeight > containerNode.clientHeight;
      canScrollLeft = scrollNode.scrollLeft > 2;
      canScrollRight = scrollNode.scrollLeft + scrollNode.clientWidth < scrollNode.scrollWidth - 2;
      hasHorizontalOverflow = scrollNode.scrollWidth > scrollNode.clientWidth;
    };
    updateScrollHints();
    scrollNode.addEventListener('scroll', updateScrollHints, { passive: true });
    // Both the container resizing (viewport changes) and the table resizing
    // (async rows/columns arriving) change scrollWidth, so observe both.
    const hintResizeObserver = new ResizeObserver(updateScrollHints);
    hintResizeObserver.observe(scrollNode);
    if (containerNode !== null) {
      hintResizeObserver.observe(containerNode);
    }
    const tableElement = scrollNode.querySelector('table');
    if (tableElement) {
      hintResizeObserver.observe(tableElement);
    }
    return {
      destroy: () => {
        scrollNode.removeEventListener('scroll', updateScrollHints);
        hintResizeObserver.disconnect();
      }
    };
  };

  // ─── C2-3: Search ─────────────────────────────────────────────────────────
  // Same overlay shape as sort and selection: `searchConfig.searchTerm` takes
  // ownership of the visible term, `onSearchTermChange` reports the would-be
  // next one. Note this is orthogonal to `onsearchchange`, which delegates
  // FILTERING — a controlled term still filters client-side on its own.
  let internalSearchTerm = $state('');
  let isControlledSearch = $derived(typeof searchConfig?.searchTerm === 'string');
  let searchTerm = $derived(
    isControlledSearch ? (searchConfig?.searchTerm ?? '') : internalSearchTerm
  );
  let hasSearchConfig = $derived(!!searchConfig);
  let isServerSearch = $derived(typeof onsearchchange === 'function');
  let searchInputRef = $state<HTMLInputElement | null>(null);
  let inlineSearchInputRef = $state<{ focus: () => void } | null>(null);
  let inlineSearchTriggerRef = $state<HTMLElement | null>(null);
  let isInlineSearch = $derived(searchConfig?.displayMode === 'inline');
  let isInlineSearchExpanded = $state(false);

  const updateSearch = (term: string): void => {
    if (!isControlledSearch) {
      internalSearchTerm = term;
    }
    pageOverride = 1;
    pagination?.onPageChange?.(1);
    searchConfig?.onSearchTermChange?.(term);
    if (isServerSearch) {
      onsearchchange?.(term);
    }
  };

  const handleSearchInput = (): void => {
    if (!searchInputRef) {
      return;
    }
    updateSearch(searchInputRef.value);
  };

  const clearSearch = (): void => {
    const wasInlineExpanded = isInlineSearchExpanded;
    updateSearch('');
    isInlineSearchExpanded = false;
    if (wasInlineExpanded) {
      focusInlineSearchTrigger();
    }
  };

  const expandInlineSearch = (): void => {
    isInlineSearchExpanded = true;
    queueMicrotask(() => inlineSearchInputRef?.focus());
  };

  // Mirror of expandInlineSearch: collapsing unmounts the input, so without an
  // explicit restore the focus falls to the document and a keyboard user loses
  // their place in the table. The trigger only exists once the collapse has
  // rendered, hence the microtask.
  const focusInlineSearchTrigger = (): void => {
    queueMicrotask(() =>
      inlineSearchTriggerRef?.querySelector<HTMLButtonElement>('button')?.focus()
    );
  };

  // The expanded guard matters: collapsing unmounts the focused input, which can
  // fire blur on the way out. Without it, an Escape (or close-button) collapse
  // re-enters clearSearch and fires a second onsearchchange('') — a duplicate
  // request on the server-search path.
  const collapseInlineSearchIfEmpty = (): void => {
    if (isInlineSearchExpanded && searchTerm.trim() === '') {
      clearSearch();
    }
  };

  // Escape is the expected way out of an expand-in-place search; without it the
  // only exits are the close button and blurring while already empty.
  const handleInlineSearchKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      clearSearch();
    }
  };

  // ─── Sort + Search pipeline ──────────────────────────────────────────────────
  let sortedTableData = $derived.by(() => {
    if (sortColumn === null || sortMode === 'server') {
      return [...effectiveData];
    }

    const colIndex = sortColumn;
    const direction = sortDirection;

    // Keyed-mode per-column sort-value extraction: the consumer's getSortValue
    // supplies the comparable (currency/date parsing stays app-side), the
    // built-in scalar comparator below does the ordering.
    const getSortValue = columns?.[colIndex]?.getSortValue;
    const keyedLookup = keyedRowByProjected;
    if (typeof getSortValue === 'function' && keyedLookup) {
      const emptyRow: TableRow = {};
      const decorated = effectiveData.map((row, rowIndex) => ({
        row,
        sortValue: getSortValue(keyedLookup.get(row) ?? emptyRow, rowIndex)
      }));
      decorated.sort((entryA, entryB) => {
        const valueA = entryA.sortValue;
        const valueB = entryB.sortValue;
        let comparison: number;
        if (typeof valueA === 'number' && typeof valueB === 'number') {
          comparison = valueA - valueB;
        } else if (typeof valueA === 'boolean' && typeof valueB === 'boolean') {
          comparison = valueA === valueB ? 0 : valueA ? -1 : 1;
        } else {
          comparison = String(valueA).localeCompare(String(valueB));
        }
        return direction === 'asc' ? comparison : -comparison;
      });
      return decorated.map((entry) => entry.row);
    }

    return [...effectiveData].sort((rowA, rowB) => {
      const valueA = rowA[colIndex];
      const valueB = rowB[colIndex];

      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return direction === 'asc' ? valueA - valueB : valueB - valueA;
      } else if (typeof valueA === 'string' && typeof valueB === 'string') {
        // Separator-formatted numeric strings (e.g. "1,11,600") must sort by their
        // numeric value, not lexicographically; anything unparseable falls back to
        // locale comparison. Empty strings stay in the locale branch so they are not
        // coerced to 0.
        const numericA = valueA.trim() === '' ? NaN : Number(valueA.replace(/,/g, ''));
        const numericB = valueB.trim() === '' ? NaN : Number(valueB.replace(/,/g, ''));
        if (Number.isFinite(numericA) && Number.isFinite(numericB)) {
          return direction === 'asc' ? numericA - numericB : numericB - numericA;
        }
        return direction === 'asc' ? valueA.localeCompare(valueB) : valueB.localeCompare(valueA);
      } else if (typeof valueA === 'boolean' && typeof valueB === 'boolean') {
        return direction === 'asc'
          ? valueA === valueB
            ? 0
            : valueA
              ? -1
              : 1
          : valueA === valueB
            ? 0
            : valueA
              ? 1
              : -1;
      }
      return 0;
    });
  });

  /**
   * Client-side filtered rows. When `onsearchchange` is provided (server
   * delegation) or `searchConfig` is absent, the sorted data passes through
   * untouched.
   */
  let filteredTableData = $derived.by(() => {
    if (!hasSearchConfig || isServerSearch || searchTerm.trim() === '') {
      return sortedTableData;
    }

    const term = searchTerm.trim().toLowerCase();
    const colIndices = searchConfig?.searchableColumnIndices;

    return sortedTableData.filter((row) => {
      const indicesToSearch = colIndices ? colIndices : row.map((_cell, idx) => idx);
      return indicesToSearch.some((idx) => {
        const cellValue = row[idx];
        return cellValue !== null && String(cellValue).toLowerCase().includes(term);
      });
    });
  });

  // ─── Built-in pagination ─────────────────────────────────────────────────
  // Client mode slices the filtered rows internally; server mode leaves the
  // supplied rows untouched (they ARE the current page) and only drives the
  // paginator chrome. Search input and page-size changes snap back to page 1.
  let pageOverride = $state<number | null>(null);
  let pageSizeOverride = $state<number | null>(null);
  let paginationMode = $derived(pagination?.mode ?? 'client');
  // Server mode with a declared `pageSize` hands page-size ownership to the
  // consumer, exactly as `selectedIds` does for selection: the selector emits
  // `onPageSizeChange` as a REQUEST, and until the consumer answers by changing
  // the prop, the chrome keeps describing the page the server actually served.
  // Without a declared `pageSize` (and in client mode) the selector owns it, as
  // before.
  let isPageSizeControlled = $derived(
    paginationMode === 'server' && typeof pagination?.pageSize === 'number'
  );
  let effectivePageSize = $derived(
    isPageSizeControlled
      ? (pagination?.pageSize ?? 10)
      : (pageSizeOverride ?? pagination?.pageSize ?? 10)
  );
  let paginationTotalItems = $derived.by(() => {
    if (!pagination) {
      return 0;
    }
    if (paginationMode === 'server') {
      return pagination.totalItems ?? 0;
    }
    return filteredTableData.length;
  });
  let paginationTotalPages = $derived(
    Math.max(1, Math.ceil(paginationTotalItems / Math.max(1, effectivePageSize)))
  );
  let requestedPage = $derived.by(() => {
    if (!pagination) {
      return 1;
    }
    if (paginationMode === 'server') {
      return pagination.page ?? 1;
    }
    return pageOverride ?? pagination.page ?? 1;
  });
  // In client mode the row set can shrink from outside — rows deleted, replaced,
  // or filtered away — while the reader sits on a later page, leaving the slice
  // empty and the range text describing rows that no longer exist ("21-5 of 5").
  // Table owns the page in this mode, so it resolves to the last page that has
  // rows. Display-side only: no onPageChange is emitted, since no one asked for
  // a page change, and the reader's chosen page is kept rather than overwritten,
  // so a set that shrinks and comes back does not relocate them to page 1.
  // Server mode is left alone — there the page is the consumer's and an
  // unexpected page number is theirs to reconcile.
  let effectivePage = $derived(
    paginationMode === 'server'
      ? requestedPage
      : Math.min(Math.max(1, requestedPage), paginationTotalPages)
  );
  let paginatedTableData = $derived.by(() => {
    if (!pagination || paginationMode === 'server') {
      return filteredTableData;
    }
    const startIndex = (effectivePage - 1) * effectivePageSize;
    return filteredTableData.slice(startIndex, startIndex + effectivePageSize);
  });
  let paginationRangeText = $derived.by(() => {
    if (!pagination) {
      return '';
    }
    const total = paginationTotalItems;
    const from = total === 0 ? 0 : (effectivePage - 1) * effectivePageSize + 1;
    const to = Math.min(effectivePage * effectivePageSize, total);
    if (pagination.rangeLabel) {
      return pagination.rangeLabel(from, to, total);
    }
    return total > 0 ? `${from}-${to} of ${total}` : '';
  });
  let pageSizeOptions = $derived(pagination?.pageSizeOptions ?? [10, 25, 50, 100]);
  // `hideControls` remains a shorthand for hiding both at once — existing
  // consumers of it are unaffected. `hidePageSizeSelector`/`hideSteppers` let
  // a consumer suppress either independently, e.g. a working external
  // paginator that only wants Table's range text plus its own steppers.
  let hidePageSizeSelector = $derived(
    (pagination?.hideControls || pagination?.hidePageSizeSelector) ?? false
  );
  let hideSteppers = $derived((pagination?.hideControls || pagination?.hideSteppers) ?? false);

  const handlePageChange = (page: number): void => {
    pageOverride = page;
    pagination?.onPageChange?.(page);
  };

  const handlePageSizeChange = (nextSize: number): void => {
    pageSizeOverride = nextSize;
    pageOverride = 1;
    pagination?.onPageSizeChange?.(nextSize);
  };

  /** 1-based, pagination-aware sequence number for the row-number column. */
  const rowNumberFor = (rowIndex: number): number => {
    if (pagination) {
      return (effectivePage - 1) * effectivePageSize + rowIndex + 1;
    }
    return rowIndex + 1;
  };

  /**
   * Offset that converts the render loop's page-local index back into an index
   * into the consumer-supplied rows. Client-mode pagination slices internally,
   * so page 2+ would otherwise hand handlers (onrowclick, column handlers,
   * cell snippets, test-id callbacks) an index that mis-addresses the
   * consumer's full array. Server mode supplies the current page as the whole
   * array, so no offset applies.
   */
  let rowIndexOffset = $derived(
    pagination && (pagination.mode ?? 'client') === 'client'
      ? (effectivePage - 1) * effectivePageSize
      : 0
  );

  // ─── C2-1: Checkbox selection ─────────────────────────────────────────────
  const resolveRowId = (
    cfg: TableCheckboxSelectionConfig,
    row: JSONValue[],
    rowIndex: number,
    originalIndex: number
  ): string => {
    return cfg.getRowId
      ? cfg.getRowId(callerRow(row), rowIndex, originalIndex)
      : String(originalIndex);
  };

  let internalSelectedIds = new SvelteSet<string>();

  // Controlled-selection overlay: when the consumer supplies selectedIds,
  // Table renders FROM that set and never mutates it — onSelectionChange
  // reports the would-be next set instead. Absent (every pre-existing
  // consumer), the internal reactive set behaves exactly as before.
  let controlledSelectedIds = $derived(checkboxSelection?.selectedIds ?? null);
  let effectiveSelectedIds = $derived<ReadonlySet<string>>(
    controlledSelectedIds ?? internalSelectedIds
  );

  const isRowDisabled = (rowId: string): boolean => {
    return checkboxSelection?.disabledRowIds?.has(rowId) ?? false;
  };

  const isRowSelected = (rowId: string): boolean => {
    return effectiveSelectedIds.has(rowId);
  };

  /**
   * Stable string ID for every row in the currently visible (filtered) view.
   *
   * The callback retains its current pre-filter sorted index plus originalIndex.
   * The default ID uses the source index, so sort/filter/page transforms do not
   * silently transfer selection to a different record.
   *
   * The Map lookup uses object reference equality, so row objects in
   * `filteredTableData` must be the same references as those in
   * `sortedTableData`. When `originalIndex` cannot be found (reference mismatch
   * after a transform), the fallback positional index is used instead.
   */
  let filteredRowIds = $derived.by((): string[] => {
    const indexMap = new Map(sortedTableData.map((row, index) => [row, index]));
    return filteredTableData.map((row, fallbackIndex) => {
      const originalIndex = indexMap.get(row) ?? -1;
      const stableIndex = originalIndex === -1 ? fallbackIndex : originalIndex;
      if (checkboxSelection && checkboxSelection.enabled !== false) {
        return resolveRowId(
          checkboxSelection,
          row,
          stableIndex,
          originalIndexByRow.get(row) ?? stableIndex
        );
      }
      return String(originalIndexByRow.get(row) ?? stableIndex);
    });
  });

  /**
   * Row-reference → stable-ID lookup so the paginated view resolves the same
   * IDs as the full filtered view (slicing preserves row references).
   */
  let rowIdByRow = $derived(
    new Map(filteredTableData.map((row, index) => [row, filteredRowIds[index]]))
  );

  const renderKeyByRow = $derived(
    typeof checkboxSelection?.getRowId === 'function'
      ? uniqueRenderKeys(filteredTableData, rowIdByRow)
      : rowIdByRow
  );

  /**
   * IDs of all selectable (non-disabled) rows in the CURRENT VIEW — the page
   * the user is looking at under client pagination, the whole filtered set
   * otherwise (no pagination, and server mode, where the consumer's rows array
   * already is the page).
   *
   * The header select-all and its tri-state operate on this set, so checking
   * the header selects exactly the rows the user can see. Selections made on
   * other pages are left untouched by a header toggle on this page.
   */
  let selectableRowIds = $derived.by((): string[] => {
    if (!checkboxSelection || checkboxSelection.enabled === false) {
      return [];
    }
    return paginatedTableData.flatMap((row) => {
      const rowId = rowIdByRow.get(row) ?? null;
      return rowId !== null && !isRowDisabled(rowId) ? [rowId] : [];
    });
  });

  /**
   * Header checkbox tri-state.
   * - `'all'`   → every selectable row is selected → show checked
   * - `'some'`  → some but not all → show indeterminate
   * - `'none'`  → nothing selected → show unchecked
   */
  let headerCheckboxState = $derived.by((): 'all' | 'some' | 'none' => {
    if (
      !checkboxSelection ||
      checkboxSelection.enabled === false ||
      selectableRowIds.length === 0
    ) {
      return 'none';
    }
    const selectedCount = selectableRowIds.filter((rowId) =>
      effectiveSelectedIds.has(rowId)
    ).length;
    if (selectedCount === 0) {
      return 'none';
    }
    if (selectedCount === selectableRowIds.length) {
      return 'all';
    }
    return 'some';
  });

  const toggleRowSelection = (rowId: string): void => {
    if (!checkboxSelection || checkboxSelection.enabled === false || isRowDisabled(rowId)) {
      return;
    }

    if (controlledSelectedIds) {
      const wasSelected = controlledSelectedIds.has(rowId);
      const nextSelection =
        checkboxSelection.selectionMode === 'single'
          ? new Set(wasSelected ? [] : [rowId])
          : wasSelected
            ? new Set([...controlledSelectedIds].filter((selectedId) => selectedId !== rowId))
            : new Set([...controlledSelectedIds, rowId]);
      checkboxSelection.onSelectionChange?.(nextSelection);
      return;
    }

    if (checkboxSelection.selectionMode === 'single') {
      const wasSelected = internalSelectedIds.has(rowId);
      internalSelectedIds.clear();
      if (!wasSelected) {
        internalSelectedIds.add(rowId);
      }
    } else {
      if (internalSelectedIds.has(rowId)) {
        internalSelectedIds.delete(rowId);
      } else {
        internalSelectedIds.add(rowId);
      }
    }
    checkboxSelection.onSelectionChange?.(new Set(internalSelectedIds));
  };

  const toggleAllSelection = (): void => {
    if (!checkboxSelection || checkboxSelection.enabled === false) {
      return;
    }

    if (controlledSelectedIds) {
      const selectableSet = new Set(selectableRowIds);
      const nextSelection =
        headerCheckboxState === 'all'
          ? new Set(
              [...controlledSelectedIds].filter((selectedId) => !selectableSet.has(selectedId))
            )
          : new Set([...controlledSelectedIds, ...selectableRowIds]);
      checkboxSelection.onSelectionChange?.(nextSelection);
      return;
    }

    // selectableRowIds already excludes disabled rows
    if (headerCheckboxState === 'all') {
      // deselect all selectable rows in the current view
      for (const rowId of selectableRowIds) {
        internalSelectedIds.delete(rowId);
      }
    } else {
      // select all selectable rows in the current view
      for (const rowId of selectableRowIds) {
        internalSelectedIds.add(rowId);
      }
    }
    checkboxSelection.onSelectionChange?.(new Set(internalSelectedIds));
  };

  /**
   * Attributes for one checkbox (`rowIndex` -1 is the header). DOM identity is
   * separate from the consumer's selection key. Preserve other caller attributes
   * and valid unique custom IDs, while managing unsafe/colliding IDs ourselves.
   */
  const checkboxAttributes = (rowId: string, rowIndex: number): Record<string, string> => {
    const suffix = rowIndex === -1 ? 'select-all' : `row-checkbox-${rowId}`;
    const own: Record<string, string> = {};
    if (typeof testId === 'string') {
      own['data-pw'] = `${testId}-${suffix}`;
      own.testID = `${testId}-${suffix}`;
    }
    const consumer = checkboxSelection?.getRowAttributes
      ? checkboxSelection.getRowAttributes(rowId, rowIndex)
      : {};
    return {
      ...own,
      ...consumer,
      id: selectionId(rowId, rowIndex === -1, consumer.id)
    };
  };

  let headerCheckboxAttributes = $derived(checkboxAttributes('__header__', -1));
  // Evaluate caller attributes once for each rendered control. Both the DOM and
  // its IDREF list consume the same result, including a caller-supplied ID.
  let renderedCheckboxAttributes = $derived.by(() => {
    if (!checkboxSelection || checkboxSelection.enabled === false) {
      return new Map<JSONValue[], Record<string, string>>();
    }
    return new Map(
      paginatedTableData.map((row, index) => {
        const rowIndex = index + rowIndexOffset;
        const rowId = rowIdByRow.get(row) ?? String(originalIndexByRow.get(row) ?? rowIndex);
        return [row, checkboxAttributes(rowId, rowIndex)];
      })
    );
  });
  let controlledRowControlIds = $derived(
    paginatedTableData.flatMap((row) => {
      const rowId = rowIdByRow.get(row);
      const id = renderedCheckboxAttributes.get(row)?.id;
      return typeof rowId === 'string' && !isRowDisabled(rowId) && id ? [id] : [];
    })
  );

  // ─── Empty-state reason ───────────────────────────────────────────────────
  // "No records yet" and "nothing matched" need different messages and offer
  // different remedies, and a consumer cannot tell them apart from `rows` alone
  // once the built-in search owns the term. A filter being ACTIVE is the
  // signal, not whether rows survived it: that stays true in server mode, where
  // the consumer hands back an already-filtered (and empty) page.
  let hasActiveColumnFilter = $derived(
    (columns ?? []).some((column) => typeof column.filter?.selectedValue === 'string')
  );
  const activeSearchTerm = $derived(hasSearchConfig ? searchTerm : '');
  let emptyReason = $derived<'no-rows' | 'no-matches'>(
    activeSearchTerm.trim() !== '' || hasActiveColumnFilter ? 'no-matches' : 'no-rows'
  );

  let isCheckboxMode = $derived(!!checkboxSelection && checkboxSelection.enabled !== false);
  let isSingleSelect = $derived(checkboxSelection?.selectionMode === 'single');

  // ─── Mobile record cards ─────────────────────────────────────────────────────
  // Restating a role that is already implicit at desktop width (table stays
  // `display: table`) is a no-op there and is what keeps the AX tree a real
  // table once `.table-mobile-cards` switches `display` to `block` below the
  // breakpoint — see the accessibility comment on `mobileCardLayout` in
  // properties.ts and the `.table-mobile-cards` rules below.
  const mobileRole = (role: string): string | null => (mobileCardLayout ? role : null);
</script>

{#if typeof tableTitle === 'string' && tableTitle.length > 0}
  <div class="table-title">
    {tableTitle}
  </div>
{/if}

{#if hasSearchConfig && !isInlineSearch}
  <div class="table-search">
    <span class="table-search-icon">
      <!-- eslint-disable svelte/no-at-html-tags -->
      {@html searchSvg}
    </span>
    <input
      bind:this={searchInputRef}
      class="table-search-input"
      type="search"
      placeholder={searchConfig?.placeholder ?? 'Search…'}
      value={searchTerm}
      oninput={handleSearchInput}
      data-pw={searchConfig?.testId ?? null}
      testID={searchConfig?.testId ?? null}
      aria-label={searchConfig?.placeholder ?? 'Search'}
      autocomplete="off"
    />
    {#if searchTerm.length > 0}
      <button
        class="table-search-clear"
        type="button"
        onclick={clearSearch}
        aria-label={labels?.clearSearch ?? 'Clear search'}
      >
        <!-- eslint-disable svelte/no-at-html-tags -->
        {@html closeSvg}
      </button>
    {/if}
  </div>
{/if}

{#if typeof toolbarSlot === 'function' && isCheckboxMode && effectiveSelectedIds.size > 0}
  <div class="table-toolbar">
    {@render toolbarSlot({ selectedIds: new Set(effectiveSelectedIds) })}
  </div>
{/if}

{#if effectiveHeaders.length !== 0 || effectiveData.length !== 0}
  <div
    class="table-container {isTableScrollable ? 'scrollable-table' : ''} {classes ?? ''}"
    class:table-mobile-cards={mobileCardLayout}
    role={scrollCaption !== null && hasVerticalScrollOwner ? 'group' : null}
    aria-label={hasVerticalScrollOwner ? scrollCaption : null}
    data-pw={testId}
    testID={testId}
  >
    <div
      class="table-scroll-shell"
      class:scrollable-left={canScrollLeft}
      class:scrollable-right={canScrollRight}
    >
      <!-- A named scroll group is focusable only while it overflows, so keyboard users can
           scroll a read-only table that has no focusable cell of its own. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        class="table-scroll"
        tabindex={focusHorizontalOverflow && scrollCaption !== null && hasHorizontalOverflow
          ? 0
          : null}
        role={scrollCaption !== null ? 'group' : null}
        aria-label={scrollCaption}
        use:trackHorizontalScroll
      >
        <table role={mobileRole('table')}>
          {#if caption}
            <caption class="sr-only">{caption}</caption>
          {/if}
          <thead
            role={mobileRole('rowgroup')}
            class:mobile-controls={(isCheckboxMode && !isSingleSelect) ||
              (hasSearchConfig && isInlineSearch) ||
              effectiveHeaders.some(
                (_header, index) => isColumnSortable(index) || Boolean(columns?.[index]?.tooltip)
              )}
          >
            <tr role={mobileRole('row')}>
              {#if isCheckboxMode && !isSingleSelect}
                <th
                  class="table-header table-checkbox-col"
                  class:table-header-sticky={isStickyHeader}
                  role={mobileRole('columnheader')}
                >
                  <!-- Header tri-state checkbox: the library Checkbox in controlled mode,
                       so the tri-state is computed here and never flipped locally. -->
                  <Checkbox
                    text=""
                    ariaLabel={labels?.selectAllRows ?? 'Select all rows'}
                    controlled
                    checked={headerCheckboxState === 'all'}
                    indeterminate={headerCheckboxState === 'some'}
                    ariaControls={controlledRowControlIds.join(' ')}
                    attributes={headerCheckboxAttributes}
                    onclick={toggleAllSelection}
                  />
                </th>
              {:else if isCheckboxMode && isSingleSelect}
                <!-- Selection is a real column even without a select-all action. -->
                <th
                  aria-label={labels?.selectionColumn ?? 'Row selection'}
                  class="table-header table-checkbox-col"
                  class:table-header-sticky={isStickyHeader}
                  role={mobileRole('columnheader')}
                >
                </th>
              {/if}
              {#if rowNumberColumn}
                <th
                  class="table-header table-row-number-col"
                  class:table-header-sticky={isStickyHeader}
                  role={mobileRole('columnheader')}>{rowNumberLabel}</th
                >
              {/if}
              {#each effectiveHeaders as header, colIndex (colIndex)}
                {@const headerColumn = columns?.[colIndex]}
                <th
                  class="table-header"
                  class:table-header-sticky={isStickyHeader}
                  class:table-col-highlighted={headerColumn?.highlighted === true}
                  role={mobileRole('columnheader')}
                  aria-sort={isColumnSortable(colIndex)
                    ? sortColumn === colIndex
                      ? sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                    : null}
                  data-pw={headerColumn?.testId ?? null}
                  testID={headerColumn?.testId ?? null}
                  style:text-align={headerColumn?.align ?? null}
                  style:width={headerColumn?.width ?? null}
                  style:max-width={headerColumn?.maxWidth ?? null}
                >
                  <span
                    class="table-header-content"
                    style:justify-content={headerColumn?.align === 'right'
                      ? 'flex-end'
                      : headerColumn?.align === 'center'
                        ? 'center'
                        : null}
                  >
                    {#if headerColumn?.tooltip}
                      <Tooltip
                        text={headerColumn.tooltip}
                        position={headerTooltipPosition}
                        icon={headerTooltipIcon}
                        iconPosition="trailing"
                      >
                        <span
                          class="table-header-label"
                          class:table-header-label-plain={headerTooltipIcon}>{header}</span
                        >
                      </Tooltip>
                    {:else}
                      {header}
                    {/if}
                    {#if headerColumn?.filter}
                      {@const filter = headerColumn.filter}
                      <span class="table-header-filter">
                        <Menu
                          items={filter.options.map((option) => ({
                            value: option.value,
                            label: option.label
                          }))}
                          selectedValue={filter.selectedValue ?? null}
                          role="listbox"
                          interactiveTrigger
                          testId={headerColumn.testId && `${headerColumn.testId}-filter`}
                          onselect={(menuItem) =>
                            filter.onFilterChange?.(
                              menuItem.value === filter.selectedValue ? null : menuItem.value
                            )}
                        >
                          {#snippet trigger(triggerProps)}
                            <span
                              class="table-header-filter-trigger"
                              class:table-header-filter-active={typeof filter.selectedValue ===
                                'string'}
                            >
                              <Button
                                {...triggerProps}
                                ariaLabel={labels?.filterBy?.(header) ?? `Filter by ${header}`}
                                testId={headerColumn.testId &&
                                  `${headerColumn.testId}-filter-trigger`}
                              >
                                {#snippet icon()}
                                  <!-- eslint-disable svelte/no-at-html-tags -->
                                  <span class="table-header-filter-icon"
                                    >{@html chevronDownSmSvg}</span
                                  >
                                {/snippet}
                              </Button>
                            </span>
                          {/snippet}
                        </Menu>
                      </span>
                    {/if}
                    {#if isColumnSortable(colIndex)}
                      <div class="sort-button">
                        <Button
                          variant="ghost"
                          onclick={() => handleSort(colIndex)}
                          ariaLabel={labels?.sortBy?.(header) ?? `Sort by ${header}`}
                        >
                          {#if sortColumn === colIndex && sortDirection === 'asc'}
                            {#if typeof sortAscIcon === 'function'}
                              {@render sortAscIcon()}
                            {:else}
                              <span class="sort-icon sort-icon-asc">
                                <!-- eslint-disable svelte/no-at-html-tags -->
                                {@html sortDefaultSvg}
                              </span>
                            {/if}
                          {:else if sortColumn === colIndex && sortDirection === 'desc'}
                            {#if typeof sortDescIcon === 'function'}
                              {@render sortDescIcon()}
                            {:else}
                              <span class="sort-icon sort-icon-desc">
                                <!-- eslint-disable svelte/no-at-html-tags -->
                                {@html sortDefaultSvg}
                              </span>
                            {/if}
                          {:else if typeof sortDefaultIcon === 'function'}
                            {@render sortDefaultIcon()}
                          {:else}
                            <span class="sort-icon sort-icon-idle">
                              <!-- eslint-disable svelte/no-at-html-tags -->
                              {@html sortDefaultSvg}
                            </span>
                          {/if}
                        </Button>
                      </div>
                    {/if}
                    {#if hasSearchConfig && isInlineSearch && colIndex === effectiveHeaders.length - 1}
                      <span class="table-header-inline-search">
                        {#if isInlineSearchExpanded}
                          <Input
                            bind:this={inlineSearchInputRef}
                            value={searchTerm}
                            placeholder={searchConfig?.placeholder ?? 'Search…'}
                            testId={searchConfig?.testId ?? ''}
                            ariaLabel={searchConfig?.placeholder ?? 'Search'}
                            autoComplete="off"
                            oninput={(value: string) => updateSearch(value)}
                            onblur={collapseInlineSearchIfEmpty}
                            onkeydown={handleInlineSearchKeyDown}
                            classes="table-inline-search-input"
                          />
                          <span class="table-inline-search-clear">
                            <Button
                              variant="ghost"
                              iconOnly={true}
                              ariaLabel={labels?.closeSearch ?? 'Close search'}
                              onclick={clearSearch}
                            >
                              {#snippet icon()}
                                <!-- eslint-disable svelte/no-at-html-tags -->
                                {@html closeSvg}
                              {/snippet}
                            </Button>
                          </span>
                        {:else}
                          <span
                            class="table-inline-search-trigger"
                            bind:this={inlineSearchTriggerRef}
                          >
                            <Button
                              variant="ghost"
                              iconOnly={true}
                              ariaLabel={searchConfig?.placeholder ?? 'Search'}
                              testId={searchConfig?.testId && `${searchConfig.testId}-trigger`}
                              onclick={expandInlineSearch}
                            >
                              {#snippet icon()}
                                <!-- eslint-disable svelte/no-at-html-tags -->
                                {@html searchSvg}
                              {/snippet}
                            </Button>
                          </span>
                        {/if}
                      </span>
                    {/if}
                  </span>
                </th>
              {/each}
            </tr>
          </thead>
          <tbody role={mobileRole('rowgroup')}>
            {#if filteredTableData.length === 0 && typeof empty === 'function'}
              <tr role={mobileRole('row')}>
                <td
                  class="table-empty"
                  role={mobileRole('cell')}
                  colspan={effectiveHeaders.length +
                    (isCheckboxMode ? 1 : 0) +
                    (rowNumberColumn ? 1 : 0)}
                >
                  {@render empty({ reason: emptyReason, searchTerm: activeSearchTerm })}
                </td>
              </tr>
            {:else}
              {#each paginatedTableData as row, pageRowIndex (renderKeyByRow.get(row) ?? row)}
                {@const rowIndex = pageRowIndex + rowIndexOffset}
                {@const originalIndex = originalIndexByRow.get(row) ?? rowIndex}
                {@const rowContext = rowLabels.get(row) ?? `row ${originalIndex + 1}`}
                {@const rowId = rowIdByRow.get(row) ?? String(rowIndex)}
                {@const rowDisabled = isCheckboxMode && isRowDisabled(rowId)}
                {@const rowSelected = isCheckboxMode && isRowSelected(rowId)}
                <tr
                  class="table-row"
                  class:table-row-clickable={isRowClickable}
                  class:table-row-selected={rowSelected}
                  class:table-summary-row={summaryRowIndex !== null &&
                    originalIndex === summaryRowIndex}
                  role={mobileRole('row')}
                  aria-label={isRowClickable
                    ? (labels?.rowAction?.(rowContext) ?? rowContext)
                    : null}
                  data-pw={typeof getRowTestId === 'function'
                    ? getRowTestId(callerRow(row), rowIndex)
                    : null}
                  testID={typeof getRowTestId === 'function'
                    ? getRowTestId(callerRow(row), rowIndex)
                    : null}
                  onclick={isRowClickable
                    ? (mouseEvent) => handleRowClick(mouseEvent, rowIndex, row, originalIndex)
                    : null}
                  onkeydown={isRowClickable
                    ? (keyboardEvent) =>
                        handleRowKeydown(keyboardEvent, rowIndex, row, originalIndex)
                    : null}
                  tabindex={isRowClickable ? 0 : null}
                >
                  {#if isCheckboxMode}
                    <!-- The cell swallows the click and the key so a clickable row does not
                         also fire its own handler when the checkbox is toggled. -->
                    <td
                      class="table-content table-checkbox-col"
                      role={mobileRole('cell')}
                      onclick={(mouseEvent) => mouseEvent.stopPropagation()}
                      onkeydown={(keyboardEvent) => keyboardEvent.stopPropagation()}
                    >
                      {#if mobileCardLayout}
                        <!-- Real element, not `::before` — see the accessibility note
                             on `mobileCardLayout` in properties.ts for why generated
                             content cannot be the label. `aria-hidden` keeps a screen
                             reader from announcing it a second time on top of the
                             `columnheader`-derived name the checkbox's own
                             `Select row …` aria-label already carries. -->
                        <span class="table-mobile-label" aria-hidden="true">Select</span>
                      {/if}<Checkbox
                        text=""
                        ariaLabel={labels?.selectRow?.(rowId) ??
                          `Select row ${rowId || 'non-selectable'}`}
                        controlled
                        checked={rowSelected}
                        disabled={rowDisabled}
                        attributes={renderedCheckboxAttributes.get(row)}
                        onclick={() => toggleRowSelection(rowId)}
                      />
                    </td>
                  {/if}
                  {#if rowNumberColumn}
                    <td class="table-content table-row-number-col" role={mobileRole('cell')}>
                      {#if mobileCardLayout}
                        <span class="table-mobile-label" aria-hidden="true">{rowNumberLabel}</span>
                      {/if}<span class="table-mobile-value">{rowNumberFor(pageRowIndex)}</span>
                    </td>
                  {/if}
                  {#each row as cellValue, colIndex (colIndex)}
                    {@const keyedColumn = columns?.[colIndex]}
                    {@const keyedRow = keyedRowByProjected?.get(row)}
                    {@const isScalarCell =
                      typeof cellValue === 'string' ||
                      typeof cellValue === 'number' ||
                      typeof cellValue === 'boolean'}
                    {@const cellLabel = effectiveHeaders[colIndex] ?? ''}
                    <!--
                      The value markup is a snippet, called with `{@render}` rather than
                      inlined as a `<div>` sibling of the `{#if mobileCardLayout}` label
                      below, because a raw element there is whitespace-sensitive: Svelte
                      bakes the newline prettier inserts between a control-block boundary
                      and the following sibling into a real, always-present single-space
                      text node (present even with `mobileCardLayout` off, since the `{#if}`
                      still leaves its anchor comment behind) — verified with a throwaway
                      component during development. `{@render ...}` is a mustache tag, not
                      an element, so prettier never separates it from `{/if}` and the space
                      never appears.
                    -->
                    {#snippet cellValueBody()}
                      <div
                        class={isContentScrollable ? 'scrollable-content' : ''}
                        class:table-cell-clamp={keyedColumn?.maxWidth && isScalarCell}
                        data-pw={keyedColumn?.testId
                          ? `${keyedColumn.testId}-cell-${rowIndex}`
                          : null}
                        testID={keyedColumn?.testId
                          ? `${keyedColumn.testId}-cell-${rowIndex}`
                          : null}
                      >
                        {#if keyedColumn && typeof keyedColumn.cell === 'function' && keyedRow}
                          {@render keyedColumn.cell(keyedRow, rowIndex, originalIndex)}
                        {:else if typeof BuiltinCell === 'function' && keyedColumn?.type && keyedColumn.type !== 'text' && keyedColumn.type !== 'custom'}
                          <BuiltinCell
                            column={keyedColumn}
                            value={cellValue}
                            {rowIndex}
                            {originalIndex}
                            {usePortal}
                            ariaLabel={labels
                              ?.cellEditor?.(
                                cellLabel,
                                rowLabels.get(row) ?? `row ${originalIndex + 1}`
                              )
                              ?.trim() ||
                              `${cellLabel} for ${rowLabels.get(row) ?? `row ${originalIndex + 1}`}`}
                          />
                        {:else if typeof cell === 'function'}
                          {@render cell(cellValue, rowIndex, colIndex, originalIndex)}
                        {:else}
                          {cellValue}
                        {/if}
                      </div>
                    {/snippet}
                    <td
                      class="table-content"
                      class:table-col-highlighted={keyedColumn?.highlighted === true}
                      role={mobileRole('cell')}
                      data-pw={typeof getCellTestId === 'function'
                        ? getCellTestId(callerRow(row), cellValue, rowIndex)
                        : null}
                      testID={typeof getCellTestId === 'function'
                        ? getCellTestId(callerRow(row), cellValue, rowIndex)
                        : null}
                      style:text-align={keyedColumn?.align ?? null}
                      style:width={keyedColumn?.width ?? null}
                      style:max-width={keyedColumn?.maxWidth ?? null}
                      title={keyedColumn?.maxWidth && isScalarCell ? String(cellValue) : null}
                    >
                      {#if mobileCardLayout}
                        <span class="table-mobile-label" aria-hidden="true">{cellLabel}</span>
                      {/if}{@render cellValueBody()}
                    </td>
                  {/each}
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>
    </div>
    {#if typeof paginatorSlot === 'function'}
      <div class="table-footer">
        {@render paginatorSlot()}
      </div>
    {:else if pagination && (paginationTotalPages > 1 || pagination.hasMore || pagination.showFooterOnSinglePage || (hidePageSizeSelector && hideSteppers))}
      <!-- DataGrid parity: pagination chrome only renders when the data spans
           more than one page (or the server reports more chunks); a
           single-page table shows no footer. `showFooterOnSinglePage` opts
           a consumer out of that default, e.g. to keep the page-size
           selector reachable even for a one-page result. Suppressing BOTH
           controls (via `hideControls`, or `hidePageSizeSelector` +
           `hideSteppers` together) implies the same — a count-only footer
           has nothing to hide behind "already on the only page". -->
      <div
        class="table-footer table-paginator"
        data-pw={pagination.testId ?? null}
        testID={pagination.testId ?? null}
      >
        <span
          class="table-paginator-range"
          data-pw={pagination.rangeTestId ??
            (typeof testId === 'string'
              ? `${testId}-paginator-range`
              : pagination?.testId
                ? `${pagination.testId}-range`
                : null)}
          testID={pagination.rangeTestId ??
            (typeof testId === 'string'
              ? `${testId}-paginator-range`
              : pagination?.testId
                ? `${pagination.testId}-range`
                : null)}>{paginationRangeText}</span
        >
        {#if !hidePageSizeSelector || !hideSteppers}
          <span class="table-paginator-controls">
            {#if !hidePageSizeSelector && pageSizeOptions.length > 0}
              <span class="table-paginator-size">
                <Select
                  items={pageSizeOptions.map((sizeOption) => ({
                    id: String(sizeOption),
                    label: String(sizeOption)
                  }))}
                  value={[String(effectivePageSize)]}
                  disabled={pagination.isLoading ?? false}
                  usePortal
                  ariaLabel={labels?.rowsPerPage ?? 'Rows per page'}
                  testId={pagination.testId && `${pagination.testId}-page-size`}
                  onchange={(selectedSizes) => {
                    if (selectedSizes.length > 0) {
                      handlePageSizeChange(Number(selectedSizes[0]));
                    }
                  }}
                />
              </span>
            {/if}
            {#if !hideSteppers}
              <Pagination
                ariaLabel={labels?.pageNavigation ??
                  (tableTitle ? `${tableTitle} pagination` : 'Pagination')}
                totalPages={paginationTotalPages}
                currentPage={effectivePage}
                hasMore={pagination.hasMore ?? false}
                disabled={pagination.isLoading ?? false}
                testId={pagination.testId && `${pagination.testId}-pages`}
                prevButtonTestId={pagination.prevButtonTestId}
                nextButtonTestId={pagination.nextButtonTestId}
                onchange={handlePageChange}
                onloadmore={pagination.onLoadMore}
              />
            {/if}
          </span>
        {/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  /* ── Title ─────────────────────────────────────────────────────────────── */
  .table-title {
    margin: var(--table-title-margin, 0px 0px 12px 0px);
    font-size: var(--table-title-font-size, var(--table-tile-font-size, 18px));
    font-weight: var(--table-title-font-weight, 600);
    /* Unlike .table-content, a heading legitimately has no background of its
       own -- it sits directly on whatever surface the consumer places it on.
       The old #111827 literal ignored that surface entirely: on a dark page
       it measured a contrast of 1.03 against #1a1a26, i.e. invisible. `color`
       already inherits by default, so `inherit` states that explicitly and
       lets the title track its container's text colour; `currentColor` would
       resolve to the same value here (the spec special-cases it to mean
       exactly `inherit` for the `color` property) but reads as if it were
       referencing a colour set elsewhere on this rule, which it isn't. */
    color: var(--table-title-color, inherit);
    font-family: var(--table-title-font-family, inherit);
    padding: var(--table-title-padding);
  }

  /* ── C2-3 Search bar ────────────────────────────────────────────────────── */
  .table-search {
    display: flex;
    align-items: center;
    gap: var(--table-search-gap, 8px);
    padding: var(--table-search-padding, 8px 12px);
    border: var(--table-search-border, 1px solid #e5e7eb);
    border-radius: var(--table-search-border-radius, var(--radius, 4px));
    background-color: var(--table-search-background, #ffffff);
    margin-bottom: var(--table-search-margin-bottom, 8px);
  }

  .table-search-icon {
    display: inline-flex;
    align-items: center;
    color: var(--table-search-icon-color, #9ca3af);
    flex-shrink: 0;
  }

  .table-search-icon :global(svg) {
    width: var(--table-search-icon-size, 16px);
    height: var(--table-search-icon-size, 16px);
  }

  .table-search-input {
    flex: 1;
    border: none;
    outline: none;
    background: transparent;
    font-size: var(--table-search-font-size, 14px);
    color: var(--table-search-color, #111827);
    min-width: 0;
  }

  .table-search-input:focus-visible {
    outline: 2px solid var(--table-focus-outline-color, #3b82f6);
    outline-offset: 2px;
    border-radius: var(--table-search-focus-border-radius, var(--radius, 4px));
  }

  .table-search-input::placeholder {
    color: var(--table-search-placeholder-color, #4b5563);
  }

  /* Hide browser-default clear button on search inputs */
  .table-search-input::-webkit-search-cancel-button {
    display: none;
  }

  .table-search-clear {
    display: inline-flex;
    align-items: center;
    padding: 2px;
    border: none;
    background: transparent;
    color: var(--table-search-clear-color, #6b7280);
    cursor: pointer;
    border-radius: 4px;
    flex-shrink: 0;
  }

  .table-search-clear:hover {
    color: var(--table-search-clear-hover-color, #111827);
    background-color: var(--table-search-clear-hover-background, rgba(0, 0, 0, 0.05));
  }

  .table-search-clear :global(svg) {
    width: var(--table-search-clear-icon-size, 14px);
    height: var(--table-search-clear-icon-size, 14px);
  }

  .table-header-inline-search {
    display: inline-flex;
    align-items: center;
    gap: var(--table-inline-search-gap, 6px);
    margin-left: auto;
  }

  .table-inline-search-trigger {
    --button-color: transparent;
    --button-border: none;
    --button-padding: var(--table-inline-search-trigger-padding, 4px);
    --button-text-color: var(--table-inline-search-icon-color, #9ca3af);
  }

  .table-inline-search-trigger :global(svg) {
    width: var(--table-inline-search-icon-size, 16px);
    height: var(--table-inline-search-icon-size, 16px);
    display: block;
  }

  .table-inline-search-input {
    --input-margin: 0;
    width: var(--table-inline-search-input-width, 160px);
  }

  .table-inline-search-clear {
    --button-color: transparent;
    --button-border: none;
    --button-padding: var(--table-inline-search-clear-padding, 2px);
    --button-text-color: var(--table-inline-search-clear-color, #6b7280);
  }

  .table-inline-search-clear :global(svg) {
    width: var(--table-inline-search-clear-icon-size, 14px);
    height: var(--table-inline-search-clear-icon-size, 14px);
  }

  /* ── Container ──────────────────────────────────────────────────────────── */
  /* `hidden` is the default because it is what clips the table's corners to
     this element's border-radius; without it the first and last cells square
     off over the rounded border. A consumer who needs the container itself to
     scroll sideways sets this to `auto` and accepts that trade. Note the
     scrollable variant below sets `overflow-y`, and per the CSS overflow spec
     a `visible` on one axis computes to `auto` when the other is not visible,
     so `visible` here does not survive on a scrollable table. */
  .table-container {
    border: var(--table-border, 1px solid #e5e7eb);
    border-radius: var(--table-border-radius, var(--radius, 4px));
    width: var(--table-container-width, 100%);
    overflow: var(--table-container-overflow, hidden);
  }

  .scrollable-table {
    height: var(--table-container-height, 143px);
    overflow-y: auto;
  }

  .table-scroll-shell {
    position: relative;
    min-width: 0;
  }

  /* Edge scrims: fade the clipped side of the table into its background so
     hidden columns read as "more content this way". Class-driven from live
     scroll state — never shown when the table fits. pointer-events: none
     keeps cells under the fade clickable; z-index 2 paints above sticky
     headers (z-index 1). */
  .table-scroll-shell::before,
  .table-scroll-shell::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: var(--table-scroll-scrim-width, 32px);
    opacity: 0;
    pointer-events: none;
    transition: opacity
      var(
        --table-scroll-scrim-transition-duration,
        var(--duration-base, var(--motion-duration, 0.2s))
      )
      var(--table-scroll-scrim-transition-easing, var(--motion-easing, ease));
    z-index: 2;
  }

  .table-scroll-shell::before {
    left: 0;
    border-radius: var(--table-border-radius, var(--radius, 4px)) 0 0
      var(--table-border-radius, var(--radius, 4px));
    background: linear-gradient(to right, var(--table-scroll-scrim-color, #ffffff), transparent);
  }

  .table-scroll-shell::after {
    right: 0;
    border-radius: 0 var(--table-border-radius, var(--radius, 4px))
      var(--table-border-radius, var(--radius, 4px)) 0;
    background: linear-gradient(to left, var(--table-scroll-scrim-color, #ffffff), transparent);
  }

  .table-scroll-shell.scrollable-left::before {
    opacity: 1;
  }

  .table-scroll-shell.scrollable-right::after {
    opacity: 1;
  }

  .table-scroll {
    overflow-x: auto;
    min-width: 0;
    scrollbar-width: thin;
  }

  table {
    width: var(--table-width, 100%);
    border-collapse: var(--table-border-collapse, collapse);
  }

  .table-header,
  .table-content {
    border: var(--table-inner-border, none);
    padding: var(--table-padding, 12px 16px);
    text-align: var(--table-text-align, left);
    width: var(--table-column-width);
    /* Wrap at word boundaries; only a single word wider than the column may
       split as a last resort. break-word (not anywhere) keeps each column's
       min-content width at its longest word, so ordinary labels never split
       mid-word — the old break-all default did. Opt back in per consumer via
       --table-word-break / --table-overflow-wrap. */
    word-break: var(--table-word-break, normal);
    overflow-wrap: var(--table-overflow-wrap, break-word);
  }

  .scrollable-content {
    overflow-y: auto;
    height: var(--scrollable-column-height, 20px);
  }

  .table-header {
    background-color: var(--table-header-background, var(--table-header-border-bgcolor, #f9fafb));
    font-size: var(--table-header-font-size, 13px);
    font-family: var(--table-header-font-family, inherit);
    font-weight: var(--table-header-font-weight, 600);
    letter-spacing: var(--table-header-letter-spacing, 0.02em);
    text-transform: var(--table-header-text-transform, inherit);
    color: var(--table-header-color, var(--table-header-font-color, #6b7280));
    border-bottom: var(--table-header-border, var(--table-inner-border, none));
  }

  .table-header-content {
    display: flex;
    align-items: center;
    gap: 4px;
    justify-content: var(--table-header-justify, flex-start);
  }

  .table-header-label {
    text-decoration: var(--table-header-tooltip-underline, underline dotted);
    text-underline-offset: 2px;
    cursor: help;
  }

  .table-header-label-plain {
    text-decoration: none;
  }

  .table-header-filter {
    display: inline-flex;
    align-items: center;
  }

  .table-header-filter-trigger {
    --button-color: transparent;
    --button-border: none;
    --button-padding: 2px;
    --button-margin: 0;
    --button-width: fit-content;
    --button-height: fit-content;
    --button-text-color: var(--table-sort-button-color, inherit);
    --button-border-radius: 4px;
    --button-hover-color: var(--table-sort-button-hover-background, rgba(0, 0, 0, 0.05));
    display: inline-flex;
    align-items: center;
    opacity: var(--table-sort-idle-opacity, 0.5);
  }

  .table-header-filter-trigger:hover {
    opacity: var(--table-sort-idle-hover-opacity, 0.85);
  }

  .table-header-filter-active {
    opacity: 1;
    color: var(--table-filter-active-color, #2563eb);
  }

  .table-header-filter-icon :global(svg) {
    width: var(--table-sort-icon-size, 14px);
    height: var(--table-sort-icon-size, 14px);
    display: block;
  }

  .table-cell-clamp {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .table-header-sticky {
    position: sticky;
    top: var(--table-header-sticky-top, 0);
    z-index: 1;
  }

  .table-content {
    /* The terminal #ffffff matters as much as the colour beside it. Without it
       the whole declaration is invalid at computed-value time when neither
       variable is set, so the cell falls back to `transparent` and inherits
       whatever surface it lands on -- while `color` still resolves to a
       hardcoded near-black. On a dark page that is #111827 on #1a1a26: a
       measured contrast of 1.03, i.e. invisible. The header row never had the
       bug because it pairs its colour with a background of its own. */
    background-color: var(--table-content-background, var(--table-content-border-bgcolor, #ffffff));
    font-size: var(--table-content-font-size, 14px);
    font-family: var(--table-content-font-family, inherit);
    color: var(--table-content-color, var(--table-content-font-color, #111827));
  }

  /* Column highlight (TableColumn.highlighted). Row hover keeps higher
     specificity and row selection is declared later at equal specificity, so
     both row states paint over the column wash. */
  .table-header.table-col-highlighted {
    background-color: var(
      --table-col-highlight-header-background,
      var(--table-col-highlight-background, #f3f9ff)
    );
  }

  .table-content.table-col-highlighted {
    background-color: var(--table-col-highlight-background, #f3f9ff);
  }

  .table-row {
    border-bottom: var(--table-row-border, 1px solid #f3f4f6);
    background-color: var(--table-row-background);
  }

  .table-row:last-child {
    border-bottom: var(--table-row-last-border, none);
  }

  .table-row:nth-child(even) {
    background-color: var(--table-row-alt-background, var(--table-row-background));
  }

  .table-row:hover {
    background-color: var(--table-row-hover-background);
  }

  .table-row:hover > .table-content {
    background-color: var(
      --table-row-hover-background,
      var(--table-content-background, var(--table-content-border-bgcolor))
    );
  }

  .table-row-clickable {
    cursor: pointer;
  }

  .table-row-clickable:focus-visible {
    outline: 2px solid var(--table-focus-outline-color, #3b82f6);
    outline-offset: -2px;
  }

  /* C2-1: Selected row highlight */
  .table-row-selected {
    background-color: var(--table-row-selected-background, #eff6ff);
  }

  .table-row-selected > .table-content {
    background-color: var(--table-row-selected-background, #eff6ff);
  }

  /* Summary/period-total row (summaryRowIndex): both the row and its cells,
     since a themed --table-content-background would otherwise paint over a
     row-level background. Falls back to the regular cell background. */
  .table-summary-row {
    background-color: var(--table-summary-row-background, var(--table-content-background));
  }

  .table-summary-row > .table-content {
    background-color: var(--table-summary-row-background, var(--table-content-background));
  }

  /* ── C2-1 Checkbox column ───────────────────────────────────────────────── */
  /* The column renders the library Checkbox. The table's own --table-checkbox-*
     tokens stay the public API and are bridged onto Checkbox's --checkbox-*
     variables here, so a consumer theming the table keeps working and a
     consumer theming Checkbox app-wide is overridden only inside the table. */
  .table-checkbox-col {
    width: var(--table-checkbox-col-width, 44px);
    padding: var(--table-checkbox-col-padding, 12px 12px);
    --checkbox-container-gap: 0;
    --checkbox-size: var(--table-checkbox-size, 18px);
    --checkbox-border: var(--table-checkbox-border, 2px solid #9ca3af);
    --checkbox-border-radius: var(--table-checkbox-border-radius, var(--radius, 4px));
    --checkbox-background: var(--table-checkbox-background, transparent);
    --checkbox-hover-border-color: var(--table-checkbox-hover-border-color, #6b7280);
    --checkbox-checked-background: var(--table-checkbox-checked-background, #2563eb);
    --checkbox-checked-border: var(
      --table-checkbox-checked-border,
      2px solid var(--table-checkbox-checked-border-color, #2563eb)
    );
    --checkbox-indeterminate-background: var(--table-checkbox-indeterminate-background, #2563eb);
    --checkbox-indeterminate-border: var(
      --table-checkbox-indeterminate-border,
      2px solid var(--table-checkbox-indeterminate-border-color, #2563eb)
    );
    --checkbox-disabled-opacity: var(--table-checkbox-disabled-opacity, 0.4);
    --checkbox-focus-ring: var(--table-checkbox-focus-ring, 0 0 0 3px rgba(59, 130, 246, 0.3));
    --checkbox-icon-size: var(--table-checkbox-icon-size, 12px);
    --checkbox-checkmark-color: var(--table-checkbox-icon-color, #ffffff);
    --checkbox-dash-color: var(--table-checkbox-icon-color, #ffffff);
    /* Named so a consumer can reach it. Table sets the Checkbox child's token
       directly, and a rule on the element beats anything declared at :root, so
       through <sui-table> the selection checkboxes' transition could not be
       slowed or stopped by any means -- custom properties are the only route
       across a shadow boundary and this one was already spoken for. */
    --checkbox-transition: var(
      --table-checkbox-transition,
      var(--duration-quick, var(--motion-duration, 0.15s))
    );
  }

  /* ── Sort button ────────────────────────────────────────────────────────── */
  .sort-button {
    --button-color: transparent;
    --button-border: none;
    --button-padding: 2px;
    --button-margin: 0;
    --button-text-color: var(--table-sort-button-color, inherit);
    --button-border-radius: 4px;
    --button-width: fit-content;
    --button-height: fit-content;
    --button-hover-color: var(--table-sort-button-hover-background, rgba(0, 0, 0, 0.05));
    --button-hover-text-color: var(
      --table-sort-button-hover-color,
      var(--table-sort-button-color, inherit)
    );
    display: inline-flex;
    align-items: center;
    line-height: 1;
  }

  .sort-button :global(.sort-icon) {
    display: inline-flex;
    align-items: center;
  }

  /* The sorted-direction half paints via currentColor; without an explicit
     color it inherits the Button's text color (white on the default button
     theme), which disappears on light headers. Default to the design
     system's active blue. */
  .sort-button :global(.sort-icon:not(.sort-icon-idle)) {
    color: var(--table-sort-active-color, #1b85ff);
  }

  .sort-button :global(.sort-icon svg) {
    width: var(--table-sort-icon-size, 14px);
    height: var(--table-sort-icon-size, 14px);
    display: block;
  }

  /* Two-tone state painting. The shared sort-default.svg asset stays
     color-agnostic (fill="currentColor", like every other icon asset); the
     state colors live here. All halves default to the inactive fill, then
     the sorted direction's half is released back to currentColor (the
     active color above). Path order in the asset is up-chevron first,
     down-chevron second. */
  .sort-button :global(.sort-icon svg path) {
    fill: var(--table-sort-inactive-color, #c7c7c7);
  }

  .sort-button :global(.sort-icon-asc svg path:first-child),
  .sort-button :global(.sort-icon-desc svg path:last-child) {
    fill: currentColor;
  }

  /* The design system draws every sort state fully opaque — faintness comes
     from the glyph fills (inactive halves #C7C7C7, active direction
     currentColor), never from transparency. The opacity vars remain for
     consumers that prefer a fade but now default to solid; hover steps the
     inactive halves to the design system's hover gray. */
  .sort-button :global(.sort-icon-idle) {
    opacity: var(--table-sort-idle-opacity, 1);
  }

  .sort-button:hover :global(.sort-icon-idle) {
    opacity: var(--table-sort-idle-hover-opacity, 1);
    --table-sort-inactive-color: var(--table-sort-hover-color, #797979);
  }

  /* ── Empty ──────────────────────────────────────────────────────────────── */
  .table-empty {
    padding: var(--table-empty-padding, 32px 24px);
    text-align: center;
    color: var(--table-empty-color, #9ca3af);
  }

  /* ── Footer ─────────────────────────────────────────────────────────────── */
  .table-footer {
    border-top: var(--table-footer-border, 1px solid #e5e7eb);
    padding: var(--table-footer-padding, 8px 16px);
    background-color: var(--table-footer-background, transparent);
  }

  .table-paginator {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--table-paginator-gap, 12px);
    flex-wrap: wrap;
  }

  .table-paginator-range {
    font-size: var(--table-paginator-range-font-size, 13px);
    color: var(--table-paginator-range-color, #6b7280);
    font-variant-numeric: tabular-nums;
  }

  /* The outer row wraps, so the controls row has to as well: in a container
     narrower than the select and stepper need (a Modal at phone width) the
     footer would clip Next under .table-container's overflow. The stepper
     wraps too, because moving the select to its own line is not enough when
     the stepper alone is wider than the host. Wrapped lines start-align, like
     the outer row's. Nothing changes while the controls fit on one line. */
  .table-paginator-controls {
    display: flex;
    align-items: center;
    gap: var(--table-paginator-gap, 12px);
    flex-wrap: wrap;
    min-width: 0;
  }

  .table-paginator-controls :global(.pagination) {
    flex-wrap: wrap;
  }

  .table-paginator-size {
    display: inline-flex;
    min-width: var(--table-paginator-size-width, 72px);
    /* Select's standalone defaults (40px min-height, 8px 12px padding) render
       58px tall next to the 36px pagination buttons sharing this row. Match the
       steppers instead of towering over them. */
    --select-trigger-min-height: var(--table-paginator-size-height, 36px);
    --select-trigger-padding: var(--table-paginator-size-padding, 0 8px);
  }

  /* ── Toolbar (bulk actions) ─────────────────────────────────────────────── */
  .table-toolbar {
    display: flex;
    align-items: center;
    gap: var(--table-toolbar-gap, 12px);
    padding: var(--table-toolbar-padding, 8px 12px);
    border: var(--table-toolbar-border, 1px solid #e5e7eb);
    border-radius: var(--table-toolbar-border-radius, var(--radius, 4px));
    background-color: var(--table-toolbar-background, #f9fafb);
    margin-bottom: var(--table-toolbar-margin-bottom, 8px);
  }

  /* ── Row-number column ──────────────────────────────────────────────────── */
  .table-row-number-col {
    width: var(--table-row-number-col-width, 48px);
    color: var(--table-row-number-color, #6b7280);
    font-variant-numeric: tabular-nums;
    text-align: var(--table-row-number-align, var(--table-text-align, left));
  }

  /* ── Accessibility ──────────────────────────────────────────────────────── */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    clip-path: inset(50%);
    white-space: nowrap;
    border-width: 0;
  }

  /* ── Mobile record cards (opt-in via `mobileCardLayout`) ──────────────────
     The label span is always in the DOM -- rendering it only under the media
     query below would mean an AT that queries computed style rather than
     layout (or a print stylesheet, or a future breakpoint change) sees no
     label at all until the exact 640px condition is re-evaluated. Keeping the
     element and toggling `display` is what lets `aria-hidden` on it (see the
     template) stay meaningful at every width: hidden today, but never a
     generated-content trick that could not carry that attribute in the first
     place. */
  .table-mobile-label {
    display: none;
  }

  /* The breakpoint is a literal, not `var(--table-mobile-breakpoint)`: a
     custom property can't be read inside an `@media` condition (only inside
     a declaration value), so a themable breakpoint was never on the table --
     documented in docs/Table.md rather than silently unsupported. */
  @media (max-width: 640px) {
    /* `display: table` (and its `-row`/`-cell`/etc. companions) is what gives
       a table its IMPLICIT header/cell ARIA semantics -- switching every one
       of these to `block` for the stacked-card look throws that away, which
       is exactly why `mobileRole()` in the script restates it explicitly as
       `table`/`rowgroup`/`row`/`columnheader`/`cell` on the elements below.
       Without both halves this rule would silently turn every consumer's
       table into an AX-tree list the moment their viewport narrowed. */
    .table-mobile-cards table,
    .table-mobile-cards thead,
    .table-mobile-cards tbody,
    .table-mobile-cards tr,
    .table-mobile-cards th,
    .table-mobile-cards td {
      display: block;
      width: 100%;
      /* `width: 100%` is the card's outer width only if padding and border are
         inside it: the card row has both, so under content-box it was 26px wider
         than the table and its right edge ran past the column. */
      box-sizing: border-box;
    }

    /* Headers are not shown as a row anymore -- their text now repeats per
       card as the `.table-mobile-label` beside each value -- but they stay
       in the DOM (not `display: none`) so `role="columnheader"` continues
       naming its `role="cell"` for any reading that still associates the
       two by DOM structure rather than only by the label span's text. */
    .table-mobile-cards thead {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      clip-path: inset(50%);
      white-space: nowrap;
      border-width: 0;
    }

    /* A screen-reader-only header must not conceal operative sort or select-all
       controls. Keep those headers visible above the record cards, with the same
       controls, names and table relationships used at desktop width. */
    .table-mobile-cards thead.mobile-controls {
      position: static;
      width: 100%;
      height: auto;
      overflow: visible;
      clip: auto;
      clip-path: none;
      white-space: normal;
    }

    /* The horizontal-scroll affordance this table uses at desktop width (see
       .table-scroll / .table-scroll-shell above) has nothing to scroll once
       every cell is a full-width block, and a lingering scrim would fade a
       card edge that no longer clips anything. */
    .table-mobile-cards .table-scroll {
      overflow-x: visible;
    }

    .table-mobile-cards .table-scroll-shell::before,
    .table-mobile-cards .table-scroll-shell::after {
      display: none;
    }

    .table-mobile-cards tbody tr.table-row {
      border: var(--table-mobile-card-border, 1px solid #e5e7eb);
      border-radius: var(
        --table-mobile-card-radius,
        var(--table-border-radius, var(--radius, 4px))
      );
      padding: var(--table-mobile-card-padding, 12px);
      margin-block-end: var(--table-mobile-card-gap, 12px);
    }

    .table-mobile-cards tbody tr.table-row:last-child {
      margin-block-end: 0;
    }

    /* Each cell becomes a label/value pair instead of a table column; the
       label span (hidden above) is the only thing `display: inline` turns
       back on inside this query. */
    .table-mobile-cards td.table-content {
      display: flex;
      align-items: baseline;
      gap: var(--table-mobile-label-gap, 8px);
      border: none;
    }

    .table-mobile-cards .table-mobile-label {
      display: inline;
      flex: 0 0 var(--table-mobile-label-width, 40%);
      font-weight: var(--table-mobile-label-font-weight, 600);
      color: var(--table-mobile-label-color, #6b7280);
    }

    .table-mobile-cards .table-mobile-value,
    .table-mobile-cards td.table-content > div {
      flex: 1 1 auto;
      min-width: 0;
    }
  }
</style>
