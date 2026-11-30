// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from 'svelte/server';
import BrandLoader from './BrandLoader/BrandLoader.svelte';
import { defaultBrandLoaderProperties } from './BrandLoader/properties';

describe('v1 images rendered on the server', () => {
  it('carry their src, as Svelte 4 rendered it', () => {
    const { body } = render(BrandLoader, {
      props: {
        properties: {
          ...defaultBrandLoaderProperties,
          brandLogoURL: 'https://cdn.example/logo.svg'
        }
      }
    });
    expect(body).toMatch(/<img[^>]* src="https:\/\/cdn\.example\/logo\.svg"/);
  });

  it('leave src off for an empty value', () => {
    const { body } = render(BrandLoader, {
      props: { properties: { ...defaultBrandLoaderProperties, brandLogoURL: '' } }
    });
    expect(body).toMatch(/<img(?![^>]* src=)[^>]*>/);
  });

  it('come from every image that legacySrc writes', () => {
    const root = join(process.cwd(), 'src/lib/v1');
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.svelte')
    );
    const images = files.flatMap((file) =>
      [...readFileSync(join(root, file), 'utf8').matchAll(/<img\b[\s\S]*?\/>/g)].map((tag) => ({
        file,
        tag: tag[0]
      }))
    );
    const written = images.filter(({ tag }) => tag.includes('use:legacySrc'));
    expect(written.length).toBe(17);
    for (const { file, tag } of written) {
      const value = /use:legacySrc=\{([^}]*)\}/.exec(tag)?.[1];
      // Badge and Banner read `properties?.` because a closure loses the `{#if}` narrowing.
      expect(tag.replaceAll('?.', '.'), file).toContain(`src={initialSrc(() => ${value})}`);
    }
  });
});
