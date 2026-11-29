function disabledByFieldset(node: HTMLElement): boolean {
  for (let parent = node.parentElement; parent !== null; parent = parent.parentElement) {
    if (!(parent instanceof HTMLFieldSetElement) || !parent.disabled) {
      continue;
    }
    const legend = Array.from(parent.children).find((child) => child.localName === 'legend');
    if (legend?.contains(node) !== true) {
      return true;
    }
  }
  return false;
}

/** Native fieldset inheritance for the visible parts of a composite field. */
export function watchFieldsetDisabled(
  node: HTMLElement,
  update: (disabled: boolean) => void
): () => void {
  const sync = () => update(disabledByFieldset(node));
  const observer = new MutationObserver(sync);
  for (let parent = node.parentElement; parent !== null; parent = parent.parentElement) {
    if (parent instanceof HTMLFieldSetElement) {
      observer.observe(parent, {
        attributes: true,
        attributeFilter: ['disabled'],
        childList: true
      });
    }
  }
  sync();
  return () => observer.disconnect();
}
