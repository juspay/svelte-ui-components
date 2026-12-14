import type { Snippet } from 'svelte';

/** Edges in viewport pixels before conversion to overlay coordinates. */
export type SkeletonBlockBox = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;
export type SkeletonBlock = { box: SkeletonBlockBox; radius: string };

export type SkeletonProperties = {
  /** Mask the rendered children while data is pending. */
  loading: boolean;
  /** Live announcement for a loading cycle. Defaults to "Loading". */
  label?: string;
  /** Minimum time in milliseconds to keep the mask after loading starts. Defaults to zero. */
  minDuration?: number;
  /** Additional classes on the root, including while loaded. */
  classes?: string;
  /** Root data-pw value. Measured blocks append "-block". */
  testId?: string;
  /** The real layout populated with representative placeholder values while loading. */
  children: Snippet;
};
