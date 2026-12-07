import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { useColors } from '@/hooks/useColors';

/** Shared moon-and-mihrab mark used alongside the readable app name. */
export function BrandMark({ size = 36 }: { size?: number }) {
  const c = useColors();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Ramadan Companion logo"
      style={[styles.mark, { width: size, height: size, borderRadius: size * 0.32 }]}
    >
      <Svg width={size} height={size} viewBox="0 0 128 128">
        <Rect width="128" height="128" rx="40" fill={c.secondary} />
        <Path
          d="M18 108V70c0-26 18-39 46-58 28 19 46 32 46 58v38"
          fill="none"
          stroke={c.primary}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx="49" cy="53" r="8" fill={c.accent} />
        <Circle cx="79" cy="53" r="8" fill={c.primary} />
        <Path
          d="M31 91c1-14 7-22 18-22s17 8 18 22M61 91c1-14 7-22 18-22s17 8 18 22"
          fill="none"
          stroke={c.accent}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <Path
          d="M22 108h84"
          fill="none"
          stroke={c.primary}
          strokeWidth="7"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { overflow: 'hidden' },
});
