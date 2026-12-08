import { render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import Host from '../../../tests/fixtures/modal-defaults/Host.svelte';

/** setModalDefaults is read through a real Modal, not only through its pure resolver. */
describe('Modal inherits setModalDefaults', () => {
  beforeAll(() => {
    Element.prototype.animate ??= function animate() {
      return { finished: Promise.resolve(), cancel() {}, onfinish: null } as unknown as Animation;
    };
  });
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('locks the default scroll container, not the body', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    render(Host, { root });
    await tick();
    expect(root.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).not.toBe('hidden');
    root.remove();
  });

  it('lets an explicit null mean no lock at all', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    render(Host, { root, own: { scrollContainer: null } });
    await tick();
    expect(root.style.overflow).not.toBe('hidden');
    expect(document.body.style.overflow).not.toBe('hidden');
    root.remove();
  });

  it('lets the modal own container win over the default', async () => {
    const root = document.createElement('div');
    const own = document.createElement('div');
    document.body.append(root, own);
    render(Host, { root, own: { scrollContainer: own } });
    await tick();
    expect(own.style.overflow).toBe('hidden');
    expect(root.style.overflow).not.toBe('hidden');
    root.remove();
    own.remove();
  });
});
