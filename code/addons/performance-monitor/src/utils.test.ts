import { describe, expect, it } from 'vitest';

import { THRESHOLD_MEDIUM, THRESHOLD_SLOW } from './constants';
import { getColor, getTooltip } from './utils';

describe('getColor', () => {
  it('returns inherit when renderTime is null', () => {
    expect(getColor(null)).toBe('inherit');
  });

  it('returns green for fast renders (≤50ms)', () => {
    expect(getColor(0)).toBe('#38a169');
    expect(getColor(25)).toBe('#38a169');
    expect(getColor(50)).toBe('#38a169');
  });

  it('returns orange for medium renders (50-100ms)', () => {
    expect(getColor(51)).toBe('#dd6b20');
    expect(getColor(75)).toBe('#dd6b20');
    expect(getColor(100)).toBe('#dd6b20');
  });

  it('returns red for slow renders (>100ms)', () => {
    expect(getColor(101)).toBe('#e53e3e');
    expect(getColor(150)).toBe('#e53e3e');
    expect(getColor(500)).toBe('#e53e3e');
  });
});

describe('getTooltip', () => {
  it('returns base message when renderTime is null', () => {
    expect(getTooltip(null)).toBe('Story render time');
  });

  it('returns fast message for renders ≤50ms', () => {
    expect(getTooltip(25)).toBe(`Story render time - Fast (≤${THRESHOLD_MEDIUM}ms)`);
    expect(getTooltip(50)).toBe(`Story render time - Fast (≤${THRESHOLD_MEDIUM}ms)`);
  });

  it('returns medium message for renders 50-100ms', () => {
    expect(getTooltip(75)).toBe(`Story render time - Medium (>${THRESHOLD_MEDIUM}ms)`);
    expect(getTooltip(100)).toBe(`Story render time - Medium (>${THRESHOLD_MEDIUM}ms)`);
  });

  it('returns slow message for renders >100ms', () => {
    expect(getTooltip(150)).toBe(`Story render time - Slow (>${THRESHOLD_SLOW}ms)`);
  });
});
