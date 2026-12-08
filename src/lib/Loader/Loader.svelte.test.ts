import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Loader from './Loader.svelte';

/** `size` is additive: omitted, or on any variant but border, the markup is unchanged. */
describe('Loader size', () => {
  it('adds nothing when size is omitted', () => {
    const { container } = render(Loader, { variant: 'border' });
    expect(container.querySelector('.loader')!.hasAttribute('data-size')).toBe(false);
  });

  it('marks the border ring small', () => {
    const { container } = render(Loader, { variant: 'border', size: 'sm' });
    expect(container.querySelector('.loader')!.getAttribute('data-size')).toBe('sm');
  });

  it.each(['default', 'orbit'] as const)('ignores size on the %s variant', (variant) => {
    const { container } = render(Loader, { variant, size: 'sm' });
    expect(container.querySelector('.loader')!.hasAttribute('data-size')).toBe(false);
  });

  it('ignores a size it does not know', () => {
    const { container } = render(Loader, { variant: 'border', size: 'lg' as unknown as 'sm' });
    expect(container.querySelector('.loader')!.hasAttribute('data-size')).toBe(false);
  });
});
