import { getSavedColors } from './storage';

/**
 * Load saved color presets from localStorage. Use this in your preview.js to inject saved colors
 * into color pickers:
 *
 * @example
 *
 * ```js
 * import { loadSavedPresetColors } from '@storybook/addon-color-presets';
 *
 * export default {
 *   parameters: {
 *     controls: {
 *       presetColors: loadSavedPresetColors(),
 *     },
 *   },
 * };
 * ```
 */
export const loadSavedPresetColors = () => {
  return getSavedColors().map((c) => ({ color: c.color, title: c.title }));
};
