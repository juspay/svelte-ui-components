import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DateRangePicker from './DateRangePicker.svelte';

const iconHtml = (container: HTMLElement): string =>
  container.querySelector('.drp-trigger-icon')!.innerHTML;

/** `triggerGlyph` is additive: omitted, the trigger draws the chevron it always did. */
describe('DateRangePicker triggerGlyph', () => {
  it('keeps the chevron when triggerGlyph is omitted', () => {
    const { container } = render(DateRangePicker, {});
    expect(iconHtml(container)).toContain('points="6 9 12 15 18 9"');
  });

  it('draws a calendar glyph when asked', () => {
    const { container } = render(DateRangePicker, { triggerGlyph: 'calendar' });
    expect(iconHtml(container)).toContain('<rect');
    expect(iconHtml(container)).not.toContain('points="6 9 12 15 18 9"');
  });

  it('ignores a glyph it does not know', () => {
    const { container } = render(DateRangePicker, {
      triggerGlyph: 'clock' as unknown as 'calendar'
    });
    expect(iconHtml(container)).toContain('points="6 9 12 15 18 9"');
  });
});
