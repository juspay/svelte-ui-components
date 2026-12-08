/**
 * Repaints an already-parsed SVG so it follows the surrounding text colour. Works on the DOM,
 * never on the markup: a regular expression over the source text can be steered by comments,
 * CDATA or a `<title>` that merely contains "fill:", and can rewrite the document's own
 * structure. Only `fill` and `stroke` attributes and the same two declarations inside an
 * inline `style` change. `none`, `currentColor`, `inherit`, `transparent` and `url(...)`
 * paints are kept, so gradients and cut-outs still work, and anything inside a `<mask>` or a
 * `<clipPath>` is left alone, because there the colour is a luminance or coverage value and
 * not a visible paint.
 */
const KEEP = /^(none|currentcolor|inherit|transparent|url\()/i;
const PAINT_ATTRIBUTES = ['fill', 'stroke'];

const repaintStyle = (style: string): string =>
  style
    .split(';')
    .map((declaration) => {
      const colon = declaration.indexOf(':');
      if (colon < 0) {
        return declaration;
      }
      const property = declaration.slice(0, colon).trim().toLowerCase();
      const value = declaration.slice(colon + 1).trim();
      return PAINT_ATTRIBUTES.includes(property) && !KEEP.test(value)
        ? `${property}:currentColor`
        : declaration;
    })
    .join(';');

export const paintWithCurrentColor = (root: Element): void => {
  for (const element of [root, ...Array.from(root.querySelectorAll('*'))]) {
    if (element.closest('mask, clipPath') !== null) {
      continue;
    }
    for (const name of PAINT_ATTRIBUTES) {
      const value = element.getAttribute(name);
      if (value !== null && !KEEP.test(value.trim())) {
        element.setAttribute(name, 'currentColor');
      }
    }
    const style = element.getAttribute('style');
    if (style !== null) {
      element.setAttribute('style', repaintStyle(style));
    }
  }
};
