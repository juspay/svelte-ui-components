import type { HTMLImgAttributes } from 'svelte/elements';

export type ImgProperties = MandatoryImgProperties & OptionalImgProperties & ImgEventProperties;

export type MandatoryImgProperties = {
  src: string;
  alt: string;
};

export type OptionalImgProperties = {
  /** Render only the native element, without component appearance or layout wrappers. */
  unstyled?: boolean;
  /** Native image attributes, present during SSR and before the first request.
   * Component-owned source, alternative text, classes, callbacks and test hooks
   * must use their dedicated props instead. */
  nativeAttrs?: Omit<HTMLImgAttributes, 'src' | 'alt' | 'class' | 'onerror' | 'onload'>;
  /** Bindable native image/SVG reference for measurement and animation. */
  element?: HTMLImageElement | SVGSVGElement | null;
  fallback?: string | null;
  classes?: string;
  /**
   * Fetch `.svg` / `data:image/svg+xml` sources and inline their markup into an
   * `<svg>` host element so page CSS (currentColor, fill/stroke overrides) applies
   * to the icon. Non-SVG sources always render the plain `<img>`. If fetching or
   * parsing fails, the component falls back to the plain `<img>` (and from there
   * to the regular `fallback`/`onerror` chain).
   */
  inlineSvg?: boolean;
  /**
   * Hook to rewrite the fetched SVG markup before it is inlined (e.g. recolor
   * hardcoded fills). Receives the raw SVG text and returns the transformed text.
   * Providing a transform implies `inlineSvg`. The inlining effect re-runs when
   * the prop identity changes, so consumers can pass a closure over reactive
   * state (e.g. a theme colour) to get live re-renders on theme change.
   */
  transformSvg?: (svg: string) => string;
  /**
   * Marks the picture as decoration: it is given empty alternative text and hidden from
   * assistive technology whatever `alt` says. Omit it for today's behaviour, where an
   * empty `alt` already does the same and a non-empty one names the picture.
   */
  decorative?: boolean;
  /**
   * Paints a monochrome `.svg` source with the surrounding text colour: every colour
   * the file draws with becomes `currentColor`, and `none` and `url(...)` paints are left
   * alone. Implies `inlineSvg`. The repaint runs on the parsed SVG after `transformSvg`, so a
   * consumer transform sees the file as fetched. Anything inside a `<mask>` or `<clipPath>`
   * keeps its own colours. The source must be readable by `fetch` (CORS), as for
   * `inlineSvg`; if it is not, the plain `<img>` shows in the file's own colours. Omit it for
   * the file's own colours, as before.
   */
  currentColor?: boolean;
  testId?: string;
};

export type ImgEventProperties = {
  onload?: (event: Event) => void;
  /** Released 4.x callback remains callable without an argument. */
  onerror?: () => void;
  /** @deprecated Use `onerror` instead. */
  onError?: () => void;
  /** Opt-in native error event, after the same fallback chain as onerror. */
  onimageerror?: (event: Event) => void;
};
