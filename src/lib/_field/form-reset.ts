function ownerForm(control: Element): HTMLFormElement | null {
  const Form = control.ownerDocument.defaultView?.HTMLFormElement;
  return typeof Form === 'function' && 'form' in control && control.form instanceof Form
    ? control.form
    : null;
}

/** Observe native reset in the control's own tree, including shadow-root forms. */
export function watchFormReset(
  control: Element,
  callback: (event: Event) => void,
  getForm: () => HTMLFormElement | null = () => ownerForm(control)
): () => void {
  const roots = new Set<EventTarget>();
  let alive = true;
  const reset = (event: Event) => {
    if (event.target === getForm()) {
      callback(event);
    }
  };
  const observe = (root: EventTarget) => {
    if (!roots.has(root)) {
      roots.add(root);
      root.addEventListener('reset', reset, true);
    }
  };
  observe(control.ownerDocument);
  const observeShadowRoot = () => {
    if (!alive) {
      return;
    }
    const root = control.getRootNode();
    if (root instanceof ShadowRoot) {
      observe(root);
    }
  };
  observeShadowRoot();
  // Snippet bindings can attach before their fragment enters its final tree.
  queueMicrotask(observeShadowRoot);
  return () => {
    alive = false;
    roots.forEach((root) => root.removeEventListener('reset', reset, true));
    roots.clear();
  };
}

/** Reconcile controlled state after the native reset and any consumer veto. */
export function watchSettledFormReset<T>(
  control: Element,
  read: () => T,
  restore: (previous: T) => void
): () => void {
  const pending = new Set<ReturnType<typeof setTimeout>>();
  const stop = watchFormReset(control, (event) => {
    const previous = read();
    // A microtask can run between capture and a later listener that cancels reset.
    // Keep each reset until its own event settles, including when a later one is canceled.
    const timer = setTimeout(() => {
      pending.delete(timer);
      if (!event.defaultPrevented && control.isConnected) {
        restore(previous);
      }
    }, 0);
    pending.add(timer);
  });
  return () => {
    stop();
    pending.forEach((timer) => clearTimeout(timer));
    pending.clear();
  };
}
