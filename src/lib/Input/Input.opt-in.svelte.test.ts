import { fireEvent, render } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Input from './Input.svelte';

/** searchable, clearable and debounceMs are additive: omitted, the field is unchanged. */
describe('Input searchable and clearable', () => {
  it('adds no wrapper, glyph or button when neither is set', () => {
    const { container } = render(Input, { value: 'abc' });
    expect(container.querySelector('.input-field-wrap')).toBeNull();
    expect(container.querySelector('.input-search-glyph')).toBeNull();
    expect(container.querySelector('.input-clear-button')).toBeNull();
  });

  it('draws a decorative search glyph when searchable', () => {
    const { container } = render(Input, { value: '', searchable: true });
    const glyph = container.querySelector('.input-search-glyph')!;
    expect(glyph.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('.input-field-wrap.has-left-icon')).not.toBeNull();
  });

  it('shows the clear button only while there is text', async () => {
    const { container, rerender } = render(Input, { clearable: true, value: '' });
    expect(container.querySelector('.input-clear-button')).toBeNull();
    await rerender({ clearable: true, value: 'abc' });
    expect(container.querySelector('.input-clear-button')).not.toBeNull();
  });

  it('hides the clear button when disabled or read-only', () => {
    const disabled = render(Input, { clearable: true, value: 'abc', disable: true });
    expect(disabled.container.querySelector('.input-clear-button')).toBeNull();
    const readonly = render(Input, { clearable: true, value: 'abc', readonly: true });
    expect(readonly.container.querySelector('.input-clear-button')).toBeNull();
  });

  it('clears, focuses the field and reports an empty value', async () => {
    const oninput = vi.fn();
    const { container, getByRole } = render(Input, { clearable: true, value: 'abc', oninput });
    await fireEvent.click(getByRole('button', { name: 'Clear' }));
    const field = container.querySelector('input')!;
    expect(field.value).toBe('');
    expect(document.activeElement).toBe(field);
    expect(oninput).toHaveBeenCalledWith('', expect.any(Event));
  });

  it('names the clear button from clearLabel', () => {
    const { getByRole } = render(Input, {
      clearable: true,
      value: 'abc',
      clearLabel: 'Reset search'
    });
    expect(getByRole('button', { name: 'Reset search' })).toBeTruthy();
  });
});

describe('Input clearable details', () => {
  it('lets a listener on the element see the clear as an input event, and calls oninput once', async () => {
    const oninput = vi.fn();
    const { container, getByRole } = render(Input, { clearable: true, value: 'abc', oninput });
    const field = container.querySelector('input')!;
    const seen = vi.fn();
    field.addEventListener('input', seen);
    await fireEvent.click(getByRole('button', { name: 'Clear' }));
    expect(seen).toHaveBeenCalledTimes(1);
    expect(oninput).toHaveBeenCalledTimes(1);
    expect(oninput).toHaveBeenCalledWith('', expect.any(Event));
  });

  it('does not take focus from the field on mousedown, so onblur never fires for a clear', async () => {
    const onblur = vi.fn();
    const { container, getByRole } = render(Input, { clearable: true, value: 'abc', onblur });
    container.querySelector('input')!.focus();
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    getByRole('button', { name: 'Clear' }).dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    expect(onblur).not.toHaveBeenCalled();
  });

  it('keeps room on the trailing edge even while the field is empty', () => {
    const { container } = render(Input, { clearable: true, value: '' });
    expect(container.querySelector('.input-field-wrap.has-right-icon')).not.toBeNull();
  });
});

describe('Input debounceMs', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const type = async (field: HTMLInputElement, text: string) => {
    field.value = text;
    await fireEvent.input(field);
  };

  it('calls oninput on every keystroke when debounceMs is omitted', async () => {
    const oninput = vi.fn();
    const { container } = render(Input, { value: '', oninput });
    const field = container.querySelector('input')!;
    await type(field, 'a');
    await type(field, 'ab');
    expect(oninput).toHaveBeenCalledTimes(2);
  });

  it('calls oninput once, with the last value, after the pause', async () => {
    const oninput = vi.fn();
    const { container } = render(Input, { value: '', oninput, debounceMs: 200 });
    const field = container.querySelector('input')!;
    await type(field, 'a');
    await type(field, 'ab');
    await type(field, 'abc');
    expect(oninput).not.toHaveBeenCalled();
    vi.advanceTimersByTime(199);
    expect(oninput).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(oninput).toHaveBeenCalledTimes(1);
    expect(oninput.mock.calls[0][0]).toBe('abc');
  });

  it('drops a queued call when the value is reset by other means', async () => {
    const oninput = vi.fn();
    const { container, rerender } = render(Input, { oninput, debounceMs: 300, value: '' });
    await type(container.querySelector('input')!, 'abc');
    await rerender({ oninput, debounceMs: 300, value: '' });
    vi.advanceTimersByTime(1000);
    expect(oninput).not.toHaveBeenCalled();
  });

  it('drops a queued call when debounceMs changes', async () => {
    const oninput = vi.fn();
    const { container, rerender } = render(Input, { oninput, debounceMs: 300, value: '' });
    await type(container.querySelector('input')!, 'abc');
    await rerender({ oninput, debounceMs: 0, value: 'abc' });
    vi.advanceTimersByTime(1000);
    expect(oninput).not.toHaveBeenCalled();
  });

  it.each([0, -5, 1.5, Number.NaN])('ignores debounceMs = %s', async (debounceMs) => {
    const oninput = vi.fn();
    const { container } = render(Input, { value: '', oninput, debounceMs });
    await type(container.querySelector('input')!, 'a');
    expect(oninput).toHaveBeenCalledTimes(1);
  });
});
