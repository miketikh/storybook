// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';

import type { Addon_BaseType } from 'storybook/internal/types';

import * as api from 'storybook/manager-api';

import { PANEL_ID } from './constants';
import './manager';

vi.mock('storybook/manager-api');
const mockedApi = vi.mocked<api.API>(api as any);
mockedApi.useStorybookApi = vi.fn(() => ({ getSelectedPanel: vi.fn() }));
const mockedAddons = vi.mocked(api.addons);
const registrationImpl = mockedAddons.register.mock.calls[0][1];

describe('ColorPresetsManager', () => {
  it('should register the panel', () => {
    // when
    registrationImpl(mockedApi);

    // then
    expect(mockedAddons.add).toHaveBeenCalled();
    expect(mockedAddons.add).toHaveBeenCalledWith(PANEL_ID, expect.anything());
  });

  it('should set panel type to PANEL', () => {
    registrationImpl(mockedApi);

    const panelConfig = mockedAddons.add.mock.calls[0][1] as Addon_BaseType;
    expect(panelConfig.type).toBe(api.types.PANEL);
  });

  it('should set panel title to "Color Presets"', () => {
    registrationImpl(mockedApi);

    const panelConfig = mockedAddons.add.mock.calls[0][1] as Addon_BaseType;
    expect(panelConfig.title).toBe('Color Presets');
  });

  it('should have a render function', () => {
    registrationImpl(mockedApi);

    const panelConfig = mockedAddons.add.mock.calls[0][1] as Addon_BaseType;
    expect(typeof panelConfig.render).toBe('function');
  });

  it('should render null when panel is not active', () => {
    registrationImpl(mockedApi);

    const panelConfig = mockedAddons.add.mock.calls[0][1] as Addon_BaseType;
    const result = panelConfig.render({ active: false } as any);
    expect(result).toBeNull();
  });
});
