export const ADDON_ID = 'performance-monitor';
export const TOOL_ID = `${ADDON_ID}/tool`;
export const EVENT_RENDER_STATS = `${ADDON_ID}/render-stats`;

// Timing thresholds in milliseconds
export const THRESHOLD_SLOW = 100; // Red: > 100ms
export const THRESHOLD_MEDIUM = 50; // Orange: > 50ms, Green: <= 50ms

export interface RenderStats {
  storyId: string;
  renderTime: number;
  phase: 'mount' | 'update';
}
