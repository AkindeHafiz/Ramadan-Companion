/**
 * Geometric ornaments inspired by Islamic pattern work:
 * the eight-pointed star (two overlapping squares), crescent and mihrab arch.
 */
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, Mask, Path, Polygon, Rect } from 'react-native-svg';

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

const iconStroke = (color: string) => ({
  fill: 'none',
  stroke: color,
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
});

/** Bust of a man wearing a kufi cap (line icon, transparent background) */
export function MaleMuslimIcon({ size = 24, color }: { size?: number; color: string }) {
  const s = { ...iconStroke(color), strokeWidth: 1.6 };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {/* Kufi cap */}
      <Path d="M7.2 8.4V6.6c0-2.6 2.1-4.1 4.8-4.1s4.8 1.5 4.8 4.1v1.8c-1.4-.7-3-1-4.8-1s-3.4.3-4.8 1z" {...s} />
      {/* Face with ears */}
      <Path d="M7.6 8.3v1.1c-.7-.2-1.2.2-1.1 1 .1.9.6 1.6 1.3 1.7.5 2.7 2.2 4.5 4.2 4.5s3.7-1.8 4.2-4.5c.7-.1 1.2-.8 1.3-1.7.1-.8-.4-1.2-1.1-1V8.3" {...s} />
      {/* Shoulders */}
      <Path d="M9.8 15.9v.9c-2.9.6-5.4 1.6-6.1 3.5l-.5 1.4h17.6l-.5-1.4c-.7-1.9-3.2-2.9-6.1-3.5v-.9" {...s} />
    </Svg>
  );
}

/** Woman in hijab: solid silhouette with see-through face and fold */
export function FemaleMuslimIcon({ size = 24, color }: { size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <Mask id="hijab-cutout" x="0" y="0" width="24" height="24" maskUnits="userSpaceOnUse">
          <Rect x={0} y={0} width={24} height={24} fill="#ffffff" />
          {/* Face opening */}
          <Path
            d="M11.7 4.6c-1.9 0-3.1 1.9-3.1 4.5 0 2.7 1.4 4.9 3.2 4.9s3.1-2.2 3.1-4.9c0-2.6-1.3-4.5-3.2-4.5z"
            fill="#000000"
          />
          {/* Fold of the scarf */}
          <Path
            d="M7.9 15.4c1.2.4 2.2 1.1 3.1 2.2"
            fill="none"
            stroke="#000000"
            strokeWidth={0.6}
            strokeLinecap="round"
          />
        </Mask>
      </Defs>
      <Path
        d="M11.8 2.2c-3.4 0-5.3 3-5.3 7.1 0 2.4.4 4.4 1.2 5.9-2.6.8-4.4 2.9-4.9 6.6h13.4c.7-1.5 2.3-2.6 4.2-3-1.5-.7-2.7-1.8-3.4-3.3.7-1.6 1.1-3.6 1.1-6.2 0-4.1-2.3-7.1-6.3-7.1z"
        fill={color}
        mask="url(#hijab-cutout)"
      />
    </Svg>
  );
}
