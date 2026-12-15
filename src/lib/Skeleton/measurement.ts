/* Derived from phantom-ui (DOM measurement, visibility and overlay rendering).
MIT License

Copyright (c) 2026 Aejkatappaja

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

import type { SkeletonBlock, SkeletonBlockBox } from './properties';

export const limit = 600;
const atomic =
  'img,svg,video,audio,canvas,iframe,input,select,textarea,object,embed,button,[role="checkbox"],[data-shimmer-no-children]';
const ignored = '[data-shimmer-ignore], [data-shimmer-ignore-header] thead';
const nested = '[data-skeleton][aria-busy="true"]';
const skip = ignored + ',' + nested;

export const intersect = (a: SkeletonBlockBox, b: SkeletonBlockBox) => ({
  left: Math.max(a.left, b.left),
  right: Math.min(a.right, b.right),
  top: Math.max(a.top, b.top),
  bottom: Math.min(a.bottom, b.bottom)
});

export const visible = (box: SkeletonBlockBox) => box.right > box.left && box.bottom > box.top;

const union = (a: SkeletonBlockBox, b: SkeletonBlockBox) => ({
  left: Math.min(a.left, b.left),
  right: Math.max(a.right, b.right),
  top: Math.min(a.top, b.top),
  bottom: Math.max(a.bottom, b.bottom)
});

export const appendBlock = (blocks: SkeletonBlock[], box: SkeletonBlockBox, radius = '') => {
  if (!visible(box)) {
    return;
  }
  if (blocks.length < limit) {
    blocks.push({ box, radius });
  } else {
    // Keep the last slot for the visible remainder, even across sibling roots.
    const last = blocks.at(-1);
    if (typeof last !== 'object') {
      return;
    }
    last.box = union(last.box, box);
    last.radius = '';
  }
};

export function localBox(
  box: SkeletonBlockBox,
  bounds: SkeletonBlockBox,
  scaleX: number,
  scaleY: number
) {
  return {
    left: (box.left - bounds.left) / scaleX,
    top: (box.top - bounds.top) / scaleY,
    width: (box.right - box.left) / scaleX,
    height: (box.bottom - box.top) / scaleY
  };
}

export function isTextLeaf(display: string, children: string[]) {
  return display !== 'contents' && children.every((tag) => tag === 'br' || tag === 'wbr');
}

// Keep geometry in viewport pixels until the final write. Scrollports exclude
// borders and scrollbars. Sticky cells may move independently of their thead.
const childClip = (element: Element, parent: SkeletonBlockBox, style: CSSStyleDeclaration) => {
  let clip = parent;
  if (
    style.display !== 'contents' &&
    style.display !== 'inline' &&
    (style.overflowX !== 'visible' || style.overflowY !== 'visible')
  ) {
    const rect = element.getBoundingClientRect();
    const sx =
      element instanceof HTMLElement && element.offsetWidth > 0
        ? rect.width / element.offsetWidth
        : 1;
    const sy =
      element instanceof HTMLElement && element.offsetHeight > 0
        ? rect.height / element.offsetHeight
        : 1;
    const left = rect.left + element.clientLeft * sx;
    const top = rect.top + element.clientTop * sy;
    clip = intersect(parent, {
      left: style.overflowX === 'visible' ? parent.left : left,
      right: style.overflowX === 'visible' ? parent.right : left + element.clientWidth * sx,
      top: style.overflowY === 'visible' ? parent.top : top,
      bottom: style.overflowY === 'visible' ? parent.bottom : top + element.clientHeight * sy
    });
  }
  if (element instanceof HTMLTableElement && element.tHead?.matches(ignored)) {
    let top = Math.max(clip.top, element.tHead.getBoundingClientRect().bottom);
    for (const cell of element.tHead.querySelectorAll('th,td')) {
      top = Math.max(top, cell.getBoundingClientRect().bottom);
    }
    return { ...clip, top };
  }
  return clip;
};

const drawSkeleton = (content: HTMLElement, overlay: HTMLElement, prefix: string) => {
  const bounds = overlay.getBoundingClientRect();
  const owner = overlay.ownerDocument;
  const range = owner.createRange();
  const blocks: SkeletonBlock[] = [];

  const append = (box: SkeletonBlockBox, radius = '') => appendBlock(blocks, box, radius);

  const capture = (element: Element, clip: SkeletonBlockBox) => {
    const box = element.getBoundingClientRect();
    if (!visible(box)) {
      return;
    }
    const width = Number(element.getAttribute('data-shimmer-width'));
    const height = Number(element.getAttribute('data-shimmer-height'));
    append(
      intersect(clip, {
        left: box.left,
        top: box.top,
        right: width > 0 ? box.left + width * scaleX : box.right,
        bottom: height > 0 ? box.top + height * scaleY : box.bottom
      }),
      getComputedStyle(element).borderRadius
    );
  };

  // A cell collects clipped text ranges into one block. Layout wrappers never
  // contribute their full width, and atomic content keeps its own shape.
  const walk = (
    node: Node,
    clip: SkeletonBlockBox,
    cell?: (rect: SkeletonBlockBox) => void
  ): void => {
    if (!visible(clip)) {
      return;
    }
    if (node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim().length > 0) {
      range.selectNodeContents(node);
      const rect = intersect(clip, range.getBoundingClientRect());
      if (visible(rect)) {
        (cell ?? append)(rect);
      }
      return;
    }
    if (!(node instanceof Element) || node.matches(skip)) {
      return;
    }
    const style = getComputedStyle(node);
    if (style.display === 'none' || (style.opacity === '0' && node.shadowRoot === null)) {
      return;
    }
    // The loading mask itself hides controls without removing their boxes.
    if (node.shadowRoot !== null || node.matches(atomic)) {
      capture(node, clip);
      return;
    }
    if (style.visibility !== 'visible') {
      return;
    }
    // A marked cell or wrapper sends each text run straight to the overlay.
    const lines = node.hasAttribute('data-shimmer-lines');
    if (node.matches('td,th')) {
      let value: SkeletonBlockBox | null = null;
      const collect = (rect: SkeletonBlockBox) => {
        value = value !== null ? union(value, rect) : rect;
      };
      const area = intersect(clip, node.getBoundingClientRect());
      node.childNodes.forEach((child) => walk(child, area, lines ? append : collect));
      if (value !== null) {
        append(value);
      }
      return;
    }
    if (
      !lines &&
      typeof cell !== 'function' &&
      isTextLeaf(
        style.display,
        Array.from(node.children, (child) => child.localName)
      )
    ) {
      if ((node.textContent ?? '').trim().length > 0) {
        capture(node, clip);
      }
      return;
    }
    const inner = childClip(node, clip, style);
    const collect = lines ? append : cell;
    node.childNodes.forEach((child) => walk(child, inner, collect));
  };

  const local = getComputedStyle(overlay);
  const scaleX = bounds.width / (parseFloat(local.width) || 1);
  const scaleY = bounds.height / (parseFloat(local.height) || 1);
  content.childNodes.forEach((child) => walk(child, bounds));
  const fragment = owner.createDocumentFragment();
  for (const { box, radius } of blocks) {
    const block = owner.createElement('div');
    block.dataset.pw = prefix + '-block';
    const rect = localBox(box, bounds, scaleX, scaleY);
    block.style.left = rect.left + 'px';
    block.style.top = rect.top + 'px';
    block.style.width = rect.width + 'px';
    block.style.height = rect.height + 'px';
    if (radius.length > 0 && radius !== '0px') {
      block.style.borderRadius = radius;
    }
    fragment.append(block);
  }
  overlay.replaceChildren(fragment);
};

// The host separates the fieldset from any projected legend. All slotted
// controls inherit disabledness synchronously, even when their attributes change.
function disableProjected(host: HTMLElement) {
  const boundary = host.ownerDocument.createElement('fieldset');
  boundary.disabled = true;
  boundary.style.display = 'contents';
  boundary.setAttribute('role', 'presentation');
  host.before(boundary);
  if (typeof boundary.moveBefore === 'function' && host.parentNode !== null) {
    boundary.moveBefore(host, null);
  } else {
    boundary.append(host);
  }

  return () => {
    const parent = boundary.parentNode;
    if (parent !== null && typeof parent.moveBefore === 'function') {
      for (const child of Array.from(boundary.childNodes)) {
        parent.moveBefore(child, boundary);
      }
      boundary.remove();
    } else if (parent !== null) {
      boundary.replaceWith(...boundary.childNodes);
    } else if (host.parentNode === boundary) {
      host.remove();
    }
  };
}

export const observeSkeleton = (fieldset: HTMLElement, overlay: HTMLElement, prefix: string) => {
  const host = overlay.parentElement;
  if (host === null) {
    return;
  }
  // The custom element projects its light DOM through a slot. A fieldset in
  // shadow DOM neither contains nor disables the projected form controls.
  const root = fieldset.getRootNode();
  const projected =
    root instanceof ShadowRoot &&
    root.host instanceof HTMLElement &&
    root.host.localName === 'sui-skeleton' &&
    fieldset.querySelector('slot') !== null
      ? root.host
      : null;
  const restoreProjection = projected === null ? null : disableProjected(projected);
  const content = projected ?? fieldset;
  const fonts = content.ownerDocument.fonts;
  let frame = 0;
  const schedule = () => {
    if (frame === 0) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        drawSkeleton(content, overlay, prefix);
      });
    }
  };
  const resize = new ResizeObserver(schedule);
  const observed = new Set<Element>();
  const restore = new Map<Element, () => void>();

  const styles = new Map<Element, { property: string; undo: () => void }>();
  const textMasks = new Set<Element>();

  function maskProjected(element: Element) {
    if (!(element instanceof HTMLElement || element instanceof SVGElement)) {
      return;
    }
    const property = element.matches(ignored)
      ? '-webkit-text-fill-color'
      : element.matches(atomic) || element.shadowRoot !== null
        ? 'visibility'
        : null;
    const applied = styles.get(element);
    if (applied?.property === property) {
      return;
    }
    applied?.undo();
    if (property === null) {
      styles.delete(element);
      return;
    }
    const previous = element.style.getPropertyValue(property);
    const priority = element.style.getPropertyPriority(property);
    element.style.setProperty(
      property,
      property === 'visibility' ? 'hidden' : 'currentColor',
      'important'
    );
    styles.set(element, {
      property,
      undo: () => element.style.setProperty(property, previous, priority)
    });
  }

  // Hide whole branches except paths to genuine headings and independent loaders.
  const sync = () => {
    const boxes = new Set<Element>();
    const mask = new Set<Element>();
    const needed = new Set<Element>();
    const visit = (element: Element, hidden: boolean) => {
      if (textMasks.has(element)) {
        if (!hidden) {
          needed.add(element);
        }
        return;
      }
      if (element.matches(nested)) {
        return;
      }
      boxes.add(element);
      if (projected !== null) {
        maskProjected(element);
      }
      if (element.matches(ignored)) {
        return;
      }
      if (!hidden && element.querySelector(skip) === null) {
        mask.add(element);
        hidden = true;
      }
      if (element.shadowRoot !== null) {
        mask.add(element);
        return;
      }
      visitChildren(element, hidden);
    };
    function visitChildren(parent: Element, hidden: boolean) {
      // A mixed branch cannot be inert as a whole. Give just its bare text
      // an accessibility boundary, retaining the framework's original nodes.
      for (const child of Array.from(parent.childNodes)) {
        if (child instanceof Element) {
          visit(child, hidden);
        } else if (!hidden && child instanceof Text && child.data.trim().length > 0) {
          const span = parent.ownerDocument.createElement('span');
          span.style.display = 'contents';
          span.setAttribute('aria-hidden', 'true');
          span.setAttribute('inert', '');
          child.before(span);
          span.append(child);
          textMasks.add(span);
          needed.add(span);
        }
      }
    }
    if (projected === null) {
      visit(content, false);
    } else {
      visitChildren(content, false);
      for (const [element, style] of styles) {
        if (!boxes.has(element)) {
          style.undo();
          styles.delete(element);
        }
      }
    }
    for (const span of textMasks) {
      if (!needed.has(span)) {
        span.replaceWith(...span.childNodes);
        textMasks.delete(span);
      }
    }
    for (const [element, undo] of restore) {
      if (!mask.has(element)) {
        undo();
        restore.delete(element);
      }
    }
    for (const element of mask) {
      if (!restore.has(element)) {
        const inert = element.hasAttribute('inert');
        const aria = element.getAttribute('aria-hidden');
        element.setAttribute('inert', '');
        element.setAttribute('aria-hidden', 'true');
        element.toggleAttribute('data-skeleton-shadow', Boolean(element.shadowRoot));
        restore.set(element, () => {
          element.toggleAttribute('inert', inert);
          if (aria === null) {
            element.removeAttribute('aria-hidden');
          } else {
            element.setAttribute('aria-hidden', aria);
          }
          element.removeAttribute('data-skeleton-shadow');
        });
      }
    }
    for (const element of observed) {
      if (!boxes.has(element)) {
        resize.unobserve(element);
        observed.delete(element);
      }
    }
    for (const element of boxes) {
      if (!observed.has(element)) {
        resize.observe(element);
        observed.add(element);
      }
    }
    schedule();
  };

  const mutations = new MutationObserver((records) => {
    const owned = records.filter(({ target }) => {
      const element = target instanceof Element ? target : target.parentElement;
      return projected !== null || element?.parentElement?.closest(nested) === host;
    });
    if (
      owned.some(
        ({ type, attributeName }) =>
          type === 'childList' ||
          type === 'characterData' ||
          attributeName === 'aria-busy' ||
          attributeName === 'role' ||
          attributeName === 'data-shimmer-no-children' ||
          attributeName?.startsWith('data-shimmer-ignore')
      )
    ) {
      sync();
    } else if (owned.length > 0) {
      schedule();
    }
  });
  const intercept = (event: Event) => {
    event.stopPropagation();
    if (event.type === 'click' || event.type === 'auxclick') {
      event.preventDefault();
    }
  };
  const events = [
    'pointerdown',
    'pointerup',
    'mousedown',
    'mouseup',
    'click',
    'auxclick',
    'dblclick'
  ];
  sync();
  resize.observe(overlay);
  mutations.observe(content, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true
  });
  for (const event of events) {
    host.addEventListener(event, intercept, true);
  }
  fonts?.addEventListener('loadingdone', schedule);
  fonts?.addEventListener('loadingerror', schedule);
  content.addEventListener('load', schedule, true);
  content.addEventListener('scroll', schedule, true);
  return () => {
    cancelAnimationFrame(frame);
    mutations.disconnect();
    resize.disconnect();
    for (const span of textMasks) {
      span.replaceWith(...span.childNodes);
    }
    for (const style of styles.values()) {
      style.undo();
    }
    for (const undo of restore.values()) {
      undo();
    }
    for (const event of events) {
      host.removeEventListener(event, intercept, true);
    }
    fonts?.removeEventListener('loadingdone', schedule);
    fonts?.removeEventListener('loadingerror', schedule);
    content.removeEventListener('load', schedule, true);
    content.removeEventListener('scroll', schedule, true);
    restoreProjection?.();
  };
};
