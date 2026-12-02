/** Share an in-flight import and let later consumers retry after a rejection. */
export function cacheSuccessfulLoad<T>(load: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | null = null;
  return () => {
    cached ??= load().catch((error: unknown) => {
      cached = null;
      throw error;
    });
    return cached;
  };
}

// The `.js` extension is required: a lazy import survives packaging verbatim, and Node's ESM
// resolver (unlike Vite) does not guess extensions, so `./render` fails to load outside a bundler.
export const loadMarkdownRenderer = cacheSuccessfulLoad(() => import('./markdown.js'));
export const loadEscapedMarkdownRenderer = cacheSuccessfulLoad(() => import('./render.js'));
