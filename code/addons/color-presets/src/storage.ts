import { MAX_COLORS, STORAGE_KEY } from './constants';

export interface SavedColor {
  color: string;
  title: string;
}

/** Get all saved colors from localStorage */
export function getSavedColors(): SavedColor[] {
  if (typeof localStorage === 'undefined') {
    return [];
  }
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

/** Save a color to localStorage */
export function saveColor(color: string, title = ''): SavedColor[] {
  const colors = getSavedColors();

  // Normalize color to lowercase
  const normalizedColor = color.toLowerCase();

  // Remove duplicate if exists
  const filtered = colors.filter((c) => c.color.toLowerCase() !== normalizedColor);

  // Add new color at the beginning
  filtered.unshift({ color: normalizedColor, title: title || normalizedColor });

  // Enforce limit
  const limited = filtered.slice(0, MAX_COLORS);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
  return limited;
}

/** Remove a color from localStorage */
export function removeColor(color: string): SavedColor[] {
  const colors = getSavedColors();
  const filtered = colors.filter((c) => c.color.toLowerCase() !== color.toLowerCase());
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return filtered;
}

/** Clear all saved colors */
export function clearColors(): SavedColor[] {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  return [];
}
