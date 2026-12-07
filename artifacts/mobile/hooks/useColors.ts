import colors, { palettes } from '@/constants/colors';
import { useTheme } from '@/context/ThemeContext';

/**
 * Returns the design tokens for the active theme (chosen with the
 * in-app toggle, or the device setting by default), plus `radius` and `isDark`.
 */
export function useColors() {
  const { mode, palette: name } = useTheme();
  const isDark = mode === 'dark';
  const set = palettes[name];
  const palette = isDark ? set.dark : set.light;
  return { ...palette, radius: colors.radius, isDark };
}
