import { describe, expect, it } from 'vitest';
import { paintWithCurrentColor } from './currentColor';

const parse = (markup: string): Element =>
  new DOMParser().parseFromString(markup, 'image/svg+xml').documentElement;
const NS = 'xmlns="http://www.w3.org/2000/svg"';

describe('paintWithCurrentColor', () => {
  it('recolours fill and stroke attributes', () => {
    const svg = parse(`<svg ${NS}><path fill="#123456" stroke="red"/></svg>`);
    paintWithCurrentColor(svg);
    const path = svg.querySelector('path')!;
    expect(path.getAttribute('fill')).toBe('currentColor');
    expect(path.getAttribute('stroke')).toBe('currentColor');
  });

  it('keeps none, currentColor, transparent, inherit and url paints', () => {
    const svg = parse(
      `<svg ${NS} fill="none"><g stroke="currentColor"><rect fill="url(#g)"/><i fill="transparent"/><b fill="inherit"/></g></svg>`
    );
    const before = new XMLSerializer().serializeToString(svg);
    paintWithCurrentColor(svg);
    expect(new XMLSerializer().serializeToString(svg)).toBe(before);
  });

  it('recolours inline style paints and leaves other declarations alone', () => {
    const svg = parse(`<svg ${NS}><path style="fill:#abc;opacity:.5;stroke: blue"/></svg>`);
    paintWithCurrentColor(svg);
    expect(svg.querySelector('path')!.getAttribute('style')).toBe(
      'fill:currentColor;opacity:.5;stroke:currentColor'
    );
  });

  it('leaves text that merely contains "fill:" alone', () => {
    const svg = parse(
      `<svg ${NS}><title>Pen: fill: solid</title><!-- fill:x --><path fill="#000"/></svg>`
    );
    paintWithCurrentColor(svg);
    expect(svg.querySelector('title')!.textContent).toBe('Pen: fill: solid');
    expect(svg.querySelector('path')!.getAttribute('fill')).toBe('currentColor');
  });

  it('leaves a mask and a clipPath with their own colours', () => {
    const svg = parse(
      `<svg ${NS}><mask id="m" fill="white"><rect fill="#fff"/><path fill="black"/></mask><clipPath id="c"><rect fill="#000"/></clipPath><rect mask="url(#m)" fill="#111"/></svg>`
    );
    paintWithCurrentColor(svg);
    expect(svg.querySelector('mask')!.getAttribute('fill')).toBe('white');
    expect(svg.querySelector('mask path')!.getAttribute('fill')).toBe('black');
    expect(svg.querySelector('clipPath rect')!.getAttribute('fill')).toBe('#000');
    expect(svg.querySelector('svg > rect')!.getAttribute('fill')).toBe('currentColor');
  });
});
