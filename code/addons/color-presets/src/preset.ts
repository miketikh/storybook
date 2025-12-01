import { existsSync } from 'node:fs';
import { join } from 'node:path';

import type { Channel } from 'storybook/internal/channels';
import { readConfig, writeConfig } from 'storybook/internal/csf-tools';
import type { Options } from 'storybook/internal/types';

import {
  GET_PRESET_COLORS_REQUEST,
  GET_PRESET_COLORS_RESPONSE,
  UPDATE_PRESET_COLORS_REQUEST,
  UPDATE_PRESET_COLORS_RESPONSE,
} from './constants';

export interface PresetColor {
  color: string;
  title?: string;
}

type GetRequest = { id: string };
type UpdateRequest = { id: string; payload: { colors: PresetColor[] } };

/** Find the preview config file path (.storybook/preview.ts or .js) */
export const findPreviewPath = (cwd: string): string | null => {
  const extensions = ['.ts', '.tsx', '.js', '.jsx', '.mjs'];
  for (const ext of extensions) {
    const path = join(cwd, '.storybook', `preview${ext}`);
    if (existsSync(path)) {
      return path;
    }
  }
  return null;
};

/** Normalize colors to always be objects with color and title */
export const normalizeColors = (colors: unknown): PresetColor[] => {
  if (!Array.isArray(colors)) {
    return [];
  }
  return colors.map((c) => {
    if (typeof c === 'string') {
      return { color: c, title: c };
    }
    if (typeof c === 'object' && c !== null && 'color' in c) {
      return { color: String(c.color), title: String(c.title || c.color) };
    }
    return { color: '#000000', title: 'Unknown' };
  });
};

export const experimental_serverChannel = async (channel: Channel, options: Options) => {
  const cwd = process.cwd();
  const previewPath = findPreviewPath(cwd);

  // Handle GET request - read current colors from preview config
  channel.on(GET_PRESET_COLORS_REQUEST, async ({ id }: GetRequest) => {
    try {
      if (!previewPath) {
        channel.emit(GET_PRESET_COLORS_RESPONSE, {
          id,
          success: false,
          error: 'No preview config file found in .storybook/',
          payload: { colors: [] },
        });
        return;
      }

      const config = await readConfig(previewPath);
      const rawColors = config.getFieldValue(['parameters', 'controls', 'presetColors']);
      const colors = normalizeColors(rawColors);

      channel.emit(GET_PRESET_COLORS_RESPONSE, {
        id,
        success: true,
        error: null,
        payload: { colors },
      });
    } catch (error: unknown) {
      channel.emit(GET_PRESET_COLORS_RESPONSE, {
        id,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to read colors',
        payload: { colors: [] },
      });
    }
  });

  // Handle UPDATE request - write colors to preview config
  channel.on(UPDATE_PRESET_COLORS_REQUEST, async ({ id, payload }: UpdateRequest) => {
    try {
      if (!previewPath) {
        channel.emit(UPDATE_PRESET_COLORS_RESPONSE, {
          id,
          success: false,
          error: 'No preview config file found in .storybook/',
        });
        return;
      }

      const config = await readConfig(previewPath);
      config.setFieldValue(['parameters', 'controls', 'presetColors'], payload.colors);
      await writeConfig(config);

      channel.emit(UPDATE_PRESET_COLORS_RESPONSE, {
        id,
        success: true,
        error: null,
      });
    } catch (error: unknown) {
      channel.emit(UPDATE_PRESET_COLORS_RESPONSE, {
        id,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to write colors',
      });
    }
  });

  return channel;
};
