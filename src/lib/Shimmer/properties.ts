export type ShimmerProperties = {
  testId?: string;
  classes?: string;
  /**
   * How many placeholder rows to draw. Omit it, or pass 1, for today's single rectangle,
   * unchanged. 2 or more draws that many rows in a busy stack that carries
   * `role="status"` and `aria-busy="true"`, so a page writes one line instead of a
   * wrapper and a loop. Whole numbers only; anything else keeps the single rectangle,
   * and more than 50 is drawn as 50. Every row reads the same `--shimmer-*` variables,
   * set on the stack's own `classes`, and `--shimmer-rows-gap` spaces them.
   */
  rows?: number;
  /**
   * Accessible name for the busy stack, for example "Loading orders", also placed inside the
   * status region as visually hidden text so it is announced. Used only when `rows` is 2 or
   * more; a single rectangle stays unnamed, as before.
   */
  label?: string;
};
