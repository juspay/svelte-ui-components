import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  appendBlock,
  intersect,
  isTextLeaf,
  limit,
  localBox,
  observeSkeleton,
  visible
} from './measurement';
import type { SkeletonBlock } from './properties';

describe('Skeleton measurement', () => {
  const host = { left: 20, top: 10, right: 100, bottom: 90 };

  it('measures text leaves and line breaks without absorbing layout wrappers', () => {
    expect(isTextLeaf('inline', [])).toBe(true);
    expect(isTextLeaf('block', ['br', 'wbr'])).toBe(true);
    expect(isTextLeaf('block', ['span', 'br'])).toBe(false);
    expect(isTextLeaf('contents', [])).toBe(false);
  });

  it('clips all edges and discards disjoint or just touching boxes', () => {
    expect(intersect(host, { left: 4, top: 14, right: 60, bottom: 105 })).toEqual({
      left: 20,
      top: 14,
      right: 60,
      bottom: 90
    });
    expect(visible(intersect(host, { ...host, left: 100, right: 110 }))).toBe(false);
    expect(visible(intersect(host, { ...host, top: 95, bottom: 110 }))).toBe(false);
  });

  it('converts viewport offsets and sizes independently on each axis', () => {
    expect(localBox({ left: 28, top: 14, right: 60, bottom: 22 }, host, 0.8, 0.5)).toEqual({
      left: 10,
      top: 8,
      width: 40,
      height: 16
    });
  });

  it('spends no budget on empty blocks and merges only the excess into the last slot', () => {
    const blocks: SkeletonBlock[] = [];
    appendBlock(blocks, { ...host, bottom: 10 });
    expect(blocks).toHaveLength(0);
    for (let i = 0; i < limit; i++) {
      appendBlock(blocks, host, '50%');
    }
    expect(blocks.at(-1)?.radius).toBe('50%');
    appendBlock(blocks, { ...host, left: 0 });
    appendBlock(blocks, { ...host, bottom: 180 });
    expect(blocks).toHaveLength(600);
    expect(blocks.at(-2)).toEqual({ box: host, radius: '50%' });
    expect(blocks.at(-1)).toEqual({ box: { ...host, left: 0, bottom: 180 }, radius: '' });
  });
});

describe('Skeleton loading masks', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    // Exercise DOM reconciliation without requesting layout from jsdom.
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  function fixture(projected = true) {
    const element = document.createElement('sui-skeleton');
    const host = document.createElement('div');
    host.setAttribute('data-skeleton', '');
    host.setAttribute('aria-busy', 'true');
    const fieldset = document.createElement('fieldset');
    const overlay = document.createElement('div');
    host.append(fieldset, overlay);
    if (projected) {
      element.attachShadow({ mode: 'open' }).append(host);
      fieldset.append(document.createElement('slot'));
    }
    return {
      content: projected ? element : fieldset,
      overlay,
      start: () => observeSkeleton(fieldset, overlay, 'test')
    };
  }

  it.each([
    { marked: 'cell', heights: ['12px', '10px'] },
    { marked: 'wrapper', heights: ['12px', '10px'] },
    { marked: 'neither', heights: ['26px'] }
  ])('measures stacked cell text with data-shimmer-lines on $marked', ({ marked, heights }) => {
    const { content, overlay, start } = fixture(false);
    const cell = document.createElement('td');
    const wrapper = document.createElement('div');
    wrapper.style.display = 'contents';
    const date = document.createElement('span');
    date.style.display = 'inline';
    date.textContent = '15 Dec';
    const lines = marked === 'wrapper' ? wrapper : cell;
    lines.append('Campaign', date);
    if (lines === wrapper) {
      cell.append(wrapper);
    }
    content.append(cell);
    cell.toggleAttribute('data-shimmer-lines', marked === 'cell');
    wrapper.toggleAttribute('data-shimmer-lines', marked === 'wrapper');

    // jsdom has no layout. Supply the cell bounds and two stacked text ranges.
    overlay.style.width = '100px';
    overlay.style.height = '40px';
    cell.getBoundingClientRect = () => new DOMRect(0, 0, 100, 40);
    overlay.getBoundingClientRect = cell.getBoundingClientRect;
    const range = document.createRange();
    range.getBoundingClientRect = () =>
      range.startContainer === date.firstChild
        ? new DOMRect(0, 16, 40, 10)
        : new DOMRect(0, 0, 80, 12);
    const createRange = vi.spyOn(document, 'createRange').mockReturnValue(range);
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => {
      draw(0);
      return 1;
    });
    try {
      const stop = start();
      stop?.();
      const blocks = overlay.querySelectorAll('div');
      expect(Array.from(blocks, (block) => block.style.height)).toEqual(heights);
    } finally {
      createRange.mockRestore();
    }
  });

  it('reconciles projected atomic styles on both opt-out transitions', async () => {
    const { content, start } = fixture();
    const image = document.createElement('img');
    image.style.setProperty('visibility', 'visible', 'important');
    content.append(image);
    const stop = start();
    expect(image.style.visibility).toBe('hidden');
    image.setAttribute('data-shimmer-ignore', '');
    await Promise.resolve();
    expect(image.style.visibility).toBe('visible');
    expect(image.hasAttribute('inert')).toBe(false);
    image.removeAttribute('data-shimmer-ignore');
    await Promise.resolve();
    expect(image.style.visibility).toBe('hidden');
    stop?.();
    expect(image.style.visibility).toBe('visible');
    expect(image.style.getPropertyPriority('visibility')).toBe('important');
  });

  function projectedForm() {
    const { content, start } = fixture();
    const form = document.createElement('form');
    const sibling = document.createElement('span');
    form.append(content, sibling);
    return { form, content, sibling, start };
  }

  it('keeps controls masked and restores the latest requested disabled state', async () => {
    const { form, content, sibling, start } = projectedForm();
    const input = document.createElement('input');
    const select = document.createElement('select');
    const textarea = document.createElement('textarea');
    const button = document.createElement('button');
    select.append(new Option('Pune', 'Pune'));
    const controls = [input, select, textarea, button];
    for (const control of controls) {
      control.name = control.localName;
      control.setCustomValidity('Invalid placeholder');
    }
    input.disabled = true;
    content.append(...controls);

    function expectMasked(authored: boolean[]) {
      expect(controls.map((control) => control.hasAttribute('disabled'))).toEqual(authored);
      for (const control of controls) {
        expect(control.matches(':disabled')).toBe(true);
        expect(control.willValidate).toBe(false);
      }
      expect(Array.from(new FormData(form).keys())).toEqual([]);
      expect(form.checkValidity()).toBe(true);
    }

    const stop = start();
    expectMasked([true, false, false, false]);
    for (const control of controls) {
      control.disabled = false;
    }
    expectMasked([false, false, false, false]);
    textarea.disabled = true;
    await Promise.resolve();
    expectMasked([false, false, true, false]);
    button.disabled = true; // Cleanup before observer delivery.
    stop?.();
    expect(content.parentNode).toBe(form);
    expect(content.nextSibling).toBe(sibling);
    expect(controls.map((control) => control.disabled)).toEqual([false, false, true, true]);
    expect(controls.map((control) => control.matches(':disabled'))).toEqual([
      false,
      false,
      true,
      true
    ]);
    expect(Array.from(new FormData(form).keys())).toEqual(['input', 'select']);
    expect(form.checkValidity()).toBe(false);
  });

  it('disables only form-associated custom hosts and preserves authored disabled', async () => {
    class Field extends HTMLElement {
      static formAssociated = true;

      set disabled(value: boolean) {
        this.toggleAttribute('disabled', value);
      }
    }
    customElements.define('test-skeleton-field', Field);
    const { form, content, sibling, start } = projectedForm();
    const field = new Field();
    const locked = new Field();
    locked.setAttribute('disabled', '');
    // jsdom supports :disabled but lacks ElementInternals form APIs, so use a native input.
    const input = document.createElement('input');
    input.name = 'region';
    input.value = 'West';
    input.setCustomValidity('Invalid placeholder');
    field.append(input);
    const other = document.createElement('test-skeleton-label');
    content.append(field, locked, other);

    function expectMasked() {
      expect(field.matches(':disabled')).toBe(true);
      expect(locked.matches(':disabled')).toBe(true);
      expect(other.matches(':disabled')).toBe(false);
      expect(field.hasAttribute('disabled')).toBe(false);
      expect(locked.hasAttribute('disabled')).toBe(true);
      expect(other.hasAttribute('disabled')).toBe(false);
      expect(new FormData(form).has(input.name)).toBe(false);
      expect(form.checkValidity()).toBe(true);
    }

    const stop = start();
    expectMasked();
    field.disabled = true;
    expect(field.hasAttribute('disabled')).toBe(true);
    field.disabled = false;
    expectMasked();
    await Promise.resolve();
    expectMasked();
    stop?.();
    expect(content.parentNode).toBe(form);
    expect(content.nextSibling).toBe(sibling);
    expect(field.matches(':disabled')).toBe(false);
    expect(locked.matches(':disabled')).toBe(true);
    expect(field.hasAttribute('disabled')).toBe(false);
    expect(locked.hasAttribute('disabled')).toBe(true);
    expect(other.hasAttribute('disabled')).toBe(false);
    expect(new FormData(form).get(input.name)).toBe('West');
    expect(form.checkValidity()).toBe(false);
  });

  it.each([false, true])('isolates mixed bare text (projected=%s)', (projected) => {
    const { content, start } = fixture(projected);
    const heading = document.createElement('h2');
    heading.setAttribute('data-shimmer-ignore', '');
    heading.textContent = 'Title';
    const text = document.createTextNode('Placeholder');
    content.append(heading, text);
    const stop = start();
    expect(heading.closest('[aria-hidden], [inert]')).toBeNull();
    expect(text.parentElement?.matches('[aria-hidden="true"][inert]')).toBe(true);
    text.data = 'Updated';
    stop?.();
    expect(heading.nextSibling).toBe(text);
    expect(content.textContent).toBe('TitleUpdated');
  });
});
