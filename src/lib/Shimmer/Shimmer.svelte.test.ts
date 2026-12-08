import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Shimmer from './Shimmer.svelte';

/**
 * `rows` is additive: unset, 1, or anything that is not a whole number of 2 or more keeps
 * the single rectangle every version before it rendered.
 */
describe('Shimmer rows', () => {
  it('keeps the single rectangle when rows is omitted', () => {
    const { container } = render(Shimmer, { testId: 'one', classes: 'mine' });
    const root = container.firstElementChild!;
    expect(root.classList.contains('shimmer')).toBe(true);
    expect(root.classList.contains('mine')).toBe(true);
    expect(root.getAttribute('data-pw')).toBe('one');
    expect(root.getAttribute('role')).toBeNull();
    expect(root.getAttribute('aria-busy')).toBeNull();
    expect(container.querySelectorAll('.shimmer')).toHaveLength(1);
  });

  it.each([1, 0, -3, 2.5, Number.NaN, '4' as unknown as number])(
    'keeps the single rectangle for rows = %s',
    (rows) => {
      const { container } = render(Shimmer, { rows });
      expect(container.querySelectorAll('.shimmer')).toHaveLength(1);
      expect(container.querySelector('.shimmer-rows')).toBeNull();
    }
  );

  it('draws a named busy stack of that many rows', () => {
    const { container, getByRole } = render(Shimmer, {
      rows: 3,
      label: 'Loading orders',
      testId: 'orders-skeleton',
      classes: 'orders-skeleton'
    });
    const stack = getByRole('status', { name: 'Loading orders' });
    expect(stack).toBe(container.querySelector('.shimmer-rows'));
    expect(stack.getAttribute('aria-busy')).toBe('true');
    expect(stack.getAttribute('data-pw')).toBe('orders-skeleton');
    expect(stack.classList.contains('orders-skeleton')).toBe(true);
    expect(stack.querySelectorAll(':scope > .shimmer')).toHaveLength(3);
    expect(stack.querySelector('.shimmer-rows-label')!.textContent).toBe('Loading orders');
  });

  it('leaves the stack unnamed when no label is given', () => {
    const { container } = render(Shimmer, { rows: 2 });
    const stack = container.querySelector('.shimmer-rows')!;
    expect(stack.getAttribute('role')).toBe('status');
    expect(stack.hasAttribute('aria-labelledby')).toBe(false);
    expect(stack.querySelector('.shimmer-rows-label')).toBeNull();
  });

  it('caps the stack at 50 rows', () => {
    const { container } = render(Shimmer, { rows: 500 });
    expect(container.querySelectorAll('.shimmer')).toHaveLength(50);
  });
});
