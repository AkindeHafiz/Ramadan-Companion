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
import { formatCalendarDatePair } from '@/lib/calendar-date';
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
  const datePair = useMemo(() => formatCalendarDatePair(todayKey), [todayKey]);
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
      icon: 'calendar',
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
          title="Home"
          lead="A gentle place to begin today."
        />

        <Card
          style={[
            styles.focusCard,
            {
              backgroundColor: c.heroStart,
              borderColor: c.heroStart,
              shadowColor: c.shadow,
            },
          ]}
        >
          <View pointerEvents="none" style={styles.focusOrbit}>
            <View style={[styles.orbitRing, styles.orbitOuter, { borderColor: c.onHero }]} />
            <View style={[styles.orbitRing, styles.orbitMiddle, { borderColor: c.onHero }]} />
            <View style={[styles.orbitRing, styles.orbitInner, { borderColor: c.onHero }]} />
            <View style={[styles.orbitDot, styles.orbitDotTop, { backgroundColor: c.onHero }]} />
            <View style={[styles.orbitDot, styles.orbitDotRight, { backgroundColor: c.onHero }]} />
            <View style={[styles.orbitDot, styles.orbitDotBottom, { backgroundColor: c.onHero }]} />
          </View>
          <View style={styles.focusContent}>
            <View style={styles.focusTop}>
              <View style={[styles.focusMoon, { backgroundColor: c.onHero }]}>
                <Feather name="moon" size={16} color={c.heroStart} />
              </View>
              <Text
                style={[styles.focusSeason, { color: c.onHeroMuted }]}
                numberOfLines={2}
              >
                {seasonHeadline}
              </Text>
              <Feather name="star" size={16} color={c.onHeroMuted} />
            </View>

            <View style={styles.focusCopy}>
              <Text style={[styles.focusEyebrow, { color: c.onHeroMuted }]}>
                TODAY’S PRACTICE
              </Text>
              <Text style={[styles.focusTitle, { color: c.onHero }]}>
                Make room for one good deed.
              </Text>
              <Text
                style={[styles.focusDescription, { color: c.onHeroMuted }]}
                numberOfLines={3}
              >
                {seasonSub}
              </Text>
            </View>

            <View style={styles.focusProgress}>
              <View style={styles.focusProgressRow}>
                <Text style={[styles.focusProgressLabel, { color: c.onHeroMuted }]}>
                  Today’s progress
                </Text>
                <Text style={[styles.focusProgressValue, { color: c.onHero }]}>
                  {deedsDone} of {allDeeds.length}
                </Text>
              </View>
              <ProgressBar percent={deedsPercent} color={c.onHero} track={c.card} />
            </View>

            <Pressable
              testID="home-primary-action"
              accessibilityRole="button"
              accessibilityLabel="Go to Self-improvement"
              onPress={() => open('/(tabs)/improve')}
              style={({ pressed }) => [
                styles.focusAction,
                {
                  backgroundColor: c.onHero,
                  opacity: pressed ? 0.88 : 1,
                  transform: [{ scale: pressed ? 0.985 : 1 }],
                },
              ]}
            >
              <Text style={[styles.focusActionText, { color: c.heroStart }]}>
                Go to Self-improvement
              </Text>
              <Feather name="arrow-up-right" size={17} color={c.heroStart} />
            </Pressable>
          </View>
        </Card>

        <UsageStreakCard compact />

        <View style={styles.snapshotSection}>
          <View style={styles.snapshotHeading}>
            <Text style={[styles.snapshotHeadingText, { color: c.mutedForeground }]}>
              Your progress, at a glance
            </Text>
            <View style={[styles.snapshotRule, { backgroundColor: c.border }]} />
          </View>
          <View style={styles.datePairRow}>
            <Feather name="calendar" size={12} color={c.mutedForeground} />
            <Text style={[styles.datePairText, { color: c.mutedForeground }]}>
              Hijri (Umm al-Qura): {datePair.hijri} · Gregorian: {datePair.gregorian}
            </Text>
          </View>
        <View style={styles.snapshotRow}>
          <Card style={[styles.snapshotCard, { borderColor: c.border }]}>
            <Feather name="check-circle" size={15} color={c.primary} />
            <Text style={[styles.snapshotValue, { color: c.foreground }]}>{deedsDone}</Text>
            <Text style={[styles.snapshotLabel, { color: c.mutedForeground }]}>Deeds today</Text>
          </Card>
          <Card style={[styles.snapshotCard, { borderColor: c.border }]}>
            <Feather name="book-open" size={15} color={c.accent} />
            <Text style={[styles.snapshotValue, { color: c.foreground }]}>{juzCount}/30</Text>
            <Text style={[styles.snapshotLabel, { color: c.mutedForeground }]}>Qur’an juz’</Text>
          </Card>
          <Card style={[styles.snapshotCard, { borderColor: c.border }]}>
            <Feather name="moon" size={15} color={c.successForeground} />
            <Text style={[styles.snapshotValue, { color: c.foreground }]}>{fastsCount}</Text>
            <Text style={[styles.snapshotLabel, { color: c.mutedForeground }]}>Fasts logged</Text>
          </Card>
        </View>
        </View>

        <SectionTitle
          title="Explore"
          subtitle="More ways to use your companion."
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
  focusCard: {
    position: 'relative',
    overflow: 'hidden',
    marginTop: 14,
    padding: 15,
    borderRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 2,
  },
  focusOrbit: {
    position: 'absolute',
    top: 74,
    right: -54,
    width: 168,
    height: 168,
    opacity: 0.14,
  },
  orbitRing: { position: 'absolute', borderWidth: 1, borderRadius: 999 },
  orbitOuter: { width: 168, height: 168 },
  orbitMiddle: { top: 15, left: 15, width: 138, height: 138 },
  orbitInner: { top: 34, left: 34, width: 100, height: 100 },
  orbitDot: { position: 'absolute', width: 7, height: 7, borderRadius: 4 },
  orbitDotTop: { top: 4, left: 75 },
  orbitDotRight: { right: 20, bottom: 35 },
  orbitDotBottom: { left: 22, bottom: 42 },
  focusContent: { position: 'relative', zIndex: 1 },
  focusTop: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  focusMoon: {
    width: 29,
    height: 29,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusSeason: { flex: 1, fontFamily: fonts.bodySemi, fontSize: 11.5, lineHeight: 16 },
  focusCopy: { marginTop: 16 },
  focusEyebrow: { fontFamily: fonts.bodyBold, fontSize: 9, letterSpacing: 1.5 },
  focusTitle: {
    maxWidth: 280,
    marginTop: 6,
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 30,
    letterSpacing: -0.9,
  },
  focusDescription: {
    maxWidth: 280,
    marginTop: 7,
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  focusProgress: { marginTop: 14, gap: 6 },
  focusProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  focusProgressLabel: { fontFamily: fonts.bodyMedium, fontSize: 10.5 },
  focusProgressValue: { fontFamily: fonts.bodyBold, fontSize: 10.5 },
  focusAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 13,
  },
  focusActionText: { fontFamily: fonts.bodyBold, fontSize: 12.5 },
  snapshotSection: { marginTop: 15 },
  snapshotHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  snapshotHeadingText: { fontFamily: fonts.bodySemi, fontSize: 10.5 },
  snapshotRule: { height: 1, flex: 1 },
  datePairRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 6 },
  datePairText: { flex: 1, fontFamily: fonts.body, fontSize: 11, lineHeight: 15 },
  snapshotRow: { flexDirection: 'row', gap: 9, marginTop: 8 },
  snapshotCard: {
    minWidth: 0,
    flex: 1,
    padding: 10,
    gap: 4,
    borderRadius: 18,
  },
  snapshotValue: { fontFamily: fonts.display, fontSize: 19, lineHeight: 25 },
  snapshotLabel: { fontFamily: fonts.body, fontSize: 10.5 },
  list: { gap: 10 },
  destCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  destIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  destTop: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  destTitle: { fontFamily: fonts.bodySemi, fontSize: 14 },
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
