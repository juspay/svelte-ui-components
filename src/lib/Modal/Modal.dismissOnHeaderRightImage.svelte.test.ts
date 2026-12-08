import { fireEvent, render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import Modal from './Modal.svelte';

const closeImage = (): HTMLElement => document.querySelector('[data-pw="close-image"]')!;
const content = createRawSnippet(() => ({ render: () => '<p>Body</p>' }));
const header = { rightImage: '/close.png', buttonAriaLabel: 'Close', buttonTestId: 'close-image' };

/** `dismissOnHeaderRightImage` is additive: omitted, the image calls only its own handler. */
describe('Modal dismissOnHeaderRightImage', () => {
  // jsdom has no Web Animations; the overlay's entrance only needs something to call.
  beforeAll(() => {
    Element.prototype.animate ??= function animate() {
      return { finished: Promise.resolve(), cancel() {}, onfinish: null } as unknown as Animation;
    };
  });

  it('calls only onheaderrightimageclick by default', async () => {
    const onheaderrightimageclick = vi.fn();
    const ondismiss = vi.fn();
    render(Modal, { content, header, onheaderrightimageclick, ondismiss });
    await fireEvent.click(closeImage());
    expect(onheaderrightimageclick).toHaveBeenCalledTimes(1);
    expect(ondismiss).not.toHaveBeenCalled();
  });

  it('also calls ondismiss, after the image handler, when opted in', async () => {
    const order: string[] = [];
    render(Modal, {
      content,
      header,
      dismissOnHeaderRightImage: true,
      onheaderrightimageclick: () => order.push('image'),
      ondismiss: () => order.push('dismiss')
    });
    await fireEvent.click(closeImage());
    expect(order).toEqual(['image', 'dismiss']);
  });

  it('does the same from the keyboard', async () => {
    const ondismiss = vi.fn();
    render(Modal, { content, header, dismissOnHeaderRightImage: true, ondismiss });
    await fireEvent.keyDown(closeImage(), { key: 'Enter' });
    expect(ondismiss).toHaveBeenCalledTimes(1);
  });
});
