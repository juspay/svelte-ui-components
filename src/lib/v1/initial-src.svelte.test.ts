import { describe, expect, it } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';
import BrandLoader from './BrandLoader/BrandLoader.svelte';
import { defaultBrandLoaderProperties } from './BrandLoader/properties';
import { initialSrc } from './compat';

describe('v1 initialSrc', () => {
  it('gives the URL, and no attribute for an empty value', () => {
    expect(initialSrc(() => 'https://cdn.example/logo.svg')).toBe('https://cdn.example/logo.svg');
    expect(initialSrc(() => '')).toBeNull();
    expect(initialSrc(() => null)).toBeNull();
  });

  it('puts src on a client-rendered image and leaves later writes to legacySrc', () => {
    const target = document.createElement('div');
    document.body.append(target);
    const props = $state({
      properties: { ...defaultBrandLoaderProperties, brandLogoURL: 'https://cdn.example/a.svg' }
    });
    const component = mount(BrandLoader, { target, props });
    flushSync();
    const img = target.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('https://cdn.example/a.svg');

    props.properties = { ...props.properties, brandLogoURL: 'https://cdn.example/b.svg' };
    flushSync();
    expect(img.getAttribute('src')).toBe('https://cdn.example/b.svg');

    props.properties = { ...props.properties, brandLogoURL: '' };
    flushSync();
    expect(img.hasAttribute('src')).toBe(false);

    unmount(component);
    target.remove();
  });
});
