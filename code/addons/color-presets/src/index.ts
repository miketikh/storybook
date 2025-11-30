import { definePreviewAddon } from 'storybook/internal/csf';

export { ADDON_ID, PANEL_ID, STORAGE_KEY, MAX_COLORS } from './constants';
export { getSavedColors, saveColor, removeColor, clearColors } from './storage';
export type { SavedColor } from './storage';
export { loadSavedPresetColors } from './preview';

export default () => definePreviewAddon({});
