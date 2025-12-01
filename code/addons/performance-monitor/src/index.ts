import { definePreviewAddon } from 'storybook/internal/csf';

import * as addonAnnotations from './preview';

export * from './constants';

// Default export is the addon factory function (Storybook 10 pattern)
export default () => definePreviewAddon<typeof addonAnnotations>(addonAnnotations);
