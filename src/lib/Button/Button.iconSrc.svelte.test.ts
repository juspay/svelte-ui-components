import { render, waitFor } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Button from './Button.svelte';

/** `iconSrc` is additive: omitted, the button renders exactly what it did before. */
describe('Button iconSrc', () => {
  it('draws no picture when iconSrc is omitted', () => {
    const { container } = render(Button, { text: 'Add' });
    expect(container.querySelector('.button-icon')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
  });

  it('draws the source as a decorative picture before the label', () => {
    const { container } = render(Button, { text: 'Add', iconSrc: '/icons/plus.png' });
    const holder = container.querySelector('.button-icon.button-icon-src')!;
    const img = holder.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('/icons/plus.png');
    expect(img.getAttribute('alt')).toBe('');
  });

  it('ignores an empty source', () => {
    const { container } = render(Button, { text: 'Add', iconSrc: '' });
    expect(container.querySelector('.button-icon')).toBeNull();
  });
});

describe('Button iconSrc with an .svg source', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('inlines the icon and paints it in the text colour', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        text: async () =>
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#112233" d="M0 0h1v1z"/></svg>'
      }))
    );
    const { container } = render(Button, { text: 'Add', iconSrc: '/icons/plus.svg' });
    await waitFor(() =>
      expect(container.querySelector('.button-icon-src svg path')).not.toBeNull()
    );
    expect(container.querySelector('.button-icon-src svg path')!.getAttribute('fill')).toBe(
      'currentColor'
    );
  });
});
