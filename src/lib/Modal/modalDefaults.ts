import { getContext, setContext } from 'svelte';
import type { ScrollContainer } from '#lib/types.js';

/**
 * Defaults every Modal below a component reads instead of each call site repeating them.
 * Set once, in a layout's script, with `setModalDefaults`. Svelte only: a custom element
 * has no component tree to inherit from, so `<sui-modal>` keeps taking `scrollContainer`
 * as a property.
 */
export type ModalDefaults = {
  /**
   * Used as the Modal's `scrollContainer` when the Modal is given none of its own. A
   * `scrollContainer` prop, including an explicit `null`, always wins over it.
   */
  scrollContainer?: ScrollContainer;
};

const MODAL_DEFAULTS_KEY = Symbol.for('@juspay/svelte-ui-components/modal-defaults');

/** Call during component initialisation, like any Svelte context setter. */
export const setModalDefaults = (defaults: ModalDefaults): void => {
  setContext(MODAL_DEFAULTS_KEY, defaults);
};

export const getModalDefaults = (): ModalDefaults | null =>
  getContext<ModalDefaults | null>(MODAL_DEFAULTS_KEY) ?? null;

/**
 * Only an omitted argument falls through to the default: `null` is the caller asking for
 * no lock, so it must reach the Modal untouched.
 */
export const resolveModalScrollContainer = (
  defaults: ModalDefaults | null,
  own?: ScrollContainer
) => (typeof own === 'undefined' ? defaults?.scrollContainer : own);
