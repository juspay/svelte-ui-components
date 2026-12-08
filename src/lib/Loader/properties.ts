export type LoaderProperties = {
  /** Preserve the existing gradient loader by default; opt into native border/orbit paint. */
  variant?: 'default' | 'border' | 'orbit';
  /**
   * Small inline spinner for the `border` variant: 16px, 2px ring, 0.6s turn. Omit it for
   * today's size, unchanged. The other variants ignore it. Exposed on the root element as
   * `data-size`. `--loader-width`, `--loader-height` and `--loader-spin-duration` still
   * win when set.
   */
  size?: 'sm';
  /** Optional accessible status name for a standalone spinner. */
  ariaLabel?: string;
  classes?: string;
  testId?: string;
};
