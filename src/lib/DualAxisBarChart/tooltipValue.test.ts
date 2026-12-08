import { describe, expect, it } from 'vitest';
import { formatTooltipValue } from './tooltipValue';

const axis = (value: number): string => `axis:${value}`;

describe('formatTooltipValue', () => {
  it('uses the axis formatter when no override is given', () => {
    expect(formatTooltipValue('Sales', 5, axis)).toBe('axis:5');
  });

  it('asks the override first, per series', () => {
    const override = (name: string, value: number): string =>
      name === 'Sales' ? `₹${value}` : `${value}%`;
    expect(formatTooltipValue('Sales', 5, axis, override)).toBe('₹5');
    expect(formatTooltipValue('Rate', 5, axis, override)).toBe('5%');
  });

  it('passes the series index so two series with one name can be told apart', () => {
    const override = (_name: string, value: number, index: number): string => `${index}:${value}`;
    expect(formatTooltipValue('Sales', 5, axis, override, 0)).toBe('0:5');
    expect(formatTooltipValue('Sales', 5, axis, override, 1)).toBe('1:5');
  });

  it('falls back to the axis formatter when the override returns a non-string', () => {
    const bad = (() => 5) as unknown as (name: string, value: number) => string;
    expect(formatTooltipValue('Sales', 5, axis, bad)).toBe('axis:5');
  });
});
