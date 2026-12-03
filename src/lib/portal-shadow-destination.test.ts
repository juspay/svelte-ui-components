import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ChartTooltip from './_chart/ChartTooltip.svelte';
import Menu from './Menu/Menu.svelte';
import ToolCallLog from './ToolCallLog/ToolCallLog.svelte';
import Tooltip from './Tooltip/Tooltip.svelte';
import { tooltip } from './Tooltip/tooltip-action';

/**
 * SD-2: a portalled node must land in the shadow root that owns its trigger, not in
 * `document.body`, or the scoped stylesheet the component shipped is left behind and
 * the node renders unstyled.
 *
 * Each of the five sites is mounted twice from the same helper: inside a shadow root
 * (the claim) and in the light DOM (the control). The control proves the lookup can
 * tell the two destinations apart -- a node that always went to `document.body`
 * would pass the light-DOM case and fail the shadow one.
 */
type Surface = { root: Document | ShadowRoot; container: HTMLElement; light: boolean };

const cleanups: Array<() => void> = [];

function surface(light: boolean): Surface {
  const host = document.createElement('div');
  document.body.append(host);
  const container = document.createElement('div');
  let root: Document | ShadowRoot = document;
  if (light) {
    host.append(container);
  } else {
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.append(container);
    root = shadow;
  }
  cleanups.push(() => host.remove());
  return { root, container, light };
}

/** Where the portalled node lives: its own root, plus whether it sits in the light DOM. */
function locate(node: Element | null, s: Surface) {
  expect(node, 'the portalled node was never rendered').not.toBeNull();
  const owner = (node as Element).getRootNode();
  return {
    inSurfaceRoot: owner === s.root,
    inLightDom: !(owner instanceof ShadowRoot),
    isBodyChild: (node as Element).parentNode === document.body
  };
}

const text = (html: string) => createRawSnippet(() => ({ render: () => html }));

class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  while (cleanups.length > 0) {
    cleanups.pop()?.();
  }
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

const SURFACES = [
  ['inside a shadow root', false],
  ['in the light DOM (control)', true]
] as const;

describe.each(SURFACES)('portal destination %s', (_label, light) => {
  const expectDestination = (node: Element | null, s: Surface) => {
    const where = locate(node, s);
    if (light) {
      // Control: with no shadow root the nearest "own root" is the document itself.
      expect(where.inLightDom).toBe(true);
      expect(where.isBodyChild).toBe(true);
    } else {
      expect(where.inSurfaceRoot).toBe(true);
      expect(where.inLightDom).toBe(false);
      expect(document.body.querySelector('[data-portal-probe]')).toBeNull();
    }
  };

  it('Menu (usePortal)', async () => {
    const s = surface(light);
    const app = mount(Menu, {
      target: s.container,
      props: {
        items: [{ label: 'One', value: 'one' }],
        open: true,
        usePortal: true,
        trigger: text('<button type="button">menu</button>')
      }
    });
    await tick();
    flushSync();
    const panel = (s.root as ParentNode).querySelector('[role="menu"]');
    const found = light ? document.body.querySelector('[role="menu"]') : panel;
    expectDestination(found, s);
    unmount(app);
  });

  it('ToolCallLog (usePortal)', async () => {
    const s = surface(light);
    const app = mount(ToolCallLog, {
      target: s.container,
      props: { chips: [{ label: 'Read', meta: 'a.ts', detail: 'detail text' }], usePortal: true }
    });
    await tick();
    (s.container.querySelector('button') as HTMLButtonElement).click();
    await tick();
    flushSync();
    const popover = (light ? document.body : (s.root as ShadowRoot)).querySelector(
      '[role="dialog"]'
    );
    expectDestination(popover, s);
    unmount(app);
  });

  it('ChartTooltip (portal)', async () => {
    const s = surface(light);
    const origin = document.createElement('div');
    s.container.append(origin);
    const app = mount(ChartTooltip, {
      target: s.container,
      props: {
        data: { title: 'T', items: [{ label: 'Series', value: '12' }] },
        mouseX: 10,
        mouseY: 10,
        portal: true,
        originEl: origin
      }
    });
    await tick();
    flushSync();
    const node = Array.from(
      (light ? document.body : (s.root as ShadowRoot)).querySelectorAll('div')
    ).find((el) => el.textContent?.includes('Series') === true && el.children.length > 0);
    expectDestination(node ?? null, s);
    unmount(app);
  });

  it('Tooltip component (usePortal)', async () => {
    const s = surface(light);
    const app = mount(Tooltip, {
      target: s.container,
      props: {
        text: 'portal bubble',
        usePortal: true,
        children: text('<button type="button">anchor</button>')
      }
    });
    await tick();
    const wrapper = s.container.querySelector('button')?.parentElement as HTMLElement;
    wrapper.dispatchEvent(new MouseEvent('mouseenter', { bubbles: false }));
    await tick();
    flushSync();
    const bubble = Array.from(
      (light ? document.body : (s.root as ShadowRoot)).querySelectorAll('div')
    ).find((el) => el.textContent === 'portal bubble');
    expectDestination(bubble ?? null, s);
    unmount(app);
  });

  it('tooltip action', async () => {
    const s = surface(light);
    const anchor = document.createElement('button');
    anchor.textContent = 'anchor';
    s.container.append(anchor);
    const action = tooltip(anchor, { text: 'action bubble' });
    anchor.dispatchEvent(new MouseEvent('mouseenter'));
    await tick();
    const bubble = Array.from(
      (light ? document.body : (s.root as ShadowRoot)).querySelectorAll('div')
    ).find((el) => el.textContent?.includes('action bubble') === true);
    expectDestination(bubble ?? null, s);
    action.destroy();
  });
});
