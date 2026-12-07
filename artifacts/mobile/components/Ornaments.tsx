/**
 * Geometric ornaments inspired by Islamic pattern work:
 * the eight-pointed star (two overlapping squares), crescent and mihrab arch.
 */
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon } from 'react-native-svg';

import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

/** Points for an eight-pointed star made of two overlapping squares */
function starPoints(cx: number, cy: number, R: number): string {
  const inner = R * (Math.SQRT1_2 / Math.cos(Math.PI / 8));
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? R : inner;
    const a = (Math.PI / 8) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

export function StarShape({
  size,
  fill = 'none',
  stroke,
  strokeWidth = 1.5,
  children,
  style,
}: {
  size: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const half = size / 2;
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size}>
        <Polygon
          points={starPoints(half, half, half - strokeWidth)}
          fill={fill}
          stroke={stroke ?? 'none'}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      </Svg>
      {children ? (
        <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
      ) : null}
    </View>
  );
}

/** Star-shaped check used for checklist items */
export function StarCheck({ checked, size = 28 }: { checked: boolean; size?: number }) {
  const c = useColors();
  return (
    <StarShape
      size={size}
      fill={checked ? c.success : c.card}
      stroke={checked ? c.success : c.input}
      strokeWidth={1.5}
    >
      {checked ? <Feather name="check" size={13} color={c.card} /> : null}
    </StarShape>
  );
}

/** Small numbered star badge, e.g. priority rank */
export function StarNumber({ value, size = 34 }: { value: number; size?: number }) {
  const c = useColors();
  return (
    <StarShape size={size} fill={c.accentSoft} stroke={c.accent} strokeWidth={1}>
      <Text style={[styles.num, { color: c.accentForeground }]}>{value}</Text>
    </StarShape>
  );
}

export function CrescentIcon({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M20 14.5A8.5 8.5 0 1 1 10.2 3.6a6.6 6.6 0 0 0 9.8 10.9z" fill={color} />
      <Polygon points={starPoints(18.2, 5.4, 2.6)} fill={color} />
    </Svg>
  );
}

/** Mihrab-style pointed arch */
export function ArchIcon({
  size = 24,
  color,
  filled = false,
}: {
  size?: number;
  color: string;
  filled?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M5 21.5V11.2C5 7.4 8.2 4.9 12 2.5c3.8 2.4 7 4.9 7 8.7v10.3z"
        fill={filled ? color : 'none'}
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M9 21.5v-6.3c0-1.8 1.3-3.1 3-4.2 1.7 1.1 3 2.4 3 4.2v6.3"
        fill="none"
        stroke={filled ? '#ffffff' : color}
        strokeOpacity={filled ? 0.85 : 1}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Lantern (fanous) icon */
export function LanternIcon({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Line x1={12} y1={1.5} x2={12} y2={4} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M9 4h6l1.5 2.5h-9z" fill={color} />
      <Path
        d="M7.5 6.5h9l-.6 9.5c-.1 1.6-1.4 2.9-3 2.9h-1.8c-1.6 0-2.9-1.3-3-2.9z"
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path d="M12 9.5c1.3 1.2 1.6 2.3 1.6 3.2a1.6 1.6 0 0 1-3.2 0c0-.9.3-2 1.6-3.2z" fill={color} />
      <Path d="M9.5 19h5l-.8 2.5h-3.4z" fill={color} />
    </Svg>
  );
}

/** Faint interlaced star rosette used as a decorative header motif */
export function Rosette({
  size = 220,
  color,
  opacity = 0.14,
  style,
}: {
  size?: number;
  color: string;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const h = size / 2;
  return (
    <View pointerEvents="none" style={style}>
      <Svg width={size} height={size} opacity={opacity}>
        <G stroke={color} fill="none" strokeWidth={1.2}>
          <Polygon points={starPoints(h, h, h - 2)} />
          <Polygon points={starPoints(h, h, h * 0.72)} />
          <Polygon points={starPoints(h, h, h * 0.44)} />
          <Circle cx={h} cy={h} r={h * 0.6} />
          <Circle cx={h} cy={h} r={h * 0.18} />
        </G>
      </Svg>
    </View>
  );
}

/** Thin line - star - line divider */
export function StarDivider({ color }: { color: string }) {
  return (
    <View style={styles.divider}>
      <View style={[styles.rule, { backgroundColor: color }]} />
      <StarShape size={10} fill={color} />
      <View style={[styles.rule, { backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  num: { fontFamily: fonts.bodyBold, fontSize: 12 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rule: { flex: 1, height: StyleSheet.hairlineWidth, opacity: 0.8 },
});

/** Muslim man with a kufi cap (outline, 24px grid) */
export function MaleMuslimIcon({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M8.3 9.4a3.7 3.7 0 1 0 7.4 0"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path d="M7.9 8.6c0-2.8 1.8-4.7 4.1-4.7s4.1 1.9 4.1 4.7z" fill={color} />
      <Line x1={7.4} y1={8.9} x2={16.6} y2={8.9} stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path
        d="M4.8 21c0-3.7 3.2-6.2 7.2-6.2s7.2 2.5 7.2 6.2"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Muslim woman wearing a hijab (outline, 24px grid) */
export function FemaleMuslimIcon({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2.8c-3.7 0-6.2 2.9-6.2 6.6 0 2.1.7 3.8 1.9 5C5.6 15.3 4.4 17.6 4.4 21h15.2c0-3.4-1.2-5.7-3.3-6.6 1.2-1.2 1.9-2.9 1.9-5 0-3.7-2.5-6.6-6.2-6.6z"
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M12 6.4c-1.7 0-2.9 1.5-2.9 3.5s1.2 3.6 2.9 3.6 2.9-1.6 2.9-3.6-1.2-3.5-2.9-3.5z"
        fill={color}
        fillOpacity={0.22}
        stroke={color}
        strokeWidth={1.5}
      />
    </Svg>
  );
}
