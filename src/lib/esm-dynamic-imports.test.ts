import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// A relative lazy import ships verbatim in dist. Vite guesses the extension, but Node's ESM
// resolver does not, so `import('./render')` breaks every consumer that loads the package
// outside a bundler (server code, Node scripts, test harnesses).
const LIB = join(process.cwd(), 'src/lib');
const DYNAMIC_RELATIVE_IMPORT = /\bimport\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g;
const SHIPPED = /\.(ts|js|svelte)$/;
const NOT_SHIPPED = /\.(test|spec)\.ts$|\.svelte\.test\.ts$|\.d\.ts$/;

const shippedFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return shippedFiles(path);
    }
    return SHIPPED.test(name) && !NOT_SHIPPED.test(name) ? [path] : [];
  });

describe('relative dynamic imports', () => {
  it('name the file they load, extension included', () => {
    const offenders = shippedFiles(LIB).flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(DYNAMIC_RELATIVE_IMPORT)]
        .map((match) => match[1])
        .filter((specifier) => !/\.(js|svelte|json)$/.test(specifier))
        .map((specifier) => `${relative(LIB, file)}: import('${specifier}')`)
    );
    expect(offenders).toEqual([]);
  });
});
