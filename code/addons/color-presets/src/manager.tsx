import React, { useCallback, useEffect, useState } from 'react';

import { Button, Form } from 'storybook/internal/components';

import { addons, types } from 'storybook/manager-api';
import { styled } from 'storybook/theming';

import {
  ADDON_ID,
  GET_PRESET_COLORS_REQUEST,
  GET_PRESET_COLORS_RESPONSE,
  PANEL_ID,
  UPDATE_PRESET_COLORS_REQUEST,
  UPDATE_PRESET_COLORS_RESPONSE,
} from './constants';

interface PresetColor {
  color: string;
  title?: string;
}

const PanelWrapper = styled.div(({ theme }) => ({
  padding: 16,
  fontFamily: theme.typography.fonts.base,
  fontSize: theme.typography.size.s2,
}));

const AddColorForm = styled.div({
  display: 'flex',
  gap: 8,
  alignItems: 'center',
  marginBottom: 16,
});

const ColorInput = styled.input(({ theme }) => ({
  width: 40,
  height: 32,
  border: 'none',
  cursor: 'pointer',
  borderRadius: theme.appBorderRadius,
}));

const TextInput = styled(Form.Input)(({ theme }) => ({
  fontFamily: theme.typography.fonts.base,
}));

const ColorList = styled.div({
  marginBottom: 16,
});

const ColorItem = styled.div(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  padding: 8,
  borderBottom: `1px solid ${theme.appBorderColor}`,
}));

const ColorSwatch = styled.div<{ color: string }>(({ color, theme }) => ({
  width: 24,
  height: 24,
  backgroundColor: color,
  borderRadius: theme.appBorderRadius,
  border: `1px solid ${theme.appBorderColor}`,
  flexShrink: 0,
}));

const ColorValue = styled.code(({ theme }) => ({
  fontFamily: theme.typography.fonts.mono,
  fontSize: theme.typography.size.s1,
}));

const ColorTitle = styled.span(({ theme }) => ({
  flex: 1,
  color: theme.textMutedColor,
  fontSize: theme.typography.size.s2,
}));

const EmptyMessage = styled.p(({ theme }) => ({
  color: theme.textMutedColor,
  fontStyle: 'italic',
}));

const StatusMessage = styled.p<{ isError?: boolean }>(({ theme, isError }) => ({
  fontSize: theme.typography.size.s1,
  color: isError ? theme.color.negative : theme.color.positive,
  marginTop: 8,
}));

const InfoMessage = styled.p(({ theme }) => ({
  fontSize: theme.typography.size.s1,
  color: theme.textMutedColor,
  marginTop: 16,
}));

const LoadingMessage = styled.p(({ theme }) => ({
  color: theme.textMutedColor,
  fontStyle: 'italic',
}));

function ColorPresetsPanel() {
  const [colors, setColors] = useState<PresetColor[]>([]);
  const [newColor, setNewColor] = useState('#000000');
  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const channel = addons.getChannel();

  // Fetch colors on mount
  useEffect(() => {
    const requestId = crypto.randomUUID();

    const handleResponse = (response: {
      id: string;
      success: boolean;
      error?: string;
      payload?: { colors: PresetColor[] };
    }) => {
      if (response.id !== requestId) {
        return;
      }

      setLoading(false);
      if (response.success && response.payload) {
        setColors(response.payload.colors);
        setError(null);
      } else {
        setError(response.error || 'Failed to load colors');
      }
    };

    channel.on(GET_PRESET_COLORS_RESPONSE, handleResponse);
    channel.emit(GET_PRESET_COLORS_REQUEST, { id: requestId });

    return () => {
      channel.off(GET_PRESET_COLORS_RESPONSE, handleResponse);
    };
  }, [channel]);

  // Update colors on server
  const updateColors = useCallback(
    (newColors: PresetColor[]) => {
      const requestId = crypto.randomUUID();
      setSaving(true);

      const handleResponse = (response: { id: string; success: boolean; error?: string }) => {
        if (response.id !== requestId) {
          return;
        }

        setSaving(false);
        if (!response.success) {
          setError(response.error || 'Failed to save colors');
          // Revert optimistic update on error - refetch
          channel.emit(GET_PRESET_COLORS_REQUEST, { id: crypto.randomUUID() });
        } else {
          setError(null);
        }
        channel.off(UPDATE_PRESET_COLORS_RESPONSE, handleResponse);
      };

      channel.on(UPDATE_PRESET_COLORS_RESPONSE, handleResponse);
      channel.emit(UPDATE_PRESET_COLORS_REQUEST, { id: requestId, payload: { colors: newColors } });

      // Optimistic update
      setColors(newColors);
    },
    [channel]
  );

  const handleSave = useCallback(() => {
    if (!newColor) {
      return;
    }

    const newPresetColor: PresetColor = {
      color: newColor,
      title: newTitle || newColor,
    };

    // Check for duplicates
    if (colors.some((c) => c.color.toLowerCase() === newColor.toLowerCase())) {
      setError('This color already exists');
      return;
    }

    updateColors([...colors, newPresetColor]);
    setNewTitle('');
  }, [newColor, newTitle, colors, updateColors]);

  const handleRemove = useCallback(
    (colorToRemove: string) => {
      updateColors(colors.filter((c) => c.color !== colorToRemove));
    },
    [colors, updateColors]
  );

  const handleClear = useCallback(() => {
    updateColors([]);
  }, [updateColors]);

  if (loading) {
    return (
      <PanelWrapper>
        <LoadingMessage>Loading colors...</LoadingMessage>
      </PanelWrapper>
    );
  }

  return (
    <PanelWrapper>
      <AddColorForm>
        <ColorInput type="color" value={newColor} onChange={(e) => setNewColor(e.target.value)} />
        <TextInput
          value={newColor}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewColor(e.target.value)}
          placeholder="#000000"
          style={{ width: 80, fontFamily: 'monospace' }}
        />
        <TextInput
          value={newTitle}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTitle(e.target.value)}
          placeholder="Label (optional)"
          style={{ flex: 1 }}
        />
        <Button variant="solid" size="small" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
      </AddColorForm>

      {error && <StatusMessage isError>{error}</StatusMessage>}

      {colors.length > 0 ? (
        <ColorList>
          {colors.map((c, i) => (
            <ColorItem key={`${c.color}-${i}`}>
              <ColorSwatch color={c.color} />
              <ColorValue>{c.color}</ColorValue>
              <ColorTitle>{c.title !== c.color ? c.title : ''}</ColorTitle>
              <Button
                variant="outline"
                size="small"
                onClick={() => handleRemove(c.color)}
                disabled={saving}
              >
                Remove
              </Button>
            </ColorItem>
          ))}
        </ColorList>
      ) : (
        <EmptyMessage>No preset colors defined.</EmptyMessage>
      )}

      {colors.length > 0 && (
        <Button variant="outline" size="small" onClick={handleClear} disabled={saving}>
          Clear All
        </Button>
      )}

      <InfoMessage>
        Colors are saved to your .storybook/preview.ts file and shared with your team.
      </InfoMessage>
    </PanelWrapper>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Color Presets',
    render: ({ active }) => (active ? <ColorPresetsPanel /> : null),
  });
});
