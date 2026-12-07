import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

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
          d="M24 110V66c0-20 15-31 40-48 25 17 40 28 40 48v44"
          fill="none"
          stroke={c.primary}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M40 110V68c0-12 8-20 24-31 16 11 24 19 24 31v42"
          fill="none"
          stroke={c.accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M72.8 55.7a19 19 0 1 0 14.9 29.1A16.6 16.6 0 0 1 72.8 55.7Z"
          fill={c.primary}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { overflow: 'hidden' },
});
