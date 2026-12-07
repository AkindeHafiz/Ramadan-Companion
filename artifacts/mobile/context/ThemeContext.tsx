import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import type { PaletteName } from '@/constants/colors';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'ramadan-companion:theme';
const PALETTE_KEY = 'ramadan-companion:palette';

interface ThemeContextValue {
  mode: ThemeMode;
  toggle: () => void;
  palette: PaletteName;
  setPalette: (p: PaletteName) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Light/dark preference. Follows the device until the user picks one. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [saved, setSaved] = useState<ThemeMode | null>(null);
  const [palette, setPaletteState] = useState<PaletteName>('pastel');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark') setSaved(v);
      })
      .catch((e) => console.warn('Failed to load theme preference', e));
    AsyncStorage.getItem(PALETTE_KEY)
      .then((v) => {
        if (v === 'pastel' || v === 'mono') setPaletteState(v);
      })
      .catch((e) => console.warn('Failed to load palette preference', e));
  }, []);

  const setPalette = useCallback((p: PaletteName) => {
    setPaletteState(p);
    AsyncStorage.setItem(PALETTE_KEY, p).catch((e) =>
      console.warn('Failed to save palette preference', e),
    );
  }, []);

  const mode: ThemeMode = saved ?? (system === 'dark' ? 'dark' : 'light');

  const toggle = useCallback(() => {
    const next: ThemeMode = mode === 'dark' ? 'light' : 'dark';
    setSaved(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((e) =>
      console.warn('Failed to save theme preference', e),
    );
  }, [mode]);

  const value = useMemo(
    () => ({ mode, toggle, palette, setPalette }),
    [mode, toggle, palette, setPalette],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
