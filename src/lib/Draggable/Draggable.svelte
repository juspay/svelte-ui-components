<script lang="ts">
  import { capturePointer, releasePointer } from '../_interaction/pointerCapture';
  import { closestInEventPath } from '../_interaction/dismissal';
  import type { DraggableProperties, DragPosition } from './properties';
  import { readDeprecatedProps, resolveDeprecatedProp } from '../deprecation';

  let {
    x = $bindable(0),
    y = $bindable(0),
    axis = 'both',
    handle,
    bounds = null,
    disabled = false,
    step = 16,
    dragLabel = 'Drag to move',
    children,
    onmovestart: onmovestartProp,
    onMoveStart: onMoveStartLegacy,
    onmove: onmoveProp,
    onMove: onMoveLegacy,
    onmoveend: onmoveendProp,
    onMoveEnd: onMoveEndLegacy,
    testId,
    classes
  }: DraggableProperties = $props();

  // Every spelling this component still accepts resolves to one value; the lowercase one wins.
  const onmovestart = $derived(
    resolveDeprecatedProp(
      'Draggable',
      'onMoveStart',
      'onmovestart',
      onMoveStartLegacy,
      onmovestartProp
    )
  );
  const onmove = $derived(
    resolveDeprecatedProp('Draggable', 'onMove', 'onmove', onMoveLegacy, onmoveProp)
  );
  const onmoveend = $derived(
    resolveDeprecatedProp('Draggable', 'onMoveEnd', 'onmoveend', onMoveEndLegacy, onmoveendProp)
  );

  // Read once at mount so a deprecated spelling is reported even if the event never fires.
  $effect.pre(() => {
    readDeprecatedProps(onmovestart, onmove, onmoveend);
  });

  let active: {
    pointerId: number;
    owner: HTMLElement;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
  } | null = $state(null);

  // Searched over the event's composed path rather than from `event.target`: a
  // `<sui-button>` nested inside a Draggable retargets to its host, so a plain
  // `closest('button')` misses the real control and the press starts a drag
  // instead of activating it.
  function isInteractive(event: Event): boolean {
    return (
      closestInEventPath(event, 'input, textarea, select, button, a, [contenteditable="true"]') !==
      null
    );
  }

  function withinHandle(event: Event): boolean {
    if (typeof handle !== 'string' || handle.length === 0) {
      return !isInteractive(event);
    }
    return closestInEventPath(event, handle) !== null;
  }

  function clamp(node: HTMLElement, nextX: number, nextY: number): DragPosition {
    if (bounds !== 'viewport' || typeof window === 'undefined') {
      return { x: nextX, y: nextY };
    }
    const rect = node.getBoundingClientRect();
    let resultX = nextX;
    let resultY = nextY;
    if (rect.left + (nextX - x) < 0) {
      resultX = x - rect.left;
    } else if (rect.right + (nextX - x) > window.innerWidth) {
      resultX = x + (window.innerWidth - rect.right);
    }
    if (rect.top + (nextY - y) < 0) {
      resultY = y - rect.top;
    } else if (rect.bottom + (nextY - y) > window.innerHeight) {
      resultY = y + (window.innerHeight - rect.bottom);
    }
    return { x: resultX, y: resultY };
  }

  function startDrag(event: PointerEvent & { currentTarget: HTMLElement }): void {
    if (disabled || active !== null || !withinHandle(event)) {
      return;
    }
    event.preventDefault();
    if (!capturePointer(event.currentTarget, event.pointerId)) {
      return;
    }
    active = {
      owner: event.currentTarget,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseX: x,
      baseY: y
    };
    onmovestart?.({ x, y });
  }

  function moveDrag(event: PointerEvent & { currentTarget: HTMLElement }): void {
    if (active === null || active.pointerId !== event.pointerId) {
      return;
    }
    const nextX = axis === 'y' ? x : active.baseX + (event.clientX - active.startX);
    const nextY = axis === 'x' ? y : active.baseY + (event.clientY - active.startY);
    const clamped = clamp(event.currentTarget, nextX, nextY);
    x = clamped.x;
    y = clamped.y;
    onmove?.({ x, y });
  }

  function finishDrag(): void {
    const session = active;
    if (session === null) {
      return;
    }
    active = null;
    releasePointer(session.owner, session.pointerId);
    onmoveend?.({ x, y });
  }

  function endDrag(event: PointerEvent): void {
    if (active?.pointerId === event.pointerId) {
      finishDrag();
    }
  }

  function keyDrag(event: KeyboardEvent & { currentTarget: HTMLElement }): void {
    if (disabled || event.target !== event.currentTarget) {
      return;
    }
    let nextX = x;
    let nextY = y;
    let moved = false;
    if (axis !== 'y' && event.key === 'ArrowLeft') {
      nextX = x - step;
      moved = true;
    } else if (axis !== 'y' && event.key === 'ArrowRight') {
      nextX = x + step;
      moved = true;
    } else if (axis !== 'x' && event.key === 'ArrowUp') {
      nextY = y - step;
      moved = true;
    } else if (axis !== 'x' && event.key === 'ArrowDown') {
      nextY = y + step;
      moved = true;
    }
    if (moved) {
      event.preventDefault();
      const clamped = clamp(event.currentTarget, nextX, nextY);
      x = clamped.x;
      y = clamped.y;
      onmove?.({ x, y });
    }
  }
</script>

<svelte:window onblur={finishDrag} />

<!-- This named content group moves with arrow keys; it can contain independent
     controls, so button semantics would hide their accessibility semantics. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  class="draggable {classes ?? ''}"
  class:dragging={active !== null}
  data-pw={typeof testId === 'string' ? testId : null}
  tabindex={disabled ? -1 : 0}
  role="group"
  aria-label={dragLabel}
  style:transform={`translate(${x}px, ${y}px)`}
  onpointerdown={startDrag}
  onpointermove={moveDrag}
  onpointerup={endDrag}
  onpointercancel={endDrag}
  onlostpointercapture={endDrag}
  onkeydown={keyDrag}
>
  {#if typeof children === 'function'}
    {@render children()}
  {/if}
</div>

<style>
  .draggable {
    box-sizing: border-box;
    width: var(--draggable-width, fit-content);
    height: var(--draggable-height, fit-content);
    cursor: var(--draggable-cursor, grab);
    touch-action: none;
  }

  .draggable.dragging {
    cursor: var(--draggable-cursor-active, grabbing);
    user-select: none;
  }

  .draggable:focus-visible {
    outline: var(--draggable-focus-outline, 2px solid #3b5bdb);
    outline-offset: var(--draggable-focus-outline-offset, 2px);
  }

  @media (prefers-reduced-motion: reduce) {
    .draggable {
      transition: none;
    }
  }
</style>
