import { join } from 'node:path';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ChannelTransport } from 'storybook/internal/channels';
import { Channel } from 'storybook/internal/channels';

import {
  GET_PRESET_COLORS_REQUEST,
  GET_PRESET_COLORS_RESPONSE,
  UPDATE_PRESET_COLORS_REQUEST,
  UPDATE_PRESET_COLORS_RESPONSE,
} from './constants';
import {
  type PresetColor,
  experimental_serverChannel,
  findPreviewPath,
  normalizeColors,
} from './preset';

// Mock node:fs
const mockFs = vi.hoisted(() => ({
  existsSync: vi.fn(),
}));

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    existsSync: mockFs.existsSync,
  };
});

// Mock csf-tools
const mockCsfTools = vi.hoisted(() => ({
  readConfig: vi.fn(),
  writeConfig: vi.fn(),
}));

vi.mock('storybook/internal/csf-tools', () => ({
  readConfig: mockCsfTools.readConfig,
  writeConfig: mockCsfTools.writeConfig,
}));

describe('preset', () => {
  describe('normalizeColors', () => {
    it('should return empty array for non-array input', () => {
      expect(normalizeColors('not an array')).toEqual([]);
      expect(normalizeColors(123)).toEqual([]);
      expect(normalizeColors({ color: '#fff' })).toEqual([]);
    });

    it('should return empty array for undefined input', () => {
      expect(normalizeColors(undefined)).toEqual([]);
    });

    it('should return empty array for null input', () => {
      expect(normalizeColors(null)).toEqual([]);
    });

    it('should convert string colors to objects with matching title', () => {
      const result = normalizeColors(['#ff4785', '#1EA7FD']);
      expect(result).toEqual([
        { color: '#ff4785', title: '#ff4785' },
        { color: '#1EA7FD', title: '#1EA7FD' },
      ]);
    });

    it('should preserve object colors with color and title', () => {
      const input = [
        { color: '#ff4785', title: 'Coral' },
        { color: '#1EA7FD', title: 'Ocean Blue' },
      ];
      const result = normalizeColors(input);
      expect(result).toEqual([
        { color: '#ff4785', title: 'Coral' },
        { color: '#1EA7FD', title: 'Ocean Blue' },
      ]);
    });

    it('should use color as title when title is missing', () => {
      const input = [{ color: '#ff4785' }, { color: '#1EA7FD' }];
      const result = normalizeColors(input);
      expect(result).toEqual([
        { color: '#ff4785', title: '#ff4785' },
        { color: '#1EA7FD', title: '#1EA7FD' },
      ]);
    });

    it('should handle mixed array of strings and objects', () => {
      const input = ['#ff4785', { color: '#1EA7FD', title: 'Ocean Blue' }];
      const result = normalizeColors(input);
      expect(result).toEqual([
        { color: '#ff4785', title: '#ff4785' },
        { color: '#1EA7FD', title: 'Ocean Blue' },
      ]);
    });

    it('should return fallback for invalid color objects', () => {
      const input = [null, undefined, 42, { notColor: 'test' }];
      const result = normalizeColors(input);
      expect(result).toEqual([
        { color: '#000000', title: 'Unknown' },
        { color: '#000000', title: 'Unknown' },
        { color: '#000000', title: 'Unknown' },
        { color: '#000000', title: 'Unknown' },
      ]);
    });
  });

  describe('findPreviewPath', () => {
    beforeEach(() => {
      mockFs.existsSync.mockReset();
    });

    it('should find preview.ts file', () => {
      mockFs.existsSync.mockImplementation((path: string) => path.endsWith('preview.ts'));
      const result = findPreviewPath('/project');
      expect(result).toBe(join('/project', '.storybook', 'preview.ts'));
    });

    it('should find preview.tsx file', () => {
      mockFs.existsSync.mockImplementation((path: string) => path.endsWith('preview.tsx'));
      const result = findPreviewPath('/project');
      expect(result).toBe(join('/project', '.storybook', 'preview.tsx'));
    });

    it('should find preview.js file', () => {
      mockFs.existsSync.mockImplementation((path: string) => path.endsWith('preview.js'));
      const result = findPreviewPath('/project');
      expect(result).toBe(join('/project', '.storybook', 'preview.js'));
    });

    it('should find preview.jsx file', () => {
      mockFs.existsSync.mockImplementation((path: string) => path.endsWith('preview.jsx'));
      const result = findPreviewPath('/project');
      expect(result).toBe(join('/project', '.storybook', 'preview.jsx'));
    });

    it('should find preview.mjs file', () => {
      mockFs.existsSync.mockImplementation((path: string) => path.endsWith('preview.mjs'));
      const result = findPreviewPath('/project');
      expect(result).toBe(join('/project', '.storybook', 'preview.mjs'));
    });

    it('should return null when no preview file exists', () => {
      mockFs.existsSync.mockReturnValue(false);
      const result = findPreviewPath('/project');
      expect(result).toBeNull();
    });

    it('should prefer .ts extension when multiple exist', () => {
      mockFs.existsSync.mockReturnValue(true);
      const result = findPreviewPath('/project');
      expect(result).toBe(join('/project', '.storybook', 'preview.ts'));
    });
  });

  describe('experimental_serverChannel', () => {
    const transport = { setHandler: vi.fn(), send: vi.fn() } satisfies ChannelTransport;
    let mockChannel: Channel;
    let responseListener: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      mockChannel = new Channel({ transport });
      responseListener = vi.fn();
      transport.setHandler.mockClear();
      transport.send.mockClear();
      mockFs.existsSync.mockReset();
      mockCsfTools.readConfig.mockReset();
      mockCsfTools.writeConfig.mockReset();
    });

    describe('GET_PRESET_COLORS_REQUEST', () => {
      it('should emit success response with colors from preview config', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          getFieldValue: vi.fn().mockReturnValue([
            { color: '#ff4785', title: 'Coral' },
            { color: '#1EA7FD', title: 'Ocean Blue' },
          ]),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);

        mockChannel.addListener(GET_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(GET_PRESET_COLORS_REQUEST, { id: 'test-request-1' });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'test-request-1',
          success: true,
          error: null,
          payload: {
            colors: [
              { color: '#ff4785', title: 'Coral' },
              { color: '#1EA7FD', title: 'Ocean Blue' },
            ],
          },
        });
      });

      it('should emit success response with empty array when no presetColors defined', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          getFieldValue: vi.fn().mockReturnValue(undefined),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);

        mockChannel.addListener(GET_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(GET_PRESET_COLORS_REQUEST, { id: 'test-request-2' });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'test-request-2',
          success: true,
          error: null,
          payload: { colors: [] },
        });
      });

      it('should emit error response when no preview config file exists', async () => {
        mockFs.existsSync.mockReturnValue(false);

        mockChannel.addListener(GET_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(GET_PRESET_COLORS_REQUEST, { id: 'test-request-3' });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'test-request-3',
          success: false,
          error: 'No preview config file found in .storybook/',
          payload: { colors: [] },
        });
      });

      it('should emit error response when config parsing fails', async () => {
        mockFs.existsSync.mockReturnValue(true);
        mockCsfTools.readConfig.mockRejectedValue(new Error('Parse error'));

        mockChannel.addListener(GET_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(GET_PRESET_COLORS_REQUEST, { id: 'test-request-4' });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'test-request-4',
          success: false,
          error: 'Parse error',
          payload: { colors: [] },
        });
      });

      it('should normalize string colors to objects', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          getFieldValue: vi.fn().mockReturnValue(['#ff4785', '#1EA7FD']),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);

        mockChannel.addListener(GET_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(GET_PRESET_COLORS_REQUEST, { id: 'test-request-5' });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'test-request-5',
          success: true,
          error: null,
          payload: {
            colors: [
              { color: '#ff4785', title: '#ff4785' },
              { color: '#1EA7FD', title: '#1EA7FD' },
            ],
          },
        });
      });

      it('should include request id in response', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          getFieldValue: vi.fn().mockReturnValue([]),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);

        mockChannel.addListener(GET_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(GET_PRESET_COLORS_REQUEST, { id: 'unique-id-123' });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith(
          expect.objectContaining({ id: 'unique-id-123' })
        );
      });
    });

    describe('UPDATE_PRESET_COLORS_REQUEST', () => {
      it('should write colors to preview config and emit success', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          setFieldValue: vi.fn(),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);
        mockCsfTools.writeConfig.mockResolvedValue(undefined);

        mockChannel.addListener(UPDATE_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        const colorsToSave: PresetColor[] = [
          { color: '#ff4785', title: 'Coral' },
          { color: '#1EA7FD', title: 'Ocean Blue' },
        ];

        mockChannel.emit(UPDATE_PRESET_COLORS_REQUEST, {
          id: 'update-request-1',
          payload: { colors: colorsToSave },
        });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(mockConfig.setFieldValue).toHaveBeenCalledWith(
          ['parameters', 'controls', 'presetColors'],
          colorsToSave
        );
        expect(mockCsfTools.writeConfig).toHaveBeenCalledWith(mockConfig);
        expect(responseListener).toHaveBeenCalledWith({
          id: 'update-request-1',
          success: true,
          error: null,
        });
      });

      it('should emit error response when no preview config file exists', async () => {
        mockFs.existsSync.mockReturnValue(false);

        mockChannel.addListener(UPDATE_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(UPDATE_PRESET_COLORS_REQUEST, {
          id: 'update-request-2',
          payload: { colors: [] },
        });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'update-request-2',
          success: false,
          error: 'No preview config file found in .storybook/',
        });
      });

      it('should emit error response when config write fails', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          setFieldValue: vi.fn(),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);
        mockCsfTools.writeConfig.mockRejectedValue(new Error('Write failed'));

        mockChannel.addListener(UPDATE_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(UPDATE_PRESET_COLORS_REQUEST, {
          id: 'update-request-3',
          payload: { colors: [{ color: '#ff4785', title: 'Coral' }] },
        });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith({
          id: 'update-request-3',
          success: false,
          error: 'Write failed',
        });
      });

      it('should include request id in response', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          setFieldValue: vi.fn(),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);
        mockCsfTools.writeConfig.mockResolvedValue(undefined);

        mockChannel.addListener(UPDATE_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(UPDATE_PRESET_COLORS_REQUEST, {
          id: 'unique-update-id-456',
          payload: { colors: [] },
        });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(responseListener).toHaveBeenCalledWith(
          expect.objectContaining({ id: 'unique-update-id-456' })
        );
      });

      it('should handle empty colors array', async () => {
        mockFs.existsSync.mockReturnValue(true);
        const mockConfig = {
          setFieldValue: vi.fn(),
        };
        mockCsfTools.readConfig.mockResolvedValue(mockConfig);
        mockCsfTools.writeConfig.mockResolvedValue(undefined);

        mockChannel.addListener(UPDATE_PRESET_COLORS_RESPONSE, responseListener);
        await experimental_serverChannel(mockChannel, {} as any);

        mockChannel.emit(UPDATE_PRESET_COLORS_REQUEST, {
          id: 'update-request-empty',
          payload: { colors: [] },
        });

        await vi.waitFor(() => {
          expect(responseListener).toHaveBeenCalled();
        });

        expect(mockConfig.setFieldValue).toHaveBeenCalledWith(
          ['parameters', 'controls', 'presetColors'],
          []
        );
        expect(responseListener).toHaveBeenCalledWith({
          id: 'update-request-empty',
          success: true,
          error: null,
        });
      });
    });
  });
});
