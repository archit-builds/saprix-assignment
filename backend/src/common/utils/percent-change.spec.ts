import { percentChange, percentShare } from './percent-change';

describe('percentChange', () => {
  it('calculates an increase', () => {
    expect(percentChange(120, 100)).toBe(20);
  });

  it('calculates a decrease', () => {
    expect(percentChange(75, 100)).toBe(-25);
  });

  it('returns -100 when the value drops to 0', () => {
    expect(percentChange(0, 40)).toBe(-100);
  });

  it('returns 0 when nothing changed', () => {
    expect(percentChange(50, 50)).toBe(0);
  });

  it('rounds to 1 decimal place', () => {
    expect(percentChange(2, 3)).toBe(-33.3);
    expect(percentChange(113, 68)).toBe(66.2);
  });

  describe('when the previous value is 0', () => {
    it('returns 0 if the current value is also 0', () => {
      expect(percentChange(0, 0)).toBe(0);
    });

    it('returns null (undefined change) if the current value is positive', () => {
      expect(percentChange(10, 0)).toBeNull();
    });
  });

  it('works with money amounts', () => {
    expect(percentChange(213950, 102450)).toBe(108.8);
  });
});

describe('percentShare', () => {
  it('returns the share of the total', () => {
    expect(percentShare(65, 113)).toBe(57.5);
  });

  it('returns 0 for an empty total', () => {
    expect(percentShare(0, 0)).toBe(0);
  });
});
