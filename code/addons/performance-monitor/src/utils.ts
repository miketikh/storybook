import { THRESHOLD_MEDIUM, THRESHOLD_SLOW } from './constants';

/** Returns the color for the performance indicator based on render time. */
export function getColor(renderTime: number | null): string {
  if (renderTime === null) {
    return 'inherit';
  }

  if (renderTime > THRESHOLD_SLOW) {
    return '#e53e3e'; // red
  }

  if (renderTime > THRESHOLD_MEDIUM) {
    return '#dd6b20'; // orange
  }

  return '#38a169'; // green
}

/** Returns the tooltip text for the performance indicator based on render time. */
export function getTooltip(renderTime: number | null): string {
  const base = 'Story render time';

  if (renderTime === null) {
    return base;
  }

  if (renderTime > THRESHOLD_SLOW) {
    return `${base} - Slow (>${THRESHOLD_SLOW}ms)`;
  }

  if (renderTime > THRESHOLD_MEDIUM) {
    return `${base} - Medium (>${THRESHOLD_MEDIUM}ms)`;
  }

  return `${base} - Fast (≤${THRESHOLD_MEDIUM}ms)`;
}
