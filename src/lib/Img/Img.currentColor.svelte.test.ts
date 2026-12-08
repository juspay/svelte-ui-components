import { render, waitFor } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Img from './Img.svelte';

const NS = 'xmlns="http://www.w3.org/2000/svg"';
const serve = (body: string): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, text: async () => body }))
  );
};

afterEach(() => vi.unstubAllGlobals());

describe('Img currentColor on an .svg source', () => {
  it('inlines the file and repaints it in the text colour', async () => {
    serve(`<svg ${NS} viewBox="0 0 24 24"><path fill="#112233" d="M0 0h1v1z"/></svg>`);
    const { container } = render(Img, { src: '/icon.svg', alt: '', currentColor: true });
    await waitFor(() => expect(container.querySelector('svg path')).not.toBeNull());
    expect(container.querySelector('svg path')!.getAttribute('fill')).toBe('currentColor');
    expect(container.querySelector('img')).toBeNull();
  });

  it('keeps the file own colours when currentColor is omitted', async () => {
    serve(`<svg ${NS} viewBox="0 0 24 24"><path fill="#112233" d="M0 0h1v1z"/></svg>`);
    const { container } = render(Img, { src: '/icon.svg', alt: '', inlineSvg: true });
    await waitFor(() => expect(container.querySelector('svg path')).not.toBeNull());
    expect(container.querySelector('svg path')!.getAttribute('fill')).toBe('#112233');
  });

  it('does not let a crafted file plant an event handler on the host svg', async () => {
    // Comment + CDATA tricks that once let a regex over the markup invent a root attribute.
    serve(
      `<!-- fill:x --><svg ${NS}><![CDATA[ " --><svg xmlns='http://www.w3.org/2000/svg' onmouseover='alert(1)'/><!-- ]]></svg><?x --><?y ?>`
    );
    const { container } = render(Img, { src: '/evil.svg', alt: '', currentColor: true });
    await waitFor(() =>
      expect(container.querySelector('svg') ?? container.querySelector('img')).not.toBeNull()
    );
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(container.querySelector('[onmouseover]')).toBeNull();
    for (const element of Array.from(container.querySelectorAll('*'))) {
      expect(
        Array.from(element.attributes).some((attribute) => attribute.name.startsWith('on'))
      ).toBe(false);
    }
  });

  it('does not break a file whose title text contains "fill:"', async () => {
    serve(`<svg ${NS}><title>Pen: fill: solid</title><path fill="#000" d="M0 0h1v1z"/></svg>`);
    const { container } = render(Img, { src: '/icon.svg', alt: '', currentColor: true });
    await waitFor(() => expect(container.querySelector('svg path')).not.toBeNull());
    expect(container.querySelector('svg path')!.getAttribute('fill')).toBe('currentColor');
  });
});
