import { composedParent } from './focusable';

/** Position reads can follow nested scroll events without running more than once per frame. */
export function watchViewport(onChange: () => void, coalesce = true): () => void {
  let frame: number | null = null;
  function schedule(): void {
    if (frame !== null) {
      return;
    }
    frame = requestAnimationFrame(() => {
      frame = null;
      onChange();
    });
  }

  const update = coalesce ? schedule : onChange;
  window.addEventListener('scroll', update, { capture: true, passive: true });
  window.addEventListener('resize', update);
  return () => {
    window.removeEventListener('scroll', update, { capture: true });
    window.removeEventListener('resize', update);
    if (frame !== null) {
      cancelAnimationFrame(frame);
    }
  };
}

/** Keep scoped CSS with its shadow root and optionally stay in the dialog's top layer. */
export function viewportPortalTarget(node: Node, withinDialog = false): Node {
  const dialog =
    withinDialog && typeof Element !== 'undefined' && node instanceof Element
      ? node.closest('dialog[open]')
      : null;
  if (dialog !== null) {
    return dialog;
  }
  const root = typeof node.getRootNode === 'function' ? node.getRootNode() : null;
  return typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot ? root : document.body;
}

/** Convert viewport coordinates to the portal's actual fixed-position space. */
export function viewportPortalPosition(target: Node, left: number, top: number) {
  const unchanged = { left, top, transform: '' };
  const owner = target?.ownerDocument;
  if (
    owner === null ||
    typeof owner === 'undefined' ||
    typeof Element === 'undefined' ||
    typeof ShadowRoot === 'undefined'
  ) {
    return unchanged;
  }
  let ancestor =
    target instanceof Element ? target : target instanceof ShadowRoot ? target.host : null;
  const view = owner.defaultView;
  while (ancestor !== null) {
    const style = view?.getComputedStyle(ancestor);
    if (
      [
        style?.transform,
        style?.translate,
        style?.rotate,
        style?.scale,
        style?.filter,
        style?.backdropFilter,
        style?.perspective
      ].some((value) => typeof value === 'string' && value !== '' && value !== 'none')
    ) {
      break;
    }
    ancestor = composedParent(ancestor);
  }
  if (ancestor === null) {
    return unchanged;
  }

  // Measure inside the portal itself. A containing block can be outside its
  // shadow tree, and measuring inside the ancestor would miss the portal's
  // actual origin and basis when nested transforms or scrolling are present.
  const probe = owner.createElement('span');
  probe.style.cssText =
    'all:initial;position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none';
  target.appendChild(probe);
  const origin = probe.getBoundingClientRect();
  probe.style.left = '100px';
  const x = probe.getBoundingClientRect();
  probe.style.left = '0';
  probe.style.top = '100px';
  const y = probe.getBoundingClientRect();
  probe.remove();

  const a = (x.left - origin.left) / 100;
  const b = (x.top - origin.top) / 100;
  const c = (y.left - origin.left) / 100;
  const d = (y.top - origin.top) / 100;
  const determinant = a * d - b * c;
  if (Math.abs(determinant) < 0.000001) {
    return unchanged;
  }

  const dx = left - origin.left;
  const dy = top - origin.top;
  return {
    left: (d * dx - c * dy) / determinant,
    top: (a * dy - b * dx) / determinant,
    // Cancel the dialog's scale/rotation for the overlay, which is measured in viewport pixels.
    transform: `matrix(${d / determinant},${-b / determinant},${-c / determinant},${a / determinant},0,0)`
  };
}
