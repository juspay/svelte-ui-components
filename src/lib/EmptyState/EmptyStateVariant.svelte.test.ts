import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import EmptyState from './EmptyState.svelte';

/**
 * `variant`, `illustration` and its box sizes are additive: omitted, the markup is exactly
 * what every version before them rendered.
 */
describe('EmptyState variant and illustration', () => {
  it('adds nothing when neither is set', () => {
    const { container } = render(EmptyState, { title: 'No orders' });
    const root = container.querySelector('.empty-state')!;
    expect(root.hasAttribute('data-variant')).toBe(false);
    expect(container.querySelector('.empty-state-illustration')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('marks the root for the no-data look', () => {
    const { container } = render(EmptyState, { title: 'No orders', variant: 'nodata' });
    expect(container.querySelector('.empty-state')!.getAttribute('data-variant')).toBe('nodata');
  });

  it('ignores a variant it does not know', () => {
    const { container } = render(EmptyState, {
      title: 'No orders',
      variant: 'other' as unknown as 'nodata'
    });
    expect(container.querySelector('.empty-state')!.hasAttribute('data-variant')).toBe(false);
  });

  it('draws the picture as decoration and reserves its box when both sizes are real', () => {
    const { container } = render(EmptyState, {
      title: 'No orders',
      illustration: '/art/no-data.png',
      illustrationWidth: 172,
      illustrationHeight: 144
    });
    const img = container.querySelector('.empty-state-illustration img')!;
    expect(img.getAttribute('src')).toBe('/art/no-data.png');
    expect(img.getAttribute('alt')).toBe('');
    expect(img.getAttribute('width')).toBe('172');
    expect(img.getAttribute('height')).toBe('144');
  });

  it('writes neither size when only one is real', () => {
    const { container } = render(EmptyState, {
      title: 'No orders',
      illustration: '/art/no-data.png',
      illustrationWidth: 172
    });
    const img = container.querySelector('.empty-state-illustration img')!;
    expect(img.hasAttribute('width')).toBe(false);
    expect(img.hasAttribute('height')).toBe(false);
  });

  it('names the picture when alt text is given', () => {
    const { getByAltText } = render(EmptyState, {
      title: 'No orders',
      illustration: '/art/no-data.png',
      illustrationAlt: 'An empty box'
    });
    expect(getByAltText('An empty box')).toBeTruthy();
  });
});
