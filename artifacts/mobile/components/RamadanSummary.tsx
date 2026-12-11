import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { CrescentIcon } from '@/components/Ornaments';
import { haptic, ProgressBar } from '@/components/ui';
import { itemsForGender } from '@/constants/data';
import { fonts } from '@/constants/fonts';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { focusSeason, ramadanInfo, seasonMode } from '@/lib/ramadan';

/** One-page recap of the current or most recent Ramadan, with a Share button */
export function RamadanSummary() {
  const c = useColors();
  const { fastLog, deedHistory, quranJuz, khatms, todayKey, gender, readiness } =
    useApp();
  const info = useMemo(() => ramadanInfo(todayKey), [todayKey]);
  const readinessItems = useMemo(
    () => (gender ? itemsForGender(gender) : []),
    [gender],
  );
  const readinessDone = readinessItems.filter((item) => readiness[item.id]).length;
  const season = focusSeason(info);

  const stats = useMemo(() => {
    if (!season) return null;
    const keys = season.keys.filter((k) => k <= todayKey);
    const fasts = keys.filter((k) => fastLog[k] === 'fasted').length;
    const perDay = keys.map((k) => Object.values(deedHistory[k] ?? {}).filter(Boolean).length);
    const deeds = perDay.reduce((a, b) => a + b, 0);
    let best = 0;
    let run = 0;
    for (const n of perDay) {
      run = n > 0 ? run + 1 : 0;
      best = Math.max(best, run);
    }
    const juz = Object.values(quranJuz).filter(Boolean).length;
    return { fasts, days: keys.length, deeds, best, juz };
  }, [season, fastLog, deedHistory, quranJuz, todayKey]);

  if (info.phase === 'before' && seasonMode(info) === 'preparing') {
    return (
      <PreparationScorecard
        hijriYear={info.next.hijri}
        daysUntil={info.daysUntil}
        completed={readinessDone}
        total={readinessItems.length}
      />
    );
  }

  if (!season || !stats) return null;

  const during = info.phase === 'during';
  const heading = during ? `Your Ramadan so far` : `Ramadan ${season.hijri} in review`;
  const quranText = `${khatms} khatm${khatms === 1 ? '' : 's'}${stats.juz ? ` + ${stats.juz} juz'` : ''}`;

  const items: { label: string; value: string }[] = [
    { label: 'Fasts kept', value: `${stats.fasts}/${stats.days}` },
    { label: 'Deeds done', value: String(stats.deeds) },
    { label: 'Best streak', value: `${stats.best} day${stats.best === 1 ? '' : 's'}` },
    { label: "Qur'an", value: quranText },
  ];

  const onShare = async () => {
    haptic();
    const message = [
      `${heading} (Ramadan Companion)`,
      ...items.map((i) => `${i.label}: ${i.value}`),
      'May Allah accept it from us.',
    ].join('\n');
    try {
      await Share.share({ message });
    } catch {
      if (Platform.OS === 'web' && typeof window !== 'undefined') window.alert(message);
    }
  };

  return (
    <LinearGradient
      colors={[c.heroCoolStart, c.heroCoolEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, { borderRadius: c.radius }]}
    >
      <View style={styles.head}>
        <CrescentIcon size={26} color={c.onHero} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: c.onHero }]}>{heading}</Text>
          {!during ? (
            <Text style={[styles.caption, { color: c.onHeroMuted }]}>
              Your next Ramadan summary starts on day 1.
            </Text>
          ) : null}
        </View>
      </View>
      <View style={styles.grid}>
        {items.map((i) => (
          <View key={i.label} style={[styles.stat, { backgroundColor: c.onHero + '14' }]}>
            <Text style={[styles.value, { color: c.onHero }]}>{i.value}</Text>
            <Text style={[styles.label, { color: c.onHeroMuted }]}>{i.label}</Text>
          </View>
        ))}
      </View>
      <Pressable
        testID="share-summary"
        onPress={onShare}
        style={({ pressed }) => [
          styles.share,
          { backgroundColor: c.onHero, borderRadius: c.radius, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Feather name="share-2" size={15} color={c.heroCoolStart} />
        <Text style={[styles.shareText, { color: c.heroCoolStart }]}>Share summary</Text>
      </Pressable>
    </LinearGradient>
  );
}

function PreparationScorecard({
  hijriYear,
  daysUntil,
  completed,
  total,
}: {
  hijriYear: number;
  daysUntil: number;
  completed: number;
  total: number;
}) {
  const c = useColors();
  const router = useRouter();
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <LinearGradient
      colors={[c.heroCoolStart, c.heroCoolEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, { borderRadius: c.radius }]}
    >
      <View style={styles.head}>
        <CrescentIcon size={26} color={c.onHero} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: c.onHero }]}>
            Preparing for Ramadan {hijriYear}
          </Text>
          <Text style={[styles.caption, { color: c.onHeroMuted }]}>
            {daysUntil} day{daysUntil === 1 ? '' : 's'} until Ramadan
          </Text>
        </View>
      </View>

      {total > 0 ? (
        <>
          <View style={styles.prepProgressRow}>
            <Text style={[styles.prepProgressLabel, { color: c.onHeroMuted }]}>
              Preparation steps
            </Text>
            <Text style={[styles.prepProgressValue, { color: c.onHero }]}>
              {completed}/{total}
            </Text>
          </View>
          <ProgressBar
            percent={percent}
            color={c.onHero}
            track={`${c.onHero}40`}
          />
          <Text style={[styles.caption, { color: c.onHeroMuted }]}>
            {completed === total
              ? 'Your preparation checklist is complete. Keep the habits that help you.'
              : `${percent}% complete. Take one practical step at a time.`}
          </Text>
        </>
      ) : (
        <Text style={[styles.caption, { color: c.onHeroMuted }]}>
          Choose a pathway to start tracking your preparation steps.
        </Text>
      )}

      <Pressable
        testID="open-preparation-checklist"
        accessibilityRole="button"
        onPress={() => {
          haptic();
          router.push('/home');
        }}
        style={({ pressed }) => [
          styles.share,
          {
            backgroundColor: c.onHero,
            borderRadius: c.radius,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Feather name="arrow-up-right" size={15} color={c.heroCoolStart} />
        <Text style={[styles.shareText, { color: c.heroCoolStart }]}>
          {total > 0 ? 'Open preparation checklist' : 'Choose your pathway'}
        </Text>
      </Pressable>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: fonts.display, fontSize: 19, lineHeight: 26 },
  caption: { fontFamily: fonts.body, fontSize: 12.5 },
  prepProgressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  prepProgressLabel: { fontFamily: fonts.bodyMedium, fontSize: 13 },
  prepProgressValue: { fontFamily: fonts.display, fontSize: 21, lineHeight: 27 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { width: '47%', flexGrow: 1, padding: 12, borderRadius: 14, gap: 2 },
  value: { fontFamily: fonts.display, fontSize: 19, lineHeight: 26 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12 },
  share: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  shareText: { fontFamily: fonts.bodySemi, fontSize: 14 },
});
