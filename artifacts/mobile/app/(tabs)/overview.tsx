import { Feather } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Backdrop,
  Card,
  ProgressBar,
  ScreenHeader,
  SectionTitle,
  haptic,
} from '@/components/ui';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { dailyDeedsFor, FRIDAY_DEEDS, itemsForGender } from '@/constants/data';
import { fonts } from '@/constants/fonts';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { ramadanInfo, seasonMode, shortDate } from '@/lib/ramadan';
import { UsageStreakCard } from '@/components/UsageStreakCard';

type Destination = {
  href: Href;
  icon: React.ComponentProps<typeof Feather>['name'];
  title: string;
  caption: string;
  meta?: string;
  accent?: 'primary' | 'warm' | 'success';
  testID: string;
};

export default function OverviewScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // The native tab container already clears the status bar; only web needs an
  // explicit top inset on this screen.
  const topPad = Platform.OS === 'web' ? 67 : 0;
  const tabBarHeight = Platform.OS === 'web' ? 84 : insets.bottom + 56;

  const {
    todayKey,
    deeds,
    customDeeds,
    gender,
    readiness,
    quranJuz,
    fastLog,
  } = useApp();

  const ramadan = useMemo(() => ramadanInfo(todayKey), [todayKey]);
  const mode = seasonMode(ramadan);
  const daily = useMemo(() => dailyDeedsFor(mode === 'ramadan'), [mode]);
  const isFriday = new Date().getDay() === 5;
  const allDeeds = [...daily, ...customDeeds, ...(isFriday ? FRIDAY_DEEDS : [])];
  const visibleDeeds =
    mode !== 'ramadan' && deeds.taraweeh && !deeds.qiyam
      ? { ...deeds, qiyam: true }
      : deeds;
  const deedsDone = allDeeds.filter((d) => visibleDeeds[d.id]).length;
  const deedsPercent = allDeeds.length
    ? Math.round((deedsDone / allDeeds.length) * 100)
    : 0;

  const readinessItems = useMemo(
    () => (gender ? itemsForGender(gender) : []),
    [gender],
  );
  const readinessDone = readinessItems.filter((i) => readiness[i.id]).length;
  const juzCount = Object.values(quranJuz).filter(Boolean).length;
  const fastsCount = Object.values(fastLog).filter((s) => s === 'fasted').length;

  const seasonHeadline =
    ramadan.phase === 'during'
      ? `Ramadan · Day ${ramadan.day} of 30`
      : mode === 'preparing'
        ? `${ramadan.daysUntil} days until Ramadan`
        : `Next Ramadan around ${shortDate(ramadan.next.start)} ${ramadan.next.start.getFullYear()}`;

  const seasonSub =
    ramadan.phase === 'during'
      ? 'Stay steady in prayer, Qur’an, fasting and reflection.'
      : mode === 'preparing'
        ? 'Prepare your heart, home and schedule while building daily habits.'
        : 'Keep your worship, Qur’an and voluntary fasts steady all year round.';

  const destinations: Destination[] = [
    {
      href: '/(tabs)/home',
      icon: 'moon',
      title: 'Ramadan Readiness',
      caption: 'Preparation checklist, reflections and tips',
      meta: gender
        ? `${readinessDone}/${readinessItems.length} steps`
        : 'Choose checklist',
      accent: 'warm',
      testID: 'home-nav-ramadan',
    },
    {
      href: '/(tabs)/improve',
      icon: 'sun',
      title: 'Self-improvement',
      caption: 'Daily worship habits, Qur’an reading and fasting log',
      meta: `${deedsDone}/${allDeeds.length} today`,
      accent: 'primary',
      testID: 'home-nav-improve',
    },
    {
      href: '/dashboard',
      icon: 'bar-chart-2',
      title: 'Dashboard',
      caption: 'Compare your days and view your Ramadan summary',
      accent: 'success',
      testID: 'home-nav-dashboard',
    },
    {
      href: '/invite',
      icon: 'gift',
      title: 'Invite a friend',
      caption: 'Share Ramadan Companion and earn the Spreading Goodness badge',
      accent: 'warm',
      testID: 'home-nav-invite',
    },
    {
      href: '/profile',
      icon: 'user',
      title: 'Profile',
      caption: 'Your account details, milestones and checklist preference',
      accent: 'primary',
      testID: 'home-nav-profile',
    },
    {
      href: '/settings',
      icon: 'bell',
      title: 'Reminders & backup',
      caption: 'Practice notifications and saved data',
      accent: 'success',
      testID: 'home-nav-settings',
    },
  ];

  const open = (href: Href) => {
    haptic();
    router.push(href);
  };

  return (
    <Backdrop>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: tabBarHeight + 32,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          arabic="رَفِيقُ رَمَضَان"
          eyebrow="RAMADAN COMPANION"
          title="Home"
          lead="Your starting point for daily worship, Ramadan preparation and progress."
        />

        <Card style={[styles.banner, { backgroundColor: c.heroStart, borderColor: c.heroStart }]}>
          <View style={styles.bannerTop}>
            <View style={[styles.bannerBadge, { backgroundColor: c.onHero }]}>
              <Feather name="moon" size={14} color={c.heroStart} />
            </View>
            <Text style={[styles.bannerKicker, { color: c.onHeroMuted }]}>
              {mode === 'ramadan' ? 'RAMADAN' : mode === 'preparing' ? 'PREPARATION' : 'YEAR-ROUND'}
            </Text>
          </View>
          <Text style={[styles.bannerTitle, { color: c.onHero }]}>{seasonHeadline}</Text>
          <Text style={[styles.bannerSub, { color: c.onHeroMuted }]}>{seasonSub}</Text>
          <View style={{ marginTop: 12 }}>
            <View style={styles.progressRow}>
              <Text style={[styles.progressLabel, { color: c.onHero }]}>Today’s practice</Text>
              <Text style={[styles.progressLabel, { color: c.onHero }]}>{deedsPercent}%</Text>
            </View>
            <ProgressBar percent={deedsPercent} color={c.onHero} track={c.card} />
          </View>
        </Card>

        <UsageStreakCard />

        <View style={styles.snapshotRow}>
          <Card style={styles.snapshotCard}>
            <Feather name="check-circle" size={15} color={c.primary} />
            <Text style={[styles.snapshotValue, { color: c.foreground }]}>{deedsDone}</Text>
            <Text style={[styles.snapshotLabel, { color: c.mutedForeground }]}>Deeds today</Text>
          </Card>
          <Card style={styles.snapshotCard}>
            <Feather name="book-open" size={15} color={c.accent} />
            <Text style={[styles.snapshotValue, { color: c.foreground }]}>{juzCount}/30</Text>
            <Text style={[styles.snapshotLabel, { color: c.mutedForeground }]}>Qur’an juz’</Text>
          </Card>
          <Card style={styles.snapshotCard}>
            <Feather name="moon" size={15} color={c.successForeground} />
            <Text style={[styles.snapshotValue, { color: c.foreground }]}>{fastsCount}</Text>
            <Text style={[styles.snapshotLabel, { color: c.mutedForeground }]}>Fasts logged</Text>
          </Card>
        </View>

        <SectionTitle
          title="Explore"
          subtitle="Jump straight to any part of your companion."
        />

        <View style={styles.list}>
          {destinations.map((item) => {
            const bg =
              item.accent === 'warm'
                ? c.accentSoft
                : item.accent === 'success'
                  ? c.successSoft
                  : c.secondary;
            const fg =
              item.accent === 'warm'
                ? c.accentForeground
                : item.accent === 'success'
                  ? c.successForeground
                  : c.secondaryForeground;
            return (
              <Pressable
                key={item.testID}
                testID={item.testID}
                accessibilityRole="button"
                onPress={() => open(item.href)}
                style={({ pressed }) => [
                  styles.destCard,
                  {
                    backgroundColor: c.card,
                    borderColor: c.border,
                    opacity: pressed ? 0.85 : 1,
                    transform: [{ scale: pressed ? 0.99 : 1 }],
                  },
                ]}
              >
                <View style={[styles.destIcon, { backgroundColor: bg }]}>
                  <Feather name={item.icon} size={18} color={fg} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.destTop}>
                    <Text style={[styles.destTitle, { color: c.foreground }]}>{item.title}</Text>
                    {item.meta ? (
                      <Text style={[styles.destMeta, { color: fg, backgroundColor: bg }]}>
                        {item.meta}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={[styles.destCaption, { color: c.mutedForeground }]}>
                    {item.caption}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={c.mutedForeground} />
              </Pressable>
            );
          })}
        </View>
      </KeyboardAwareScrollViewCompat>
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  banner: { marginTop: 14, padding: 18 },
  bannerTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  bannerBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerKicker: { fontFamily: fonts.bodyBold, fontSize: 10.5, letterSpacing: 1.6 },
  bannerTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
  bannerSub: { fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20, marginTop: 4 },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: { fontFamily: fonts.bodySemi, fontSize: 12 },
  snapshotRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  snapshotCard: { flex: 1, padding: 12, gap: 4 },
  snapshotValue: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26 },
  snapshotLabel: { fontFamily: fonts.body, fontSize: 11.5 },
  list: { gap: 10 },
  destCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  destIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  destTop: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  destTitle: { fontFamily: fonts.bodySemi, fontSize: 15 },
  destMeta: {
    fontFamily: fonts.bodySemi,
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  destCaption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
});
