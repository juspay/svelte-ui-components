import { fireEvent, render } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Input from './lib/Input/Input.svelte';
import InputButton from './lib/InputButton/InputButton.svelte';
import Modal from './lib/Modal/Modal.svelte';
import Pagination from './lib/Pagination/Pagination.svelte';
import Toolbar from './lib/Toolbar/Toolbar.svelte';
import { resetDeprecationWarnings } from './lib/deprecation';

/**
 * The alias matrix proves each deprecated spelling is wired to a resolver. This file
 * proves the half a consumer actually depends on: a handler passed under the old
 * spelling runs when the user does the thing, and the lowercase spelling wins when
 * both are passed. It drives the components whose handlers broke card payment, OTP
 * login and sheet close for consumers upgrading from 2.x, through real DOM events.
 *
 * Like the matrix it lives in `src/` rather than `src/lib/`, so it is not published.
 */

const glyph = createRawSnippet(() => ({ render: () => '<i></i>' }));

const inputOf = (container: HTMLElement): HTMLInputElement => {
  const node = container.querySelector('input');
  if (node === null) {
    throw new Error('the input did not render');
  }
  return node;
};

describe('deprecated aliases fire their handler', () => {
  beforeEach(() => {
    // jsdom has no Web Animations API; Modal's transitions call animate().
    if (typeof Element.prototype.animate !== 'function') {
      const stub = { onfinish: null, cancel: () => {}, finish: () => {}, currentTime: 0 };
      Element.prototype.animate = () => stub as unknown as Animation;
    }
    resetDeprecationWarnings();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Input: onInput, onFocus, onBlur, onFocusout, onKeyDown, onPaste and onClick', async () => {
    const handlers = {
      onInput: vi.fn(),
      onFocus: vi.fn(),
      onBlur: vi.fn(),
      onFocusout: vi.fn(),
      onKeyDown: vi.fn(),
      onPaste: vi.fn(),
      onClick: vi.fn()
    };
    const { container } = render(Input, { value: '', ...handlers });
    const input = inputOf(container);

    await fireEvent.focus(input);
    await fireEvent.input(input, { target: { value: 'a' } });
    await fireEvent.keyDown(input, { key: 'a' });
    await fireEvent.paste(input);
    await fireEvent.click(input);
    await fireEvent.blur(input);
    await fireEvent.focusOut(input);

    for (const [name, handler] of Object.entries(handlers)) {
      expect(handler, `${name} never fired`).toHaveBeenCalled();
    }
  });

  it('Input: onStateChange reports validation, and onLeftIconClick / onRightIconClick click', async () => {
    const onStateChange = vi.fn();
    const onLeftIconClick = vi.fn();
    const onRightIconClick = vi.fn();
    const { container } = render(Input, {
      value: '',
      onStateChange,
      onLeftIconClick,
      onRightIconClick,
      leftIcon: glyph,
      rightIcon: glyph,
      validationPattern: /^[0-9]+$/
    });
    await fireEvent.input(inputOf(container), { target: { value: '12' } });
    for (const button of container.querySelectorAll<HTMLElement>('.input-icon-button')) {
      await fireEvent.click(button);
    }

    expect(onStateChange).toHaveBeenCalled();
    expect(onLeftIconClick).toHaveBeenCalledTimes(1);
    expect(onRightIconClick).toHaveBeenCalledTimes(1);
  });

  it('Input: the lowercase handler wins and the deprecated one stays silent', async () => {
    const oninput = vi.fn();
    const onInput = vi.fn();
    const { container } = render(Input, { value: '', oninput, onInput });
    await fireEvent.input(inputOf(container), { target: { value: 'a' } });

    expect(oninput).toHaveBeenCalledTimes(1);
    expect(onInput).not.toHaveBeenCalled();
  });

  it('InputButton: inputEventProperties accepts the camelCase keys', async () => {
    const onInput = vi.fn();
    const onStateChange = vi.fn();
    const { container } = render(InputButton, {
      value: '',
      inputProperties: { validationPattern: /^[0-9]+$/ },
      inputEventProperties: { onInput, onStateChange }
    });
    await fireEvent.input(inputOf(container), { target: { value: '12' } });

    expect(onInput).toHaveBeenCalled();
    expect(onStateChange).toHaveBeenCalled();
  });

  it('InputButton: the lowercase key wins over the camelCase one', async () => {
    const onstatechange = vi.fn();
    const onStateChange = vi.fn();
    const { container } = render(InputButton, {
      value: '',
      inputProperties: { validationPattern: /^[0-9]+$/ },
      inputEventProperties: { onstatechange, onStateChange }
    });
    await fireEvent.input(inputOf(container), { target: { value: '12' } });

    expect(onstatechange).toHaveBeenCalled();
    expect(onStateChange).not.toHaveBeenCalled();
  });

  it('Modal: onoverlayClick and onOverlayClick fire on an overlay click', async () => {
    for (const legacy of ['onoverlayClick', 'onOverlayClick']) {
      const handler = vi.fn();
      const view = render(Modal, {
        content: createRawSnippet(() => ({ render: () => '<p>Body</p>' })),
        [legacy]: handler
      });
      await tick();
      const overlay = view.container.querySelector<HTMLElement>('.modal');
      if (overlay === null) {
        throw new Error('the overlay did not render');
      }
      await fireEvent.click(overlay);
      expect(handler, `${legacy} never fired`).toHaveBeenCalledTimes(1);
      view.unmount();
    }
  });

  it('Modal: onheaderRightImageClick and onHeaderRightImageClick fire on the header image', async () => {
    for (const legacy of ['onheaderRightImageClick', 'onHeaderRightImageClick']) {
      const handler = vi.fn();
      const view = render(Modal, {
        content: createRawSnippet(() => ({ render: () => '<p>Body</p>' })),
        header: { rightImage: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', buttonTestId: 'x' },
        [legacy]: handler
      });
      await tick();
      const target = view.container.querySelector<HTMLElement>('[role="button"][data-pw="x"]');
      if (target === null) {
        throw new Error('the header image did not render');
      }
      await fireEvent.click(target);
      expect(handler, `${legacy} never fired`).toHaveBeenCalledTimes(1);
      view.unmount();
    }
  });

  it('Toolbar: onbackClick and onBackClick fire on the back control', async () => {
    for (const legacy of ['onbackClick', 'onBackClick']) {
      const handler = vi.fn();
      const view = render(Toolbar, { text: 'Settings', [legacy]: handler });
      const back = view.container.querySelector<HTMLElement>('.back');
      if (back === null) {
        throw new Error('the back control did not render');
      }
      await fireEvent.click(back);
      expect(handler, `${legacy} never fired`).toHaveBeenCalledTimes(1);
      view.unmount();
    }
  });

  it('Pagination: onChange fires with the new page', async () => {
    const onChange = vi.fn();
    const { getByLabelText } = render(Pagination, { totalPages: 5, currentPage: 1, onChange });
    await fireEvent.click(getByLabelText('Next page'));

    expect(onChange).toHaveBeenCalledWith(2);
  });
});
