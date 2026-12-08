import { describe, expect, it } from 'vitest';
import './wc/components/DateRangePicker.wc.svelte';
import './wc/components/Button.wc.svelte';
import './wc/components/Shimmer.wc.svelte';

/**
 * The wrappers declare the new properties as attributes; this runs the real compiled custom
 * elements in jsdom and checks the attribute reaches the component, because a wrapper that
 * lists a prop but forwards nothing looks identical to a working one in the source.
 */
const flushConnectedCallback = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const mount = async (tag: string, attributes: Record<string, string>): Promise<Element> => {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  document.body.appendChild(element);
  await flushConnectedCallback();
  return element;
};

describe('opt-in attributes reach the component through the custom element', () => {
  it('<sui-date-range-picker trigger-glyph="calendar"> draws the calendar glyph', async () => {
    const calendar = await mount('sui-date-range-picker', { 'trigger-glyph': 'calendar' });
    const plain = await mount('sui-date-range-picker', {});
    const calendarIcon = calendar.shadowRoot!.querySelector('.drp-trigger-icon')!.innerHTML;
    const plainIcon = plain.shadowRoot!.querySelector('.drp-trigger-icon')!.innerHTML;
    expect(calendarIcon).toContain('<rect');
    expect(plainIcon).not.toContain('<rect');
    expect(plainIcon).toContain('points="6 9 12 15 18 9"');
    calendar.remove();
    plain.remove();
  });

  it('<sui-button icon-src> draws the icon before the label', async () => {
    const withIcon = await mount('sui-button', { text: 'Add', 'icon-src': '/plus.png' });
    const without = await mount('sui-button', { text: 'Add' });
    expect(withIcon.shadowRoot!.querySelector('.button-icon-src img')).not.toBeNull();
    expect(without.shadowRoot!.querySelector('.button-icon-src')).toBeNull();
    withIcon.remove();
    without.remove();
  });

  it('<sui-shimmer rows="3"> draws a three-row stack; without rows it is one block', async () => {
    const stack = await mount('sui-shimmer', { rows: '3', label: 'Loading' });
    const single = await mount('sui-shimmer', {});
    expect(stack.shadowRoot!.querySelectorAll('.shimmer-rows > .shimmer')).toHaveLength(3);
    expect(single.shadowRoot!.querySelector('.shimmer-rows')).toBeNull();
    stack.remove();
    single.remove();
  });
});
