import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Card from './Card.svelte';

/** `variant` is additive: omitted, the card is exactly the flat card it was. */
describe('Card variant', () => {
  it('adds no attribute when variant is omitted', () => {
    const { container } = render(Card, {});
    expect(container.querySelector('.card')!.hasAttribute('data-variant')).toBe(false);
  });

  it('marks the root raised', () => {
    const { container } = render(Card, { variant: 'raised' });
    expect(container.querySelector('.card')!.getAttribute('data-variant')).toBe('raised');
  });

  it('ignores a variant it does not know, and an unstyled card', () => {
    const unknown = render(Card, { variant: 'flat' as unknown as 'raised' });
    expect(unknown.container.querySelector('.card')!.hasAttribute('data-variant')).toBe(false);
    const unstyled = render(Card, { variant: 'raised', unstyled: true, classes: 'mine' });
    expect(unstyled.container.querySelector('.mine')!.hasAttribute('data-variant')).toBe(false);
  });
});
