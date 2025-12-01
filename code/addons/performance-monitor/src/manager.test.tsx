// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';

import type { Addon_BaseType } from 'storybook/internal/types';

import * as api from 'storybook/manager-api';

import { ADDON_ID, TOOL_ID } from './constants';
import './manager';

vi.mock('storybook/manager-api');
const mockedAddons = vi.mocked(api.addons);
const registrationImpl = mockedAddons.register.mock.calls[0][1];

describe('PerformanceMonitor Manager', () => {
  it('should register the tool', () => {
    // Call the registration callback
    registrationImpl({} as api.API);

    // Verify the tool was added
    expect(mockedAddons.add.mock.calls).toHaveLength(1);
    expect(mockedAddons.add).toHaveBeenCalledWith(TOOL_ID, expect.anything());

    const toolDef = mockedAddons.add.mock.calls[0][1] as Addon_BaseType;
    expect(toolDef.type).toBe(api.types.TOOL);
    expect(toolDef.title).toBe('Performance Monitor');
  });
});
