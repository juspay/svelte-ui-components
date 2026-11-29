import { fireEvent, render, waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import Button from './Button.svelte';

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

describe('Button async onclick', () => {
  it('shows the busy state until the handler settles and ignores clicks meanwhile', async () => {
    const pending = deferred<void>();
    const onclick = vi.fn(() => pending.promise);
    const { getByRole } = render(Button, { text: 'Reload', onclick, trackPending: true });
    const button = getByRole('button');

    await fireEvent.click(button);
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBe('true'));
    expect((button as HTMLButtonElement).disabled).toBe(true);
    await fireEvent.click(button);
    expect(onclick).toHaveBeenCalledTimes(1);

    pending.resolve();
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBeNull());
    expect((button as HTMLButtonElement).disabled).toBe(false);
    await fireEvent.click(button);
    expect(onclick).toHaveBeenCalledTimes(2);
  });

  it('shows the error toast when the handler resolves false', async () => {
    const onclick = vi.fn(async () => false);
    const { getByRole, findByText } = render(Button, {
      text: 'Reload',
      onclick,
      trackPending: true,
      errorMessage: "Couldn't refresh."
    });
    await fireEvent.click(getByRole('button'));
    expect(await findByText("Couldn't refresh.")).toBeTruthy();
  });

  it('shows the error toast when the handler rejects', async () => {
    const onclick = vi.fn(async () => {
      throw new Error('network');
    });
    const { getByRole, findByText } = render(Button, {
      text: 'Reload',
      onclick,
      trackPending: true,
      errorMessage: "Couldn't refresh."
    });
    await fireEvent.click(getByRole('button'));
    expect(await findByText("Couldn't refresh.")).toBeTruthy();
  });

  it('control: no toast when the handler resolves true or nothing', async () => {
    const { getByRole, queryByText } = render(Button, {
      text: 'Reload',
      trackPending: true,
      onclick: async () => true,
      errorMessage: "Couldn't refresh."
    });
    const button = getByRole('button');
    await fireEvent.click(button);
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBeNull());
    expect(queryByText("Couldn't refresh.")).toBeNull();
  });

  it('control: a handler that returns nothing never shows the busy state', async () => {
    const { getByRole } = render(Button, { text: 'Go', onclick: () => {} });
    const button = getByRole('button');
    await fireEvent.click(button);
    expect(button.getAttribute('aria-busy')).toBeNull();
  });

  it('control: without errorMessage a false result shows no toast', async () => {
    const { getByRole, container } = render(Button, {
      text: 'Reload',
      trackPending: true,
      onclick: async () => false
    });
    const button = getByRole('button');
    await fireEvent.click(button);
    await waitFor(() => expect(button.getAttribute('aria-busy')).toBeNull());
    expect(container.querySelector('[role="alert"], [role="status"]')).toBeNull();
  });

  it('control: without trackPending an async handler leaves the button enabled and unbusy', async () => {
    const pending = deferred<void>();
    const onclick = vi.fn(() => pending.promise);
    const { getByRole, queryByText } = render(Button, {
      text: 'Open',
      onclick,
      errorMessage: "Couldn't refresh."
    });
    const button = getByRole('button');
    await fireEvent.click(button);
    expect(button.getAttribute('aria-busy')).toBeNull();
    expect((button as HTMLButtonElement).disabled).toBe(false);
    await fireEvent.click(button);
    expect(onclick).toHaveBeenCalledTimes(2);
    pending.reject(new Error('ignored'));
    pending.promise.catch(() => {});
    expect(queryByText("Couldn't refresh.")).toBeNull();
  });
});
