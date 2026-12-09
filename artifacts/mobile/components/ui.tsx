import { fonts } from '@/constants/fonts';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import React from 'react';
import { useRouter } from 'expo-router';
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
import { Rosette, StarCheck, StarShape } from '@/components/Ornaments';
import { BrandMark } from '@/components/BrandMark';
import { palettes, type PaletteName } from '@/constants/colors';
import { useTheme } from '@/context/ThemeContext';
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
      <View style={styles.sectionRow}>
        <StarShape size={12} fill={c.accent} />
        <Text style={[styles.sectionTitleText, { color: c.foreground }]}>
          {title}
        </Text>
      </View>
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
  return <StarCheck checked={checked} />;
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
          <StarShape size={42} fill={c.accentSoft} stroke={c.accent} strokeWidth={1}>
            <Feather name={r.icon} size={16} color={c.accentForeground} />
          </StarShape>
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
  sectionTitleText: { fontFamily: fonts.display, fontSize: 21, lineHeight: 28 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionSubtitle: { fontFamily: fonts.body, fontSize: 13.5, marginLeft: 20 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  badgeText: { fontFamily: fonts.bodySemi, fontSize: 11 },
  linkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  linkChipText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: { alignItems: 'center', justifyContent: 'center' },
  ringValue: { fontFamily: fonts.display, fontSize: 30, lineHeight: 38 },
  ringLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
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
  ghostText: { fontFamily: fonts.bodySemi, fontSize: 14 },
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
  resTitle: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
  resCaption: { fontFamily: fonts.body, fontSize: 12.5 },
});

/** Screen header: Arabic calligraphic line, eyebrow, title, lead, rosette motif */
export function ScreenHeader({
  arabic,
  eyebrow,
  title,
  lead,
}: {
  arabic: string;
  eyebrow: string;
  title: string;
  lead: string;
}) {
  const c = useColors();
  return (
    <View style={headerStyles.wrap}>
      <Rosette size={230} color={c.accent} opacity={0.22} style={headerStyles.rosette} />
      <View style={headerStyles.topRow}>
        <View style={headerStyles.brandLine}>
          <BrandMark size={28} />
          <Text style={[headerStyles.arabic, { color: c.accent }]}>{arabic}</Text>
        </View>
        <View style={headerStyles.controls}>
          <PaletteSwitch />
          <ThemeToggle />
          <MenuButton />
        </View>
      </View>
      <Text style={[headerStyles.eyebrow, { color: c.accentForeground }]}>
        {eyebrow}
      </Text>
      <Text style={[headerStyles.title, { color: c.foreground }]}>{title}</Text>
      <Text style={[headerStyles.lead, { color: c.mutedForeground }]}>{lead}</Text>
    </View>
  );
}

const headerStyles = StyleSheet.create({
  wrap: { position: 'relative' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  menu: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rosette: { position: 'absolute', top: -70, right: -80 },
  arabic: { fontFamily: fonts.arabic, fontSize: 26, lineHeight: 44, textAlign: 'left' },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 2.2,
    marginBottom: 2,
  },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 42, marginTop: 16 },
  lead: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 22, marginTop: 4, maxWidth: 340 },
});

/** Hamburger button that opens the app menu */
export function MenuButton() {
  const c = useColors();
  const router = useRouter();
  return (
    <Pressable
      testID="open-menu"
      accessibilityRole="button"
      accessibilityLabel="Open menu"
      hitSlop={8}
      onPress={() => {
        haptic();
        router.push('/menu');
      }}
      style={({ pressed }) => [
        headerStyles.menu,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <Feather name="menu" size={19} color={c.foreground} />
    </Pressable>
  );
}

/** Round sun/moon button that switches between light and dark mode */
export function ThemeToggle() {
  const c = useColors();
  const { mode, toggle } = useTheme();
  const dark = mode === 'dark';
  return (
    <Pressable
      testID="theme-toggle"
      accessibilityRole="switch"
      accessibilityState={{ checked: dark }}
      accessibilityLabel={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={() => {
        haptic();
        toggle();
      }}
      hitSlop={8}
      style={({ pressed }) => [
        toggleStyles.track,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <View
        style={[
          toggleStyles.knob,
          { backgroundColor: dark ? 'transparent' : c.accent },
        ]}
      >
        <Feather name="sun" size={15} color={dark ? c.mutedForeground : c.onHero} />
      </View>
      <View
        style={[
          toggleStyles.knob,
          { backgroundColor: dark ? c.primary : 'transparent' },
        ]}
      >
        <Feather name="moon" size={15} color={dark ? c.primaryForeground : c.mutedForeground} />
      </View>
    </Pressable>
  );
}

const toggleStyles = StyleSheet.create({
  swatchBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    overflow: 'hidden',
    flexDirection: 'row',
    flexWrap: 'wrap',
    transform: [{ rotate: '45deg' }],
  },
  track: {
    flexDirection: 'row',
    padding: 4,
    gap: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  knob: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/** Round swatch button that switches between colour schemes */
export function PaletteSwitch() {
  const c = useColors();
  const { palette, setPalette, mode } = useTheme();
  const names = Object.keys(palettes) as PaletteName[];
  const next = names[(names.indexOf(palette) + 1) % names.length] ?? 'pastel';
  const current = palettes[palette][mode];
  return (
    <Pressable
      testID="palette-switch"
      accessibilityRole="button"
      accessibilityLabel={`Colour scheme: ${palettes[palette].label}. Switch to ${palettes[next].label}`}
      onPress={() => {
        haptic();
        setPalette(next);
      }}
      hitSlop={8}
      style={({ pressed }) => [
        toggleStyles.swatchBtn,
        {
          backgroundColor: c.card,
          borderColor: c.border,
          transform: [{ scale: pressed ? 0.95 : 1 }],
        },
      ]}
    >
      <View style={toggleStyles.swatch}>
        <View style={{ width: '50%', height: '50%', backgroundColor: current.heroStart }} />
        <View style={{ width: '50%', height: '50%', backgroundColor: current.heroCoolStart }} />
        <View style={{ width: '50%', height: '50%', backgroundColor: current.heroCompleteStart }} />
        <View style={{ width: '50%', height: '50%', backgroundColor: current.primary }} />
      </View>
    </Pressable>
  );
}
