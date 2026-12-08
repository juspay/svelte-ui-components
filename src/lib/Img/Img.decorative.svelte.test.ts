import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Img from './Img.svelte';

/** `decorative` is additive: omitted, alt text behaves exactly as before. */
describe('Img decorative', () => {
  it('keeps the given alt text when decorative is omitted', () => {
    const { container } = render(Img, { src: '/a.png', alt: 'A chart' });
    expect(container.querySelector('img')!.getAttribute('alt')).toBe('A chart');
  });

  it('forces empty alt text when decorative', () => {
    const { container } = render(Img, { src: '/a.png', alt: 'A chart', decorative: true });
    expect(container.querySelector('img')!.getAttribute('alt')).toBe('');
  });

  it('keeps a plain img for a non-svg source even with currentColor', () => {
    const { container } = render(Img, { src: '/a.png', alt: '', currentColor: true });
    expect(container.querySelector('img')).not.toBeNull();
    expect(container.querySelector('svg')).toBeNull();
  });
});
