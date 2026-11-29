<script lang="ts">
  import Table from '#lib/Table/Table.svelte';
  import PlainTable from '#lib/Table/PlainTable.svelte';
  import Pill from '#lib/Pill/Pill.svelte';
  import Button from '#lib/Button/Button.svelte';
  import Menu from '#lib/Menu/Menu.svelte';
  import type { JSONValue } from 'type-decoder';
  import type { TableColumn, TableRow, TableSortState } from '#lib/Table/properties.js';

  let clickedRow = $state<string | null>(null);
  let currentPage = $state(1);
  const totalPages = 3;
  let lastCellTestId = $state<string | null>(null);
  let builtinsOpened = $state(false);
  let interactiveOpened = $state(false);

  function handleRowClick(rowIndex: number, rowData: unknown[]) {
    clickedRow = `Row ${rowIndex}: ${rowData[0]}`;
  }

  function getRowTestId(row: JSONValue[], rowIndex: number): string {
    return `row-${rowIndex}`;
  }

  function getCellTestId(row: JSONValue[], _cell: JSONValue, rowIndex: number): string {
    return `cell-${rowIndex}-${String(row[0]).toLowerCase().replace(/\s+/g, '-')}`;
  }

  const statusClasses: Record<string, string> = {
    Active: 'pill-success',
    Pending: 'pill-warning',
    Inactive: 'pill-error',
    Review: 'pill-info'
  };

  const scrollableData: Array<[string, string, number, string]> = [
    ['Alice Johnson', 'Engineering', 94, 'Active'],
    ['Bob Smith', 'Design', 78, 'Pending'],
    ['Carol White', 'Marketing', 65, 'Inactive'],
    ['Dan Brown', 'Engineering', 88, 'Review'],
    ['Eve Davis', 'Sales', 92, 'Active'],
    ['Frank Miller', 'Engineering', 71, 'Pending'],
    ['Grace Lee', 'Marketing', 85, 'Active'],
    ['Hank Wilson', 'Design', 69, 'Inactive'],
    ['Ivy Chen', 'Sales', 91, 'Active'],
    ['Jack Taylor', 'Engineering', 76, 'Review']
  ];

  // ── Checkbox selection demos ─────────────────────────────────────────────────
  let multipleSelectedIds = $state<Set<string>>(new Set());
  let singleSelectedId = $state<string | null>(null);

  const employeeData: Array<[string, string, string]> = [
    ['Alice Johnson', 'Engineering', 'Staff Engineer'],
    ['Bob Smith', 'Design', 'Product Designer'],
    ['Carol White', 'Marketing', 'Growth Lead'],
    ['Dan Brown', 'Engineering', 'Senior Engineer'],
    ['Eve Davis', 'Sales', 'Account Executive']
  ];

  // ── Search demos ─────────────────────────────────────────────────────────────
  let serverSearchTerm = $state('');

  // Simulate server-side rows reacting to the search term
  const allProductRows: Array<[string, string, string]> = [
    ['MacBook Pro 16"', 'Laptops', '$3,499'],
    ['MacBook Air M3', 'Laptops', '$1,299'],
    ['iPhone 15 Pro', 'Phones', '$999'],
    ['iPhone 15', 'Phones', '$799'],
    ['iPad Pro 13"', 'Tablets', '$1,099'],
    ['AirPods Pro 2', 'Audio', '$249'],
    ['Apple Watch S9', 'Wearables', '$399']
  ];

  let serverFilteredRows = $derived(
    serverSearchTerm.trim() === ''
      ? allProductRows
      : allProductRows.filter((row) =>
          row.some((cell) => cell.toLowerCase().includes(serverSearchTerm.trim().toLowerCase()))
        )
  );

  const inlineSearchColumns: TableColumn[] = [
    { id: 'value', label: 'Phone Number (4)', testId: 'inline-search-value' },
    { id: 'action', label: '' }
  ];

  const inlineSearchRows: TableRow[] = [
    { value: '7740027120', action: null },
    { value: '9876543210', action: null },
    { value: '8123456789', action: null },
    { value: '9998887776', action: null }
  ];

  // ── onCellChange wiring demo ─────────────────────────────────────────────────
  let editableRows = $state<Array<[string, string]>>([
    ['Alice Johnson', 'Engineering'],
    ['Bob Smith', 'Design'],
    ['Carol White', 'Marketing']
  ]);

  const handleCellChange = (rowIndex: number, colIndex: number, newValue: JSONValue): void => {
    editableRows = editableRows.map((row, idx) => {
      if (idx !== rowIndex) {
        return row;
      }
      const nextRow: [string, string] = [row[0], row[1]];
      nextRow[colIndex] = String(newValue ?? '');
      return nextRow;
    });
  };

  // ── Keyed column model demos ─────────────────────────────────────────────────
  const keyedColumns: TableColumn[] = [
    { id: 'name', label: 'Name' },
    { id: 'email', label: 'Email' },
    { id: 'role', label: 'Role' }
  ];

  const keyedRows: TableRow[] = [
    { name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin' },
    { name: 'Bob Smith', email: 'bob@example.com', role: 'Editor' },
    { name: 'Carol White', email: 'carol@example.com', role: 'Viewer' }
  ];

  const featureColumns: TableColumn[] = [
    { id: 'name', label: 'Name', testId: 'keyed-header-name' },
    { id: 'department', label: 'Department', sortable: false },
    { id: 'status', label: 'Status', type: 'custom', cell: keyedStatusCell }
  ];

  const featureRows: TableRow[] = [
    { name: 'Alice Johnson', department: 'Engineering', status: 'Active' },
    { name: 'Bob Smith', department: 'Design', status: 'Pending' },
    { name: 'Carol White', status: 'Inactive' }
  ];

  // ── Built-in cell renderers demo ─────────────────────────────────────────────
  let toggledRow = $state<string | null>(null);

  const builtinColumns: TableColumn[] = [
    { id: 'plan', label: 'Plan', type: 'two-line-text' },
    { id: 'state', label: 'State', type: 'tag', testId: 'builtin-state' },
    { id: 'channels', label: 'Channels', type: 'tag-array', testId: 'builtin-channels' },
    { id: 'owners', label: 'Owners', type: 'avatar-stack' },
    {
      id: 'revenue',
      label: 'Revenue',
      type: 'compare',
      align: 'right',
      highlighted: true,
      testId: 'builtin-revenue'
    },
    {
      id: 'active',
      label: 'Active',
      type: 'toggle',
      sortable: false,
      onToggle: (rowIndex, checked) => {
        toggledRow = `row ${rowIndex} → ${checked}`;
      }
    },
    { id: 'docs', label: 'Docs', type: 'link', sortable: false, testId: 'builtin-docs' }
  ];

  const builtinRows: TableRow[] = [
    {
      plan: { text1: 'Growth Monthly', text2: 'PLN-0042' },
      state: { text: 'Active', classes: 'pill-success', testId: 'builtin-state-0' },
      channels: [
        { text: 'Web', classes: 'pill-info', testId: 'builtin-channels-web-0' },
        { text: 'App', classes: 'pill-info', testId: 'builtin-channels-app-0' }
      ],
      owners: {
        items: [
          { id: 'u1', label: 'alice' },
          { id: 'u2', label: 'bob' }
        ]
      },
      revenue: { primary: '₹4,938.10', comparison: '₹4,100.00', trendPercent: 20 },
      active: { checked: true, ariaLabel: 'Toggle Growth Monthly', testId: 'builtin-toggle-0' },
      docs: { url: 'https://example.com/plans/42', label: 'plans/42' }
    },
    {
      plan: { text1: 'Starter Annual', text2: 'PLN-0007' },
      state: { text: 'Paused', classes: 'pill-warning', testId: 'builtin-state-1' },
      channels: [{ text: 'Web', classes: 'pill-info', testId: 'builtin-channels-web-1' }],
      owners: {
        items: [
          { id: 'u1', label: 'carol' },
          { id: 'u2', label: 'dan' },
          { id: 'u3', label: 'eve' },
          { id: 'u4', label: 'frank' },
          { id: 'u5', label: 'grace' },
          { id: 'u6', label: 'hank' }
        ]
      },
      revenue: { primary: '₹1,200.00', comparison: '₹1,500.00', trendPercent: -20 },
      active: { checked: false, ariaLabel: 'Toggle Starter Annual', testId: 'builtin-toggle-1' },
      docs: { url: 'https://example.com/plans/7', copyable: false }
    },
    {
      plan: { text1: 'Legacy', text2: 'PLN-0001' },
      state: { text: 'Expired', classes: 'pill-error', testId: 'builtin-state-2' },
      channels: [],
      owners: { items: [] },
      revenue: 'n/a',
      active: { checked: false },
      docs: null
    }
  ];

  // ── Interactive cell renderers demo ──────────────────────────────────────────
  let interactiveLog = $state('none');
  let rowClickLog = $state('none');

  const demoDotIcon =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'><circle cx='8' cy='8' r='8' fill='%2394a3b8'/></svg>";

  const demoEditIcon =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'><path d='M11.3 1.9a1.6 1.6 0 0 1 2.8 2.8l-8.6 8.6-3.4.9.9-3.4z' fill='none' stroke='%23626262' stroke-width='1.4' stroke-linejoin='round'/></svg>";

  const interactiveColumns: TableColumn[] = [
    { id: 'name', label: 'Name', testId: 'demo-name' },
    {
      id: 'tier',
      label: 'Tier',
      type: 'select',
      sortable: false,
      onSelect: (rowIndex, selectedId) => {
        interactiveLog = `select r${rowIndex} → ${selectedId}`;
      }
    },
    {
      id: 'note',
      label: 'Note',
      type: 'input',
      sortable: false,
      onInput: (rowIndex, newValue) => {
        interactiveLog = `input r${rowIndex} → ${newValue}`;
      }
    },
    {
      id: 'action',
      label: 'Action',
      type: 'button',
      sortable: false,
      onButtonClick: (rowIndex) => {
        interactiveLog = `button r${rowIndex}`;
      }
    },
    {
      id: 'manage',
      label: 'Manage',
      type: 'action-group',
      sortable: false,
      testId: 'demo-manage',
      onPrimaryAction: (rowIndex) => {
        interactiveLog = `primary r${rowIndex}`;
      },
      onMenuAction: (rowIndex, itemId) => {
        interactiveLog = `menu r${rowIndex} → ${itemId}`;
      }
    },
    {
      id: 'more',
      label: 'More',
      type: 'popup-menu',
      sortable: false,
      testId: 'demo-more',
      onMenuAction: (rowIndex, itemId) => {
        interactiveLog = `popup r${rowIndex} → ${itemId}`;
      }
    }
  ];

  const interactiveRows: TableRow[] = [
    {
      name: 'Growth Monthly',
      tier: {
        options: [
          { id: 'basic', label: 'Basic' },
          { id: 'pro', label: 'Pro' }
        ],
        selectedId: 'pro',
        testId: 'demo-tier-0',
        itemTestId: 'demo-tier-option'
      },
      note: { value: 'renews in June', testId: 'demo-note-0' },
      action: {
        iconUrl: demoEditIcon,
        ariaLabel: 'Edit Growth Monthly',
        testId: 'demo-renew-0'
      },
      manage: {
        primaryButton: { text: 'Edit', testId: 'demo-edit-0' },
        menuItems: [
          { id: 'duplicate', label: 'Duplicate' },
          { id: 'delete', label: 'Delete', danger: true }
        ]
      },
      more: { items: [{ id: 'archive', label: 'Archive' }] }
    },
    {
      name: 'Starter Annual',
      tier: {
        options: [
          { id: 'basic', label: 'Basic' },
          { id: 'pro', label: 'Pro' }
        ],
        selectedId: 'basic',
        testId: 'demo-tier-1'
      },
      note: {
        value: '',
        placeholder: 'Add note',
        testId: 'demo-note-1',
        validationPattern: '^\\d+$',
        onErrorMessage: 'Digits only',
        ariaLabel: 'Note for Starter Annual',
        iconUrl: demoDotIcon
      },
      action: { text: 'Renew', disabled: true, testId: 'demo-renew-1' },
      manage: { menuItems: [{ id: 'delete', label: 'Delete', danger: true }] },
      more: { items: [{ id: 'archive', label: 'Archive' }] }
    }
  ];

  // ── Header metadata + getSortValue demo ──────────────────────────────────────
  let metaFilterValue = $state<string | null>(null);

  const metaRowsAll: TableRow[] = [
    {
      id: 'ORD-9f3k2m8x7c1v5b9n4q6w2e',
      name: 'alice',
      amount: '₹4,938.10',
      status: 'Active'
    },
    { id: 'ORD-2', name: 'Bob', amount: '₹19,752.40', status: 'Paused' },
    { id: 'ORD-3', name: 'carol', amount: '₹1,200.00', status: 'Active' }
  ];

  let metaRows = $derived(
    metaFilterValue === null
      ? metaRowsAll
      : metaRowsAll.filter((row) => String(row.status).toLowerCase() === metaFilterValue)
  );

  let metaColumns = $derived<TableColumn[]>([
    { id: 'id', label: 'Order', maxWidth: '120px', testId: 'meta-id' },
    { id: 'name', label: 'Name', tooltip: 'Customer display name', testId: 'meta-name' },
    {
      id: 'amount',
      label: 'Amount',
      align: 'right',
      testId: 'meta-amount',
      getSortValue: (row) => Number(String(row.amount).replace(/[₹,]/g, ''))
    },
    {
      id: 'status',
      label: 'Status',
      sortable: false,
      testId: 'meta-status',
      filter: {
        options: [
          { label: 'Active', value: 'active' },
          { label: 'Paused', value: 'paused' }
        ],
        selectedValue: metaFilterValue,
        onFilterChange: (newValue) => {
          metaFilterValue = newValue;
        }
      }
    }
  ]);

  // ── Server-mode sort demo ────────────────────────────────────────────────────
  let serverSortLog = $state('none');
  let serverRows = $state<TableRow[]>([
    { name: 'Gamma', score: 30 },
    { name: 'Alpha', score: 10 },
    { name: 'Beta', score: 20 }
  ]);

  const serverColumns: TableColumn[] = [
    { id: 'name', label: 'Name', sortable: false, testId: 'srv-sort-name' },
    { id: 'score', label: 'Score', testId: 'srv-sort-score' }
  ];

  const handleServerSort = (colIndex: number, direction: 'asc' | 'desc'): void => {
    serverSortLog = `col ${colIndex} ${direction}`;
    serverRows = [...serverRows].sort(
      (rowA, rowB) => (Number(rowA.score) - Number(rowB.score)) * (direction === 'asc' ? 1 : -1)
    );
  };

  // ── Controlled sort + controlled search demo ──────────────────────────
  // Stands in for sort/search state a real consumer holds elsewhere — a URL, a
  // saved view, a server query — and restores into the built-in header.
  const controlledColumns: TableColumn[] = [
    { id: 'name', label: 'Name', testId: 'ctrl-name' },
    { id: 'score', label: 'Score', testId: 'ctrl-score' }
  ];

  const controlledRows: TableRow[] = [
    { name: 'Bob', score: 20 },
    { name: 'Alice', score: 30 },
    { name: 'Carol', score: 10 }
  ];

  let controlledSort = $state<TableSortState | null>({ columnId: 'score', direction: 'desc' });
  let controlledSortLog = $state('none');
  let controlledSearchTerm = $state('');
  let hideControlledScore = $state(false);
  let reverseControlledColumns = $state(false);

  let visibleControlledColumns = $derived.by((): TableColumn[] => {
    const kept = hideControlledScore
      ? controlledColumns.filter((column) => column.id !== 'score')
      : controlledColumns;
    return reverseControlledColumns ? [...kept].reverse() : kept;
  });

  // ── Operational table demo: custom cells + data states ────────────────
  type OpsState = 'ready' | 'loading' | 'empty' | 'error' | 'partial';

  let opsState = $state<OpsState>('ready');
  let opsLog = $state('none');
  let opsSearch = $state('');

  const opsRecords: TableRow[] = [
    { record: 'INV-1041', owner: 'Alice', actions: null },
    { record: 'INV-1042', owner: 'Bob', actions: null },
    { record: 'INV-1043', owner: 'Carol', actions: null }
  ];

  let opsRows = $derived.by((): TableRow[] => {
    if (opsState === 'empty' || opsState === 'error') {
      return [];
    }
    // A partial result is a real, shorter page — not a different component.
    return opsState === 'partial' ? opsRecords.slice(0, 1) : opsRecords;
  });

  const opsColumns: TableColumn[] = [
    { id: 'record', label: 'Record', testId: 'ops-record' },
    { id: 'owner', label: 'Owner' },
    { id: 'actions', label: 'Actions', type: 'custom', sortable: false, cell: opsActionsCell }
  ];

  // ── Page ownership demo ───────────────────────────────────────────────
  const shrinkColumns: TableColumn[] = [
    { id: 'item', label: 'Item', testId: 'shrink-item' },
    { id: 'qty', label: 'Qty', align: 'right' }
  ];

  const makeShrinkRows = (count: number): TableRow[] =>
    Array.from({ length: count }, (_unused, index) => ({
      item: `Row ${String(index + 1).padStart(2, '0')}`,
      qty: index + 1
    }));

  let shrinkRows = $state<TableRow[]>(makeShrinkRows(23));

  // Server pagination that refuses page requests until the consumer applies
  // them — the "requests are callbacks" half of page ownership.
  const refusalColumns: TableColumn[] = [
    { id: 'record', label: 'Record', testId: 'refusal-record' }
  ];

  const refusalPageRows = (pageNumber: number, size: number): TableRow[] =>
    Array.from({ length: size }, (_unused, index) => ({
      record: `Record ${String((pageNumber - 1) * size + index + 1).padStart(2, '0')}`
    }));

  let refusalPage = $state(2);
  let refusalPageSize = $state(5);
  let requestedPage = $state<number | null>(null);
  let requestedPageSize = $state<number | null>(null);

  const applyRequestedPage = (): void => {
    if (requestedPage !== null) {
      refusalPage = requestedPage;
      requestedPage = null;
    }
    if (requestedPageSize !== null) {
      refusalPageSize = requestedPageSize;
      requestedPageSize = null;
    }
  };

  // ── Built-in pagination + row numbers demo ───────────────────────────────────
  const pagedColumns: TableColumn[] = [
    { id: 'item', label: 'Item', testId: 'paged-item' },
    { id: 'qty', label: 'Qty', align: 'right', testId: 'paged-qty' }
  ];

  const pagedRows: TableRow[] = Array.from({ length: 23 }, (_, index) => ({
    item: `Item ${String(index + 1).padStart(2, '0')}`,
    qty: (index * 3) % 17
  }));

  // ── Pagination footer forced visible on a single page (showFooterOnSinglePage) ──
  const singlePageColumns: TableColumn[] = [
    { id: 'item', label: 'Item', testId: 'single-page-item' },
    { id: 'qty', label: 'Qty', align: 'right', testId: 'single-page-qty' }
  ];

  const singlePageRows: TableRow[] = Array.from({ length: 3 }, (_, index) => ({
    item: `Item ${index + 1}`,
    qty: index + 1
  }));

  // ── Count-only pagination footer (pagination.hideControls) ──
  const countOnlyColumns: TableColumn[] = [
    { id: 'item', label: 'Item', testId: 'count-only-item' },
    { id: 'qty', label: 'Qty', align: 'right', testId: 'count-only-qty' }
  ];

  const countOnlyRows: TableRow[] = Array.from({ length: 6 }, (_, index) => ({
    item: `Item ${index + 1}`,
    qty: index + 1
  }));

  // ── Independent control suppression (hidePageSizeSelector / hideSteppers) ──
  const controlSplitColumns: TableColumn[] = [
    { id: 'item', label: 'Item', testId: 'control-split-item' },
    { id: 'qty', label: 'Qty', align: 'right', testId: 'control-split-qty' }
  ];

  const controlSplitRows: TableRow[] = Array.from({ length: 6 }, (_, index) => ({
    item: `Item ${index + 1}`,
    qty: index + 1
  }));

  const followupColumns: TableColumn[] = [
    { id: 'name', label: 'Name', width: '176px', testId: 'followup-name' },
    {
      id: 'docs',
      label: 'Docs',
      type: 'link',
      sortable: false,
      testId: 'followup-docs',
      testIdSuffixes: { link: 'resource', copy: 'clipboard', linkCopied: 'copied-notice' }
    },
    {
      id: 'provider',
      label: 'Provider',
      type: 'icon-label',
      sortable: false,
      testId: 'followup-provider',
      testIdSuffixes: { icon: 'brand' }
    }
  ];

  const followupRows: TableRow[] = Array.from({ length: 4 }, (_, index) => ({
    name: `Follow-up ${index + 1}`,
    docs: { url: `https://example.com/follow-up/${index + 1}`, label: `Document ${index + 1}` },
    provider: { icons: [demoDotIcon], label: 'Breeze' }
  }));

  // ── Controlled selection + toolbar demo ──────────────────────────────────────
  let controlledSelection = $state<Set<string>>(new Set());
  let lastBulkAction = $state('none');

  const selectionColumns: TableColumn[] = [
    { id: 'name', label: 'Name', testId: 'sel-name' },
    { id: 'team', label: 'Team', testId: 'sel-team' }
  ];

  const selectionRows: TableRow[] = [
    { name: 'Alice', team: 'Engineering' },
    { name: 'Bob', team: 'Design' },
    { name: 'Carol', team: 'Marketing' },
    { name: 'Dan', team: 'Sales' }
  ];

  // ── Page-scoped select-all demo (client pagination + checkboxes) ────────────
  let pagedSelectionLog = $state('empty');

  const pagedSelectColumns: TableColumn[] = [
    { id: 'member', label: 'Member', testId: 'psel-member' }
  ];

  const pagedSelectRows: TableRow[] = Array.from({ length: 7 }, (_, index) => ({
    member: `Member ${index + 1}`
  }));

  // ── Media cell renderers demo (icon-label, image-two-line-text) ─────────────
  const mediaColumns: TableColumn[] = [
    {
      id: 'gateway',
      label: 'Gateway',
      type: 'icon-label',
      sortable: false,
      testId: 'builtin-gateway'
    },
    {
      id: 'product',
      label: 'Product',
      type: 'image-two-line-text',
      sortable: false,
      testId: 'builtin-product'
    }
  ];

  const mediaRows: TableRow[] = [
    {
      gateway: { icons: [demoDotIcon, demoDotIcon], label: 'UPI + Card' },
      product: { imageUrl: demoDotIcon, text1: 'Silk Kurta', text2: 'SKU-1042' }
    },
    {
      gateway: { label: 'NetBanking' },
      product: { text1: 'Cotton Saree', text2: 'SKU-2088' }
    }
  ];

  // ── Server-mode pagination demo ──────────────────────────────────────────────
  const SERVER_PAGE_SIZE = 5;
  const SERVER_TOTAL_RECORDS = 12;
  let serverPageNumber = $state(1);

  const serverPagedColumns: TableColumn[] = [
    { id: 'record', label: 'Record', sortable: false, testId: 'srv-paged-record' }
  ];

  const serverPagedRows = $derived(
    Array.from(
      {
        length: Math.min(
          SERVER_PAGE_SIZE,
          SERVER_TOTAL_RECORDS - (serverPageNumber - 1) * SERVER_PAGE_SIZE
        )
      },
      (_, index) => ({
        record: `Record ${String((serverPageNumber - 1) * SERVER_PAGE_SIZE + index + 1).padStart(2, '0')}`
      })
    )
  );

  // usePortal demo — a select column inside an overflow-clipping container.
  const portalColumns: TableColumn[] = [
    { id: 'name', label: 'Name' },
    { id: 'tier', label: 'Tier', type: 'select', sortable: false }
  ];
  const portalRows: TableRow[] = [
    {
      name: 'Row one',
      tier: {
        options: [
          { id: 'basic', label: 'Basic' },
          { id: 'pro', label: 'Pro' },
          { id: 'enterprise', label: 'Enterprise' }
        ],
        selectedId: 'pro',
        testId: 'portal-tier-0'
      }
    }
  ];
</script>

{#snippet bulkToolbar({ selectedIds }: { selectedIds: Set<string> })}
  <span data-pw="bulk-count">{selectedIds.size} selected</span>
  <Button
    text="Delete"
    testId="bulk-delete"
    onclick={() => {
      lastBulkAction = `deleted ${[...selectedIds].sort().join(',')}`;
      controlledSelection = new Set();
    }}
  />
{/snippet}

{#snippet keyedStatusCell(row: TableRow, _rowIndex: number)}
  <Pill
    text={String(row.status)}
    classes={statusClasses[String(row.status)] ?? ''}
    testId={`keyed-status-${String(row.status).toLowerCase()}`}
  />
{/snippet}

<div class="page-header">
  <span class="category-badge">Data Display</span>
  <h1>Table</h1>
</div>

<h2 class="demo-examples-heading">Examples</h2>

<!-- Basic Table -->
<h3>Basic</h3>
<div class="demo-row" style="max-width: 600px;">
  <PlainTable
    tableTitle="Users"
    tableHeaders={['Name', 'Email', 'Role']}
    tableData={[
      ['Alice Johnson', 'alice@example.com', 'Admin'],
      ['Bob Smith', 'bob@example.com', 'Editor'],
      ['Carol White', 'carol@example.com', 'Viewer']
    ]}
  />
</div>

<!-- Keyed column model: keyed table + positional twin rendering identical data -->
<h3>Keyed Columns</h3>
<div class="demo-row" style="max-width: 600px;">
  <Table
    tableTitle="Users (keyed)"
    columns={keyedColumns}
    rows={keyedRows}
    testId="table-keyed-basic"
  />
</div>
<div class="demo-row" style="max-width: 600px;">
  <Table
    tableTitle="Users (positional twin)"
    tableHeaders={['Name', 'Email', 'Role']}
    tableData={[
      ['Alice Johnson', 'alice@example.com', 'Admin'],
      ['Bob Smith', 'bob@example.com', 'Editor'],
      ['Carol White', 'carol@example.com', 'Viewer']
    ]}
    testId="table-positional-twin"
  />
</div>

<!-- Keyed column features: per-column sortable opt-out, custom cell snippet, missing keys -->
<h3>Keyed Columns — per-column features</h3>
<div class="demo-row" style="max-width: 700px;">
  <Table columns={featureColumns} rows={featureRows} testId="table-keyed-features" />
</div>

<!-- Built-in cell renderers: tag, tag-array, two-line-text, avatar-stack, compare, toggle, link -->
<h3>Built-in Cell Renderers</h3>
<details
  class="cell-examples"
  ontoggle={(event) => {
    if (event.currentTarget.open) {
      builtinsOpened = true;
    }
  }}
>
  <summary>Show built-in cells</summary>
  {#if builtinsOpened}
    <div class="demo-row" style="max-width: 1000px;">
      <Table
        columns={builtinColumns}
        rows={builtinRows}
        caption="Subscription plan details"
        testId="table-builtin-cells"
      />
      {#if toggledRow}
        <p
          data-pw="builtin-toggle-result"
          style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
        >
          Toggled: {toggledRow}
        </p>
      {/if}
    </div>
  {/if}
</details>

<!-- Interactive cell renderers: select, input, button, action-group, popup-menu + row-click guard -->
<h3>Interactive Cell Renderers</h3>
<details
  class="cell-examples"
  ontoggle={(event) => {
    if (event.currentTarget.open) {
      interactiveOpened = true;
    }
  }}
>
  <summary>Show interactive cells</summary>
  {#if interactiveOpened}
    <div class="demo-row" style="max-width: 1100px;">
      <Table
        columns={interactiveColumns}
        rows={interactiveRows}
        testId="table-interactive-cells"
        onrowclick={(rowIndex) => {
          rowClickLog = `row ${rowIndex}`;
        }}
      />
      <p
        data-pw="interactive-log"
        style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
      >
        Last action: {interactiveLog}
      </p>
      <p
        data-pw="row-click-log"
        style="margin-top: 4px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
      >
        Last row click: {rowClickLog}
      </p>
    </div>
  {/if}
</details>

<!-- Header metadata: tooltip, align, maxWidth ellipsis, filter dropdown, getSortValue -->
<h3>Header Metadata + getSortValue</h3>
<div class="demo-row" style="max-width: 760px;">
  <Table columns={metaColumns} rows={metaRows} testId="table-header-meta" />
</div>

<!-- Server-mode sort: header UI + onSort only; consumer reorders the rows -->
<h3>Server-mode Sort</h3>
<div class="demo-row" style="max-width: 500px;">
  <Table
    columns={serverColumns}
    rows={serverRows}
    sortMode="server"
    testId="table-server-sort"
    onsort={handleServerSort}
  />
  <p
    data-pw="server-sort-log"
    style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
  >
    Sort request: {serverSortLog}
  </p>
</div>

{#snippet opsActionsCell(row: TableRow)}
  <!-- The four controls the pack names. Each opts out of row activation with
       data-row-activation="ignore"; the keyboard needs no marking at all,
       since the row only acts when the row itself is focused. -->
  <span style="display: inline-flex; gap: 8px; align-items: center;">
    <button
      type="button"
      data-row-activation="ignore"
      data-pw="ops-approve"
      onclick={() => {
        opsLog = `approved ${String(row.record)}`;
      }}
    >
      Approve
    </button>
    <a
      href="#ops-detail"
      data-row-activation="ignore"
      data-pw="ops-link"
      onclick={() => {
        opsLog = `followed ${String(row.record)}`;
      }}
    >
      Detail
    </a>
    <input
      data-row-activation="ignore"
      data-pw="ops-note"
      aria-label="Note for {String(row.record)}"
      placeholder="note"
      class="ops-note"
      style="width: 90px; --input-placeholder-color: var(--table-ops-note-placeholder-color, #6b7280);"
    />
    <!-- A portaled popup: its panel renders outside the row entirely, so its
         clicks never reach the row even without the marking. The marking is on
         the TRIGGER, which does sit inside the row. -->
    <span data-row-activation="ignore" data-pw="ops-menu">
      <Menu
        items={[
          { value: 'archive', label: 'Archive' },
          { value: 'delete', label: 'Delete' }
        ]}
        usePortal
        interactiveTrigger
        testId="ops-menu-{String(row.record)}"
        onselect={(item) => {
          opsLog = `${item.value} ${String(row.record)}`;
        }}
      >
        {#snippet trigger(triggerProps)}
          <Button
            {...triggerProps}
            ariaLabel="More actions for {String(row.record)}"
            testId="ops-menu-trigger-{String(row.record)}"
          >
            &ctdot;
          </Button>
        {/snippet}
      </Menu>
    </span>
  </span>
{/snippet}

<!-- Operational table: custom cells that do not steal row activation, and the
     five data states a real table has to distinguish -->
<h3 id="ops-detail">Operational Table — Custom Cells and Data States</h3>
<div class="demo-row" style="max-width: 720px;">
  <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
    {#each ['ready', 'loading', 'empty', 'error', 'partial'] as const as state (state)}
      <Button
        testId="ops-state-{state}"
        onclick={() => {
          opsState = state;
          opsSearch = '';
        }}
      >
        {state}
      </Button>
    {/each}
  </div>

  <!-- Error and partial notices sit OUTSIDE the scroll container, so a reader
       scrolled sideways still sees them and the table keeps its own scroll. -->
  {#if opsState === 'error'}
    <div
      role="alert"
      data-pw="ops-error"
      style="display: flex; gap: 8px; align-items: center; margin-bottom: 8px;"
    >
      <span>Could not load records.</span>
      <Button
        testId="ops-retry"
        onclick={() => {
          opsState = 'ready';
          opsLog = 'retried';
        }}
      >
        Retry
      </Button>
    </div>
  {/if}
  {#if opsState === 'partial'}
    <p data-pw="ops-partial" style="margin: 0 0 8px; font-size: 14px;">
      Showing 1 of 3 records — the rest are still loading.
    </p>
  {/if}

  <!-- Busy lives on the consumer's own region: fetching is caller-owned, and
       the rows stay mounted so row identity and scroll position survive. -->
  <div aria-busy={opsState === 'loading'} data-pw="ops-region">
    <Table
      columns={opsColumns}
      rows={opsRows}
      testId="table-ops"
      searchConfig={{
        placeholder: 'Search records…',
        testId: 'ops-search',
        searchTerm: opsSearch,
        onSearchTermChange: (term) => {
          opsSearch = term;
        }
      }}
      pagination={{ pageSize: 5, isLoading: opsState === 'loading', testId: 'ops-paged' }}
      onrowclick={(_rowIndex, rowData) => {
        opsLog = `opened ${String(rowData[0])}`;
      }}
      labels={{ pageNavigation: 'Operational records pages' }}
    >
      {#snippet empty(context)}
        <!-- An error is not an empty result: the fetch never established that
             there are no records, so the alert above owns that state and the
             empty message stays out of its way. -->
        {#if opsState !== 'error'}
          <span data-pw="ops-empty">
            {context.reason === 'no-matches'
              ? `No records match “${context.searchTerm}”.`
              : 'No records yet.'}
          </span>
        {/if}
      {/snippet}
    </Table>
  </div>
  <p
    data-pw="ops-log"
    style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
  >
    Last action: {opsLog}
  </p>
</div>

<!-- Controlled sort (keyed by column id) + controlled search term -->
<h3>Controlled Sort + Controlled Search</h3>
<div class="demo-row" style="max-width: 560px;">
  <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
    <Button
      testId="ctrl-restore-desc"
      onclick={() => {
        controlledSort = { columnId: 'name', direction: 'desc' };
      }}
    >
      Restore Name ↓
    </Button>
    <Button
      testId="ctrl-clear-sort"
      onclick={() => {
        controlledSort = null;
      }}
    >
      Clear sort
    </Button>
    <Button
      testId="ctrl-hide-score"
      onclick={() => {
        hideControlledScore = !hideControlledScore;
      }}
    >
      {hideControlledScore ? 'Show' : 'Hide'} Score column
    </Button>
    <Button
      testId="ctrl-reverse-columns"
      onclick={() => {
        reverseControlledColumns = !reverseControlledColumns;
      }}
    >
      Reverse columns
    </Button>
    <Button
      testId="ctrl-set-search"
      onclick={() => {
        controlledSearchTerm = 'Alice';
      }}
    >
      Search "Alice"
    </Button>
  </div>
  <Table
    columns={visibleControlledColumns}
    rows={controlledRows}
    sortState={controlledSort}
    searchConfig={{
      placeholder: 'Search…',
      testId: 'ctrl-search',
      searchTerm: controlledSearchTerm,
      onSearchTermChange: (term) => {
        controlledSearchTerm = term;
      }
    }}
    onsortchange={(next) => {
      controlledSort = next;
      controlledSortLog = `${next.columnId} ${next.direction}`;
    }}
    testId="table-controlled-sort"
  />
  <p
    data-pw="ctrl-sort-log"
    style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
  >
    Sort: {controlledSort === null
      ? 'none'
      : `${controlledSort.columnId} ${controlledSort.direction}`}
    · Reported: {controlledSortLog} · Term: {controlledSearchTerm === ''
      ? 'empty'
      : controlledSearchTerm}
  </p>
</div>

<!-- Client-mode page ownership: the dataset shrinks from outside the table -->
<h3>Page Ownership — External Shrink</h3>
<div class="demo-row" style="max-width: 560px;">
  <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
    <Button
      testId="shrink-to-five"
      onclick={() => {
        shrinkRows = makeShrinkRows(5);
      }}
    >
      Keep 5 rows
    </Button>
    <Button
      testId="shrink-to-twelve"
      onclick={() => {
        shrinkRows = makeShrinkRows(12);
      }}
    >
      Keep 12 rows
    </Button>
    <Button
      testId="shrink-to-none"
      onclick={() => {
        shrinkRows = [];
      }}
    >
      Delete all
    </Button>
    <Button
      testId="shrink-restore"
      onclick={() => {
        shrinkRows = makeShrinkRows(23);
      }}
    >
      Restore 23 rows
    </Button>
  </div>
  <Table
    columns={shrinkColumns}
    rows={shrinkRows}
    pagination={{
      pageSize: 5,
      pageSizeOptions: [5, 10],
      showFooterOnSinglePage: true,
      testId: 'shrink-paged'
    }}
    labels={{
      rowsPerPage: 'Rows per page for the external-shrink demo',
      pageNavigation: 'External shrink pages'
    }}
    testId="table-page-shrink"
  >
    {#snippet empty()}
      <span data-pw="shrink-empty">No rows left</span>
    {/snippet}
  </Table>
</div>

<!-- Server-mode page ownership: steppers are requests the consumer may refuse -->
<h3>Page Ownership — Server Requests</h3>
<div class="demo-row" style="max-width: 560px;">
  <Button testId="refusal-apply" onclick={applyRequestedPage}>Apply requested page/size</Button>
  <Table
    columns={refusalColumns}
    rows={refusalPageRows(refusalPage, refusalPageSize)}
    pagination={{
      mode: 'server',
      page: refusalPage,
      pageSize: refusalPageSize,
      pageSizeOptions: [5, 10],
      totalItems: 40,
      testId: 'refusal-paged',
      onPageChange: (page) => {
        requestedPage = page;
      },
      onPageSizeChange: (size) => {
        requestedPageSize = size;
      }
    }}
    labels={{
      rowsPerPage: 'Rows per page for the server-request demo',
      pageNavigation: 'Server request pages'
    }}
    testId="table-server-refusal"
  />
  <p
    data-pw="refusal-log"
    style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
  >
    Serving page {refusalPage} × {refusalPageSize} · Requested: {requestedPage ?? '—'} / {requestedPageSize ??
      '—'}
  </p>
</div>

<!-- Built-in client pagination + row-number column -->
<h3>Built-in Pagination + Row Numbers</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={pagedColumns}
    rows={pagedRows}
    rowNumberColumn
    searchConfig={{ placeholder: 'Search items…', testId: 'paged-search' }}
    pagination={{ pageSize: 5, pageSizeOptions: [5, 10], testId: 'paged' }}
    getRowTestId={(_row, rowIndex) => `paged-idx-${rowIndex}`}
    labels={{
      rowsPerPage: 'Rows per page for the built-in pagination demo',
      pageNavigation: 'Items pages'
    }}
    testId="table-paginated"
  />
</div>

<!-- Single-page dataset with the paginator footer forced visible -->
<h3>Pagination Footer on a Single Page (showFooterOnSinglePage)</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={singlePageColumns}
    rows={singlePageRows}
    pagination={{
      pageSize: 5,
      pageSizeOptions: [5, 10],
      showFooterOnSinglePage: true,
      testId: 'single-page-paged'
    }}
    labels={{
      rowsPerPage: 'Rows per page for the single-page footer demo',
      pageNavigation: 'Single-page footer pages'
    }}
    testId="table-single-page-pagination"
  />
</div>

<!-- Count-only "Showing X-Y of Z" footer with no steppers/page-size selector -->
<h3>Count-Only Pagination Footer (pagination.hideControls)</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={countOnlyColumns}
    rows={countOnlyRows}
    pagination={{
      pageSize: 6,
      hideControls: true,
      testId: 'count-only-paged'
    }}
    testId="table-count-only-pagination"
    labels={{ pageNavigation: 'Count-only footer pages' }}
  />
</div>

<!-- Follow-up API fixture: inline widths, forwarded paginator ids, built-in suffix overrides -->
<h3>Table Follow-up API</h3>
<div class="demo-row" style="max-width: 760px;">
  <Table
    columns={followupColumns}
    rows={followupRows}
    pagination={{
      pageSize: 2,
      pageSizeOptions: [],
      testId: 'followup-pages',
      prevButtonTestId: 'followup-previous',
      nextButtonTestId: 'followup-next',
      rangeTestId: 'followup-range'
    }}
    testId="table-followups"
    labels={{ pageNavigation: 'Follow-up records pages' }}
  />
</div>

<!-- Independent control suppression: page-size selector hidden, steppers kept -->
<h3>Pagination — Page-Size Selector Hidden (pagination.hidePageSizeSelector)</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={controlSplitColumns}
    rows={controlSplitRows}
    pagination={{
      pageSize: 2,
      pageSizeOptions: [2, 3],
      hidePageSizeSelector: true,
      testId: 'split-selector-hidden'
    }}
    testId="table-split-selector-hidden"
    labels={{ pageNavigation: 'Page-size-hidden pages' }}
  />
</div>

<!-- Independent control suppression: steppers hidden, page-size selector kept -->
<h3>Pagination — Steppers Hidden (pagination.hideSteppers)</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={controlSplitColumns}
    rows={controlSplitRows}
    pagination={{
      pageSize: 2,
      pageSizeOptions: [2, 3],
      hideSteppers: true,
      testId: 'split-steppers-hidden'
    }}
    labels={{
      rowsPerPage: 'Rows per page for the hidden-steppers demo',
      pageNavigation: 'Steppers-hidden pages'
    }}
    testId="table-split-steppers-hidden"
  />
</div>

<!-- Controlled checkbox selection + bulk-action toolbar -->
<h3>Controlled Selection + Toolbar</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={selectionColumns}
    rows={selectionRows}
    sortable={false}
    checkboxSelection={{
      enabled: true,
      selectedIds: controlledSelection,
      onSelectionChange: (nextSelection) => {
        controlledSelection = nextSelection;
      },
      getRowId: (row) => String(row[0] ?? ''),
      getRowAttributes: (rowId) => ({ 'data-selrow': rowId })
    }}
    toolbarSlot={bulkToolbar}
    testId="table-controlled-selection"
  />
  <p
    data-pw="bulk-action-log"
    style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
  >
    Last bulk action: {lastBulkAction}
  </p>
</div>

<!-- Client pagination + page-scoped header select-all -->
<h3>Paginated Selection (page-scoped select-all)</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table
    columns={pagedSelectColumns}
    rows={pagedSelectRows}
    sortable={false}
    checkboxSelection={{
      enabled: true,
      getRowId: (row) => String(row[0] ?? ''),
      disabledRowIds: new Set(['Member 2']),
      onSelectionChange: (nextSelection) => {
        pagedSelectionLog = [...nextSelection].sort().join(',') || 'empty';
      }
    }}
    pagination={{ pageSize: 5, pageSizeOptions: [5], testId: 'psel' }}
    labels={{
      rowsPerPage: 'Rows per page for the paginated-selection demo',
      pageNavigation: 'Selection records pages'
    }}
    testId="table-paged-select"
  />
  <p
    data-pw="paged-select-log"
    style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;"
  >
    Selected: {pagedSelectionLog}
  </p>
</div>

<!-- Media cell renderers: icon-label + image-two-line-text -->
<h3>Media Cell Renderers</h3>
<div class="demo-row" style="max-width: 560px;">
  <Table columns={mediaColumns} rows={mediaRows} sortable={false} testId="table-media-cells" />
</div>

<!-- Server-mode pagination: consumer owns the page data -->
<h3>Server-Mode Pagination</h3>
<div class="demo-row" style="max-width: 480px;">
  <Table
    columns={serverPagedColumns}
    rows={serverPagedRows}
    sortable={false}
    getRowTestId={(row) => `srv-row-${String(row[0] ?? '')}`}
    pagination={{
      mode: 'server',
      page: serverPageNumber,
      pageSize: SERVER_PAGE_SIZE,
      totalItems: SERVER_TOTAL_RECORDS,
      pageSizeOptions: [],
      onPageChange: (nextPage) => {
        serverPageNumber = nextPage;
      },
      testId: 'srv-paged'
    }}
    testId="table-server-paginated"
    labels={{ pageNavigation: 'Server pagination pages' }}
  />
</div>

<!-- Custom Cells with Pill Classes -->
<h3>Custom Cell Rendering</h3>
<div class="demo-row" style="max-width: 700px;">
  <Table
    tableHeaders={['Name', 'Department', 'Status', 'Score']}
    tableData={[
      ['Alice Johnson', 'Engineering', 'Active', 94],
      ['Bob Smith', 'Design', 'Pending', 78],
      ['Carol White', 'Marketing', 'Inactive', 65],
      ['Dan Brown', 'Engineering', 'Review', 88]
    ]}
    classes="custom-cell-table"
    sortableColumns={[0, 3]}
    --table-row-hover-background="light-dark(#f8fafc, #252535)"
    --table-header-text-transform="uppercase"
    --table-header-font-size="12px"
  >
    {#snippet cell(value, _rowIndex, colIndex)}
      {#if colIndex === 2 && typeof value === 'string'}
        <Pill text={value} classes={statusClasses[value] ?? ''} />
      {:else if colIndex === 3 && typeof value === 'number'}
        <strong
          style="color: {value >= 80
            ? 'light-dark(#15803d, #4ade80)'
            : 'light-dark(#b91c1c, #f87171)'}">{value}</strong
        >
      {:else}
        {value}
      {/if}
    {/snippet}
  </Table>
</div>

<!-- Row Click -->
<h3>Row Click</h3>
<div class="demo-row" style="max-width: 600px;">
  <Table
    tableHeaders={['Product', 'Category', 'Price']}
    tableData={[
      ['MacBook Pro', 'Laptop', '$2,499'],
      ['iPhone 15', 'Phone', '$999'],
      ['AirPods Pro', 'Audio', '$249']
    ]}
    onrowclick={handleRowClick}
    --table-row-hover-background="light-dark(#f0f9ff, #252535)"
  />
  {#if clickedRow}
    <p style="margin-top: 8px; color: var(--doc-text-muted, #64748b); font-size: 14px;">
      Clicked: {clickedRow}
    </p>
  {/if}
</div>

<!-- Sticky Header -->
<h3>Sticky Header</h3>
<div class="demo-row" style="max-width: 700px;">
  <Table
    tableHeaders={['Name', 'Department', 'Score', 'Status']}
    tableData={scrollableData}
    caption="Employee scores by department"
    testId="table-sticky-header"
    stickyHeader
    isTableScrollable
    --table-container-height="260px"
    --table-row-hover-background="light-dark(#f9fafb, #252535)"
  />
</div>

<!-- Custom Sort Icons -->
<h3>Custom Sort Icons</h3>
<div class="demo-row" style="max-width: 600px;">
  <Table
    testId="table-sort-icons"
    tableHeaders={['City', 'Population', 'Area (km\u00B2)']}
    tableData={[
      ['Tokyo', 13960000, 2194],
      ['Delhi', 11030000, 1484],
      ['Shanghai', 24870000, 6341],
      ['Mumbai', 12440000, 603]
    ]}
    --table-row-border="1px solid #f0f0f0"
    --table-header-background="light-dark(#fafafa, #1e1e2e)"
  >
    {#snippet sortAscIcon()}<span
        class="custom-sort-symbol"
        data-sort-state="ascending"
        style="font-size: 12px;"
        aria-hidden="true">↑</span
      >{/snippet}
    {#snippet sortDescIcon()}<span
        class="custom-sort-symbol"
        data-sort-state="descending"
        style="font-size: 12px;"
        aria-hidden="true">↓</span
      >{/snippet}
    {#snippet sortDefaultIcon()}<span
        class="custom-sort-symbol"
        data-sort-state="none"
        style="font-size: 12px;"
        aria-hidden="true">↕</span
      >{/snippet}
  </Table>
</div>

<!-- Empty State -->
<h3>Empty State</h3>
<div class="demo-row" style="max-width: 600px;">
  <Table tableHeaders={['Name', 'Email', 'Role']} tableData={[]}>
    {#snippet empty()}
      <div style="padding: 16px; color: var(--doc-text-muted, #6b7280);">
        <p style="font-size: 16px; margin: 0 0 4px 0;">No data found</p>
        <p style="font-size: 13px; margin: 0;">Try adjusting your search or filters.</p>
      </div>
    {/snippet}
  </Table>
</div>

<!-- Paginator Slot -->
<h3>Paginator Slot</h3>
<div class="demo-row" style="max-width: 600px;">
  <Table
    tableHeaders={['Name', 'Department', 'Role']}
    tableData={[
      ['Alice Johnson', 'Engineering', 'Staff Engineer'],
      ['Bob Smith', 'Design', 'Product Designer'],
      ['Carol White', 'Marketing', 'Growth Lead']
    ]}
    --table-footer-background="light-dark(#f9fafb, #1e1e2e)"
  >
    {#snippet paginatorSlot()}
      <div style="display: flex; align-items: center; gap: 8px; justify-content: flex-end;">
        <button
          onclick={() => {
            if (currentPage > 1) {
              currentPage -= 1;
            }
          }}
          disabled={currentPage === 1}
          style="padding: 4px 10px; border: 1px solid #e5e7eb; border-radius: 4px; cursor: pointer; background: white; color: #3a4550;"
          >‹ Prev</button
        >
        <span style="color: var(--doc-text-muted, #6b7280);"
          >Page {currentPage} of {totalPages}</span
        >
        <button
          onclick={() => {
            if (currentPage < totalPages) {
              currentPage += 1;
            }
          }}
          disabled={currentPage === totalPages}
          style="padding: 4px 10px; border: 1px solid #e5e7eb; border-radius: 4px; cursor: pointer; background: white; color: #3a4550;"
          >Next ›</button
        >
      </div>
    {/snippet}
  </Table>
</div>

<!-- Row & Cell Test IDs -->
<h3>Row & Cell Test IDs</h3>
<div class="demo-row" style="max-width: 600px; flex-direction: column; gap: 8px;">
  <Table
    tableHeaders={['Name', 'Score', 'Status']}
    tableData={[
      ['Alice Johnson', 94, 'Active'],
      ['Bob Smith', 78, 'Pending'],
      ['Carol White', 65, 'Inactive']
    ]}
    {getRowTestId}
    {getCellTestId}
    onrowclick={(rowIndex, rowData) => {
      lastCellTestId = getCellTestId(rowData, rowData[0], rowIndex);
    }}
    --table-row-hover-background="light-dark(#f0f9ff, #252535)"
  />
  {#if lastCellTestId}
    <p class="state-display">Last clicked row data-pw prefix: {lastCellTestId}</p>
  {/if}
</div>

<!-- Checkbox Selection — Multiple Mode -->
<h3>Checkbox Selection (multiple)</h3>
<div class="demo-row" style="max-width: 700px; flex-direction: column; gap: 8px;">
  <Table
    tableHeaders={['Name', 'Department', 'Role']}
    tableData={employeeData}
    checkboxSelection={{
      selectionMode: 'multiple',
      getRowId: (_row, rowIndex) => `emp-${rowIndex}`,
      disabledRowIds: new Set(['emp-2']),
      onSelectionChange: (ids) => {
        multipleSelectedIds = ids;
      }
    }}
    --table-row-selected-background="#eff6ff"
  />
  {#if multipleSelectedIds.size > 0}
    <p class="state-display">
      Selected IDs: {[...multipleSelectedIds].join(', ')}
    </p>
  {/if}
</div>

<!-- Checkbox Selection — Single Mode -->
<h3>Checkbox Selection (single)</h3>
<div class="demo-row" style="max-width: 700px; flex-direction: column; gap: 8px;">
  <Table
    tableHeaders={['Name', 'Department', 'Role']}
    tableData={employeeData}
    checkboxSelection={{
      selectionMode: 'single',
      getRowId: (_row, rowIndex) => `single-emp-${rowIndex}`,
      onSelectionChange: (ids) => {
        singleSelectedId = ids.size > 0 ? [...ids][0] : null;
      }
    }}
    --table-row-selected-background="#f0fdf4"
    --table-checkbox-checked-background="#16a34a"
    --table-checkbox-checked-border-color="#16a34a"
  />
  {#if singleSelectedId}
    <p class="state-display">Selected: {singleSelectedId}</p>
  {/if}
</div>

<!-- Search — Client-Side Filtering -->
<h3>Search (client-side filtering)</h3>
<div class="demo-row" style="max-width: 700px;">
  <Table
    tableHeaders={['Name', 'Department', 'Score', 'Status']}
    tableData={[
      ['Alice Johnson', 'Engineering', 94, 'Active'],
      ['Bob Smith', 'Design', 78, 'Pending'],
      ['Carol White', 'Marketing', 65, 'Inactive'],
      ['Dan Brown', 'Engineering', 88, 'Review'],
      ['Eve Davis', 'Sales', 92, 'Active'],
      ['Frank Miller', 'Engineering', 71, 'Pending']
    ]}
    searchConfig={{
      placeholder: 'Search employees…',
      searchableColumnIndices: [0, 1, 3],
      testId: 'employee-search'
    }}
    --table-row-hover-background="light-dark(#f9fafb, #252535)"
  >
    {#snippet cell(value, _rowIndex, colIndex)}
      {#if colIndex === 3 && typeof value === 'string'}
        <Pill text={value} classes={statusClasses[value] ?? ''} />
      {:else}
        {value}
      {/if}
    {/snippet}
  </Table>
</div>

<h3>Search (inline header trigger)</h3>
<p style="color: var(--doc-text-muted, #6b7280); margin: 0 0 8px 0;">
  <code>searchConfig.displayMode: 'inline'</code> renders a compact magnifying-glass icon inside the last
  header cell instead of the persistent search bar above the table. Clicking it expands an input in place;
  it collapses back to the icon on blur once emptied.
</p>
<div class="demo-row" style="max-width: 400px;">
  <Table
    columns={inlineSearchColumns}
    rows={inlineSearchRows}
    sortable={false}
    searchConfig={{
      placeholder: 'Search phone number…',
      searchableColumnIndices: [0],
      testId: 'inline-search',
      displayMode: 'inline'
    }}
    checkboxSelection={{
      enabled: true,
      getRowId: (_row, index) => String(index)
    }}
    testId="table-inline-search"
  />
</div>

<!-- Search — Server-Side Delegation -->
<h3>Search (server-side delegation via onSearchChange)</h3>
<div class="demo-row" style="max-width: 700px; flex-direction: column; gap: 8px;">
  <Table
    tableHeaders={['Product', 'Category', 'Price']}
    tableData={serverFilteredRows}
    searchConfig={{ placeholder: 'Search products…', testId: 'product-search' }}
    onsearchchange={(term) => {
      serverSearchTerm = term;
    }}
    --table-row-hover-background="light-dark(#f9fafb, #252535)"
  />
  <p class="state-display">
    Showing {serverFilteredRows.length} of {allProductRows.length} products
    {serverSearchTerm ? `— filtered by "${serverSearchTerm}"` : ''}
  </p>
</div>

<!-- onCellChange Wiring Pattern -->
<h3>Editable Cells (onCellChange pattern)</h3>
<p style="color: var(--doc-text-muted, #6b7280); margin: 0 0 8px 0;">
  Table does not forward <code>onCellChange</code> internally — wire your handler directly inside
  the <code>cell</code> snippet, which runs in consumer scope.
</p>
<div class="demo-row" style="max-width: 600px; flex-direction: column; gap: 8px;">
  <Table
    tableHeaders={['Name', 'Department']}
    tableData={editableRows}
    testId="table-editable-cells"
  >
    {#snippet cell(value, _rowIndex, colIndex, originalIndex)}
      <!-- The snippet runs in consumer scope — handleCellChange is already in closure -->
      <input
        type="text"
        aria-label="{colIndex === 0 ? 'Name' : 'Department'} for employee {originalIndex + 1}"
        value={String(value ?? '')}
        oninput={(inputEvent) => {
          if (inputEvent.target instanceof HTMLInputElement) {
            handleCellChange(originalIndex, colIndex, inputEvent.target.value);
          }
        }}
        style="box-sizing: border-box; border: 1px solid #e5e7eb; border-radius: 4px; padding: 4px 8px; width: 100%; background: transparent;"
      />
    {/snippet}
  </Table>
  <div style="margin-top: 4px;">
    <p class="state-display">Live data: {JSON.stringify(editableRows)}</p>
  </div>
</div>

<!-- usePortal: in-cell select escapes an overflow-clipping ancestor -->
<h3>usePortal — in-cell dropdown escapes a clipping container</h3>
<p>
  With <code>usePortal</code>, a <code>type: 'select'</code> cell's dropdown (and in-cell menus) are
  portaled to <code>&lt;body&gt;</code> so the table's own <code>overflow</code> can't clip them.
</p>
<div class="table-portal-clipper" data-pw="table-portal-clipper">
  <Table columns={portalColumns} rows={portalRows} usePortal testId="table-portal-cells" />
</div>

<!-- mobileCardLayout: stacked record cards below 640px, in place of horizontal scroll -->
<h3>Mobile Record Cards (mobileCardLayout)</h3>
<p>
  Resize below 640px (or open dev tools' device toolbar) to see each row become a bordered card of
  label/value pairs instead of a horizontally-scrolling row. Every column header still renders in
  the DOM as a visually-hidden <code>&lt;span aria-hidden="true"&gt;</code> label beside its value,
  and <code>role="table"/"rowgroup"/"row"/"columnheader"/"cell"</code> are restated on the native elements
  so the accessible structure survives the layout switch — see "Mobile Record Cards" in the Table docs
  for why.
</p>
<Table columns={featureColumns} rows={featureRows} mobileCardLayout testId="table-mobile-cards" />

<style>
  .cell-examples > summary {
    cursor: pointer;
    min-height: 24px;
    margin-block-end: 8px;
  }

  /* Fixed-height, overflow-clipping frame to demonstrate the portaled dropdown
     rendering in full instead of being cut off. */
  .table-portal-clipper {
    max-width: 420px;
    height: 120px;
    overflow: hidden;
    border: 1px dashed #bbb;
    border-radius: 6px;
    padding: 12px;
  }

  :global(.custom-cell-table th:nth-child(1)),
  :global(.custom-cell-table td:nth-child(1)) {
    width: 180px;
  }
  :global(.custom-cell-table th:nth-child(2)),
  :global(.custom-cell-table td:nth-child(2)) {
    width: 140px;
  }
  :global(.custom-cell-table th:nth-child(3)),
  :global(.custom-cell-table td:nth-child(3)) {
    width: 120px;
  }
  :global(.custom-cell-table th:nth-child(4)),
  :global(.custom-cell-table td:nth-child(4)) {
    width: 80px;
  }

  :global(.pill-success) {
    --pill-background: #d4edda;
    --pill-color: #155724;
    --pill-hover-background: #c3e6cb;
  }

  :global(.pill-warning) {
    --pill-background: #fff3cd;
    --pill-color: #856404;
    --pill-hover-background: #ffeeba;
  }

  :global(.pill-error) {
    --pill-background: #f8d7da;
    --pill-color: #721c24;
    --pill-hover-background: #f1b0b7;
  }

  :global(.pill-info) {
    --pill-background: #d1ecf1;
    --pill-color: #0c5460;
    --pill-hover-background: #bee5eb;
  }

  /* The inline style on the ops-note input sets --input-placeholder-color, but
     nothing consumed it -- there was no rule at all for this raw native input's
     ::placeholder (unlike every library component, which pairs its own
     `--x-placeholder-color` with a `::placeholder { color: var(--x-placeholder-color) }`
     rule in its own stylesheet). Without this, the browser's own UA default
     (~#757575) rendered instead and measured 2.43:1 on the dark row background,
     caught by scripts/check-contrast.mjs.
     See --table-ops-note-placeholder-color in theme-dark.css for the dark value. */
  .ops-note::placeholder {
    color: var(--input-placeholder-color, #6b7280);
  }
</style>
