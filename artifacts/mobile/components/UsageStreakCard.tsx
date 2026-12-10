import { Feather } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card, ProgressBar } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { getUsageStreak } from '@/lib/usage-streak';

export function UsageStreakCard({ compact = false }: { compact?: boolean }) {
  const c = useColors();
  const { usageDays, todayKey } = useApp();
  const streak = useMemo(
    () => getUsageStreak(usageDays, todayKey),
    [usageDays, todayKey],
  );
  const progress = streak.nextLevel
    ? Math.min(100, (streak.currentStreak / streak.nextLevel.days) * 100)
    : 100;
  const activityMessage = streak.activeToday
    ? 'Your check-in is saved for today. Come back tomorrow to keep it going.'
    : streak.currentStreak > 0
      ? 'Make one small update today to keep your streak going.'
      : 'Mark a deed, checklist item or reading to start your streak.';

  return (
    <View testID="usage-streak-card">
      <Card
        style={[
          styles.card,
          compact && styles.compactCard,
          { backgroundColor: c.warmSurface, borderColor: c.accentSoft },
        ]}
      >
        {compact ? (
          <>
            <View style={styles.top}>
              <View style={[styles.icon, styles.compactIcon, { backgroundColor: c.accentSoft }]}>
                <Feather name="zap" size={18} color={c.accentForeground} />
              </View>
              <View style={styles.summary}>
                <Text style={[styles.eyebrow, { color: c.accentForeground }]}>
                  USAGE STREAK
                </Text>
                <Text style={[styles.compactCount, { color: c.foreground }]}>
                  {streak.currentStreak > 0
                    ? `${streak.currentStreak} day${streak.currentStreak === 1 ? '' : 's'} in a row`
                    : 'Start with today'}
                </Text>
              </View>
              <View
                testID="usage-streak-badge"
                style={[styles.badge, { backgroundColor: c.secondary }]}
              >
                <Feather
                  name={streak.earnedLevel ? 'award' : 'lock'}
                  size={14}
                  color={c.secondaryForeground}
                />
                <Text
                  style={[styles.badgeText, { color: c.secondaryForeground }]}
                  numberOfLines={1}
                >
                  {streak.earnedLevel?.badge ?? 'No badge yet'}
                </Text>
              </View>
            </View>
            {streak.earnedLevel ? (
              <Text style={[styles.compactLevel, { color: c.foreground }]}>
                {streak.earnedLevel.name}
              </Text>
            ) : null}
            <Text
              style={[styles.message, styles.compactMessage, { color: c.mutedForeground }]}
              numberOfLines={2}
            >
              {activityMessage}
            </Text>
            <View style={[styles.next, styles.compactNext]}>
              <View style={styles.nextLabelRow}>
                <Text style={[styles.nextLabel, { color: c.mutedForeground }]}>
                  {streak.nextLevel
                    ? `Next badge: ${streak.nextLevel.badge}`
                    : 'Every streak badge unlocked'}
                </Text>
                {streak.nextLevel ? (
                  <Text style={[styles.days, { color: c.foreground }]}>
                    {streak.currentStreak}/{streak.nextLevel.days} days
                  </Text>
                ) : null}
              </View>
              <ProgressBar percent={progress} color={c.accent} track={c.accentSoft} />
              {streak.bestStreak > streak.currentStreak ? (
                <Text style={[styles.best, { color: c.mutedForeground }]}>
                  Best streak: {streak.bestStreak} days
                </Text>
              ) : null}
            </View>
          </>
        ) : (
          <>
            <View style={styles.top}>
              <View style={[styles.icon, { backgroundColor: c.accentSoft }]}>
                <Feather name="zap" size={18} color={c.accentForeground} />
              </View>
              <View style={styles.summary}>
                <Text style={[styles.eyebrow, { color: c.accentForeground }]}>
                  USAGE STREAK
                </Text>
                <Text style={[styles.count, { color: c.foreground }]}>
                  {streak.currentStreak > 0
                    ? `${streak.currentStreak} day${streak.currentStreak === 1 ? '' : 's'} in a row`
                    : 'Start your streak'}
                </Text>
              </View>
              <View
                testID="usage-streak-badge"
                style={[styles.badge, { backgroundColor: c.secondary }]}
              >
                <Feather
                  name={streak.earnedLevel ? 'award' : 'lock'}
                  size={14}
                  color={c.secondaryForeground}
                />
                <Text style={[styles.badgeText, { color: c.secondaryForeground }]}>
                  {streak.earnedLevel?.badge ?? 'No badge yet'}
                </Text>
              </View>
            </View>

            <Text style={[styles.level, { color: c.foreground }]}>
              {streak.earnedLevel
                ? streak.earnedLevel.name
                : 'Your first badge unlocks at one active day.'}
            </Text>
            <Text style={[styles.message, { color: c.mutedForeground }]}>
              {activityMessage}
            </Text>

            <View style={styles.next}>
              <View style={styles.nextLabelRow}>
                <Text style={[styles.nextLabel, { color: c.mutedForeground }]}>
                  {streak.nextLevel
                    ? `Next badge: ${streak.nextLevel.badge}`
                    : 'Every streak badge unlocked'}
                </Text>
                {streak.nextLevel ? (
                  <Text style={[styles.days, { color: c.foreground }]}>
                    {streak.currentStreak}/{streak.nextLevel.days} days
                  </Text>
                ) : null}
              </View>
              <ProgressBar percent={progress} color={c.accent} track={c.accentSoft} />
              {streak.bestStreak > streak.currentStreak ? (
                <Text style={[styles.best, { color: c.mutedForeground }]}>
                  Best streak: {streak.bestStreak} days
                </Text>
              ) : null}
            </View>
          </>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10, marginTop: 14 },
  compactCard: { gap: 6, marginTop: 11, padding: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summary: { flex: 1, gap: 2 },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 9.5, letterSpacing: 1.2 },
  count: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24 },
  compactIcon: { width: 34, height: 34, borderRadius: 12 },
  compactCount: { fontFamily: fonts.display, fontSize: 14, lineHeight: 18 },
  compactLevel: { fontFamily: fonts.bodySemi, fontSize: 11, marginTop: -4 },
  compactMessage: { fontSize: 11, lineHeight: 15 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 145,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 999,
  },
  badgeText: { fontFamily: fonts.bodySemi, fontSize: 10.5, flexShrink: 1 },
  level: { fontFamily: fonts.bodySemi, fontSize: 13 },
  message: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  next: { gap: 7, marginTop: 2 },
  compactNext: { gap: 5, marginTop: 0 },
  nextLabelRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  nextLabel: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 11.5 },
  days: { fontFamily: fonts.bodySemi, fontSize: 11.5 },
  best: { fontFamily: fonts.body, fontSize: 11 },
});
