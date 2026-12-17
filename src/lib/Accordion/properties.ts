import type { Snippet } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import type { HTMLDetailsAttributes, HTMLAttributes } from 'svelte/elements';

export type AccordionProperties = OptionalAccordionProperties & AccordionEventProperties;

export type OptionalAccordionProperties = {
  /** Use native details/summary semantics, including before hydration. */
  native?: boolean;
  /** Native details attachment for host-owned motion/measurement. */
  attachment?: Attachment<HTMLDetailsElement>;
  /** Attributes on the native details element. */
  nativeAttrs?: Omit<HTMLDetailsAttributes, 'open' | 'class' | 'ontoggle'>;
  /** Attributes on the native summary element. */
  summaryAttrs?: HTMLAttributes<HTMLElement>;
  element?: HTMLDetailsElement | null;
  expand?: boolean;
  children?: Snippet;
  trigger?: Snippet<[{ expanded: boolean }]>;
  triggerClasses?: string;
  classes?: string;
  testId?: string;
  /**
   * Disables the built-in trigger: clicks and Enter/Space no longer toggle,
   * the trigger is removed from the tab order, and `aria-disabled="true"` is
   * emitted. The trigger element also gets a `disabled` class so consumers can
   * style the locked state. `expand` is still honoured, so a disabled accordion
   * can be shown open or closed under external (controlled) state.
   */
  disabled?: boolean;
  /**
   * `id` for the collapsible panel, which the built-in trigger references via
   * `aria-controls`. Defaults to a generated, per-instance id, so the trigger and
   * panel are always linked without any caller involvement. Supply one only when
   * something else needs to reference the panel by a known id.
   */
  panelId?: string;
  /**
   * Mounts `children` only once the panel is first expanded, then keeps them
   * mounted. For long lists of mostly-closed panels, where rendering every
   * closed body up front is the cost. Off by default: closed content is
   * rendered (though `inert`) exactly as before.
   */
  lazy?: boolean;
};

export type AccordionEventProperties = {
  ontoggle?: (expanded: boolean) => void;
  /** @deprecated Use `ontoggle` instead. */
  onToggle?: (expanded: boolean) => void;
};
