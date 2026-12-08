import { describe, expect, it } from 'vitest';
import { resolveModalScrollContainer } from './modalDefaults';

describe('resolveModalScrollContainer', () => {
  const root = document.createElement('div');
  const getRoot = () => root;

  it("uses the modal's own container when it has one", () => {
    expect(resolveModalScrollContainer({ scrollContainer: document.body }, getRoot)).toBe(getRoot);
  });

  it('falls back to the default only when the modal passes none', () => {
    expect(resolveModalScrollContainer({ scrollContainer: getRoot })).toBe(getRoot);
  });

  it('keeps an explicit null as "no lock", never the default', () => {
    expect(resolveModalScrollContainer({ scrollContainer: getRoot }, null)).toBeNull();
  });

  it('has no container when there is no default, so the body default still applies', () => {
    expect(resolveModalScrollContainer(null)).toBeFalsy();
    expect(resolveModalScrollContainer({})).toBeFalsy();
  });
});
