import React, { useCallback, useState } from 'react';

import { Button, Form } from 'storybook/internal/components';

import { addons, types } from 'storybook/manager-api';
import { styled } from 'storybook/theming';

import { ADDON_ID, PANEL_ID } from './constants';
import { clearColors, getSavedColors, removeColor, saveColor } from './storage';
import type { SavedColor } from './storage';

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

const InfoMessage = styled.p(({ theme }) => ({
  fontSize: theme.typography.size.s1,
  color: theme.textMutedColor,
  marginTop: 16,
}));

function ColorPresetsPanel() {
  const [colors, setColors] = useState<SavedColor[]>(getSavedColors());
  const [newColor, setNewColor] = useState('#000000');
  const [newTitle, setNewTitle] = useState('');

  const handleSave = useCallback(() => {
    if (!newColor) {
      return;
    }
    const updated = saveColor(newColor, newTitle);
    setColors(updated);
    setNewTitle('');
  }, [newColor, newTitle]);

  const handleRemove = useCallback((color: string) => {
    const updated = removeColor(color);
    setColors(updated);
  }, []);

  const handleClear = useCallback(() => {
    const updated = clearColors();
    setColors(updated);
  }, []);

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
        <Button variant="solid" size="small" onClick={handleSave}>
          Save
        </Button>
      </AddColorForm>

      {colors.length > 0 ? (
        <ColorList>
          {colors.map((c, i) => (
            <ColorItem key={`${c.color}-${i}`}>
              <ColorSwatch color={c.color} />
              <ColorValue>{c.color}</ColorValue>
              <ColorTitle>{c.title !== c.color ? c.title : ''}</ColorTitle>
              <Button variant="outline" size="small" onClick={() => handleRemove(c.color)}>
                Remove
              </Button>
            </ColorItem>
          ))}
        </ColorList>
      ) : (
        <EmptyMessage>No saved colors yet.</EmptyMessage>
      )}

      {colors.length > 0 && (
        <Button variant="outline" size="small" onClick={handleClear}>
          Clear All
        </Button>
      )}

      <InfoMessage>Refresh the page to see saved colors in color pickers.</InfoMessage>
    </PanelWrapper>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: 'Saved Colors',
    render: ({ active }) => (active ? <ColorPresetsPanel /> : null),
  });
});
