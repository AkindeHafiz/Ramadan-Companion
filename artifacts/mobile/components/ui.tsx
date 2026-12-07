import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { LinkRef } from '@/constants/data';
import { useColors } from '@/hooks/useColors';

export function haptic(kind: 'light' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

export function openLink(url: string) {
  WebBrowser.openBrowserAsync(url).catch(() => {});
}

/** Full-screen soft lavender gradient background */
export function Backdrop({ children }: { children: React.ReactNode }) {
  const c = useColors();
  return (
    <LinearGradient
      colors={[c.gradientStart, c.gradientMid, c.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      {children}
    </LinearGradient>
  );
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = useColors();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          borderRadius: c.radius,
          shadowColor: c.shadow,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  const c = useColors();
  return (
    <View style={styles.sectionTitle}>
      <Text style={[styles.sectionTitleText, { color: c.foreground }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.sectionSubtitle, { color: c.mutedForeground }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function Badge({
  label,
  tone = 'gold',
}: {
  label: string;
  tone?: 'gold' | 'pink' | 'purple';
}) {
  const c = useColors();
  const bg =
    tone === 'gold' ? c.accentSoft : tone === 'pink' ? c.pinkSoft : c.secondary;
  const fg =
    tone === 'gold'
      ? c.accentForeground
      : tone === 'pink'
        ? c.pinkForeground
        : c.secondaryForeground;
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function LinkChip({ link }: { link: LinkRef }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => openLink(link.url)}
      hitSlop={6}
      style={({ pressed }) => [
        styles.linkChip,
        {
          borderColor: c.input,
          backgroundColor: pressed ? c.secondary : c.muted,
        },
      ]}
    >
      <Text style={[styles.linkChipText, { color: c.primary }]}>
        {link.label}
      </Text>
      <Feather name="arrow-up-right" size={12} color={c.primary} />
    </Pressable>
  );
}

export function CheckBox({ checked }: { checked: boolean }) {
  const c = useColors();
  return (
    <View
      style={[
        styles.checkbox,
        {
          borderColor: checked ? c.success : c.input,
          backgroundColor: checked ? c.success : c.card,
        },
      ]}
    >
      {checked ? <Feather name="check" size={14} color={c.primaryForeground} /> : null}
    </View>
  );
}

/** Circular progress ring with percentage label */
export function ScoreRing({
  percent,
  color,
  track,
  size = 132,
}: {
  percent: number;
  color: string;
  track: string;
  size?: number;
}) {
  const c = useColors();
  const stroke = 9;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(Math.max(percent, 0), 100) / 100);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={track}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.ringCenter]}>
        <Text style={[styles.ringValue, { color: c.foreground }]}>{percent}%</Text>
        <Text style={[styles.ringLabel, { color: c.mutedForeground }]}>ready</Text>
      </View>
    </View>
  );
}

export function ProgressBar({
  percent,
  color,
  track,
}: {
  percent: number;
  color: string;
  track: string;
}) {
  return (
    <View style={[styles.barTrack, { backgroundColor: track }]}>
      <View
        style={[
          styles.barFill,
          { backgroundColor: color, width: `${Math.min(percent, 100)}%` },
        ]}
      />
    </View>
  );
}

export function GhostButton({
  icon,
  label,
  onPress,
  tone = 'default',
  testID,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  tone?: 'default' | 'danger';
  testID?: string;
}) {
  const c = useColors();
  const fg = tone === 'danger' ? c.destructive : c.secondaryForeground;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.ghost,
        {
          borderColor: c.border,
          backgroundColor: c.card,
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
      ]}
    >
      <Feather name={icon} size={16} color={fg} />
      <Text style={[styles.ghostText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function QuickResources({
  items,
}: {
  items: (LinkRef & {
    icon: React.ComponentProps<typeof Feather>['name'];
    caption: string;
  })[];
}) {
  const c = useColors();
  return (
    <View style={styles.resGrid}>
      {items.map((r) => (
        <Pressable
          key={r.url}
          onPress={() => openLink(r.url)}
          style={({ pressed }) => [
            styles.resCard,
            {
              backgroundColor: c.card,
              borderColor: c.border,
              borderRadius: c.radius,
              opacity: pressed ? 0.8 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            },
          ]}
        >
          <View style={[styles.resIcon, { backgroundColor: c.accentSoft }]}>
            <Feather name={r.icon} size={18} color={c.accentForeground} />
          </View>
          <Text style={[styles.resTitle, { color: c.foreground }]}>
            {r.label}
          </Text>
          <Text style={[styles.resCaption, { color: c.mutedForeground }]}>
            {r.caption}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 24,
    elevation: 1,
  },
  sectionTitle: { marginTop: 28, marginBottom: 12, gap: 3 },
  sectionTitleText: { fontFamily: 'Inter_700Bold', fontSize: 19 },
  sectionSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 13.5 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  linkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  linkChipText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: { alignItems: 'center', justifyContent: 'center' },
  ringValue: { fontFamily: 'Inter_600SemiBold', fontSize: 30 },
  ringLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#8d8598',
    marginTop: -2,
  },
  barTrack: { height: 8, borderRadius: 999, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 999 },
  ghost: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  ghostText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  resGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  resCard: {
    width: '48%',
    flexGrow: 1,
    padding: 14,
    borderWidth: 1,
    gap: 6,
  },
  resIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  resTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14.5 },
  resCaption: { fontFamily: 'Inter_400Regular', fontSize: 12.5 },
});
