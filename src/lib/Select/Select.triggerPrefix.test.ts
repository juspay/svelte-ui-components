import { render } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Select from './Select.svelte';

const statuses = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' }
];

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Select triggerPrefix', () => {
  it('shows "prefix: label" for the selected item', () => {
    const { getByRole } = render(Select, {
      items: statuses,
      value: ['active'],
      triggerPrefix: 'Status',
      ariaLabel: 'Status filter'
    });
    expect(getByRole('combobox').textContent).toContain('Status: Active');
  });

  it('shows "prefix: placeholder" while nothing is selected', () => {
    const { getByRole } = render(Select, {
      items: statuses,
      value: [],
      placeholder: 'All',
      triggerPrefix: 'Status',
      ariaLabel: 'Status filter'
    });
    expect(getByRole('combobox').textContent).toContain('Status: All');
  });

  it('leaves the accessible name to ariaLabel', () => {
    const { getByRole } = render(Select, {
      items: statuses,
      value: ['active'],
      triggerPrefix: 'Status',
      ariaLabel: 'Status filter'
    });
    expect(getByRole('combobox').getAttribute('aria-label')).toBe('Status filter');
  });

  it('control: without a prefix the trigger shows only the label', () => {
    const { getByRole } = render(Select, {
      items: statuses,
      value: ['active'],
      ariaLabel: 'Status filter'
    });
    const text = getByRole('combobox').textContent ?? '';
    expect(text).toContain('Active');
    expect(text).not.toContain('Status:');
  });

  it('control: an empty prefix adds nothing', () => {
    const { getByRole } = render(Select, {
      items: statuses,
      value: ['active'],
      triggerPrefix: '',
      ariaLabel: 'Status filter'
    });
    expect(getByRole('combobox').textContent).not.toContain(':');
  });
});
