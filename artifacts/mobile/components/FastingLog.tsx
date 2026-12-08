import { Feather } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, haptic } from '@/components/ui';
import { LAST_TEN_FROM, type FastStatus } from '@/constants/data';
import { fonts } from '@/constants/fonts';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { focusSeason, isRamadanDay, ramadanInfo, seasonRange } from '@/lib/ramadan';

const NEXT: Record<'none' | FastStatus, FastStatus | null> = {
  none: 'fasted',
  fasted: 'missed',
  missed: 'excused',
  excused: null,
};

/** Counts user-marked fasts and make-up entries without determining religious obligations. */
export function useMakeups() {
  const { fastLog, makeupsDone } = useApp();
  const marked = Object.values(fastLog).filter((s) => s !== 'fasted').length;
  return {
    marked,
    logged: Math.min(makeupsDone, marked),
    remaining: Math.max(0, marked - makeupsDone),
  };
}

export function FastingLog() {
  const c = useColors();
  const { fastLog, setFast, todayKey, changeMakeups } = useApp();
  const info = useMemo(() => ramadanInfo(todayKey), [todayKey]);
  const season = focusSeason(info);
  const { marked, logged, remaining } = useMakeups();

  const tone = (s: FastStatus | undefined) =>
    s === 'fasted'
      ? { bg: c.success, fg: c.card, border: c.success }
      : s === 'missed'
        ? { bg: c.pinkSoft, fg: c.pinkForeground, border: c.pink }
        : s === 'excused'
          ? { bg: c.accentSoft, fg: c.accentForeground, border: c.accent }
          : { bg: c.muted, fg: c.mutedForeground, border: c.border };

  const kept = season ? season.keys.filter((k) => fastLog[k] === 'fasted').length : 0;
  const todayStatus = fastLog[todayKey];
  const weekday = new Date().getDay();
  const sunnahDay = weekday === 1 || weekday === 4;
  const year = todayKey.slice(0, 4);
  const voluntaryThisYear = Object.entries(fastLog).filter(
    ([k, s]) => s === 'fasted' && k.startsWith(year) && !isRamadanDay(k),
  ).length;
  const fastedToday = todayStatus === 'fasted';

  return (
    <View style={{ gap: 12 }}>
      {info.phase === 'during' ? (
        <Card style={{ gap: 10 }}>
          <Text style={[styles.title, { color: c.foreground }]}>Today's fast</Text>
          <View style={styles.row}>
            {(['fasted', 'missed', 'excused'] as FastStatus[]).map((s) => {
              const active = todayStatus === s;
              const t = tone(s);
              return (
                <Pressable
                  key={s}
                  testID={`fast-today-${s}`}
                  onPress={() => {
                    haptic(s === 'fasted' ? 'success' : 'light');
                    setFast(todayKey, active ? null : s);
                  }}
                  style={({ pressed }) => [
                    styles.choice,
                    {
                      backgroundColor: active ? t.bg : c.card,
                      borderColor: active ? t.border : c.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.choiceText, { color: active ? t.fg : c.foreground }]}>
                    {s === 'fasted' ? 'Fasted' : s === 'missed' ? 'Missed' : 'Excused'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Card>
      ) : (
        <Card style={{ gap: 12 }}>
          <View style={styles.head}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.title, { color: c.foreground }]}>Voluntary fasting</Text>
              <Text style={[styles.caption, { color: c.mutedForeground }]}>
                {sunnahDay
                  ? `It's ${weekday === 1 ? 'Monday' : 'Thursday'}, when the Prophet ﷺ would try to fast.`
                  : 'The Prophet ﷺ would try to fast on Mondays and Thursdays.'}
              </Text>
              <Pressable
                testID="fasting-source-tirmidhi-745"
                accessibilityRole="link"
                accessibilityLabel="Jami at-Tirmidhi 745"
                accessibilityHint="Opens the cited hadith."
                onPress={() => {
                  void Linking.openURL('https://sunnah.com/tirmidhi:745').catch(() =>
                    Alert.alert('Unable to open source', 'Check your connection and try again.'),
                  );
                }}
              >
                <Text style={[styles.source, { color: c.mutedForeground }]}>
                  Jamiʿ at-Tirmidhi 745
                </Text>
              </Pressable>
            </View>
            <Text style={[styles.kept, { color: c.successForeground }]}>
              {voluntaryThisYear} in {year}
            </Text>
          </View>
          <Pressable
            testID="fast-today-voluntary"
            accessibilityRole="checkbox"
            accessibilityState={{ checked: fastedToday }}
            onPress={() => {
              haptic(fastedToday ? 'light' : 'success');
              setFast(todayKey, fastedToday ? null : 'fasted');
            }}
            style={({ pressed }) => [
              styles.choice,
              {
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 8,
                backgroundColor: fastedToday ? c.success : c.card,
                borderColor: fastedToday ? c.success : c.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Feather name={fastedToday ? 'check' : 'sunrise'} size={15} color={fastedToday ? c.card : c.foreground} />
            <Text style={[styles.choiceText, { color: fastedToday ? c.card : c.foreground }]}>
              {fastedToday ? 'Fasting today' : "I'm fasting today"}
            </Text>
          </Pressable>
        </Card>
      )}

      {season ? (
        <Card style={{ gap: 12 }}>
          <View style={styles.head}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.title, { color: c.foreground }]}>
                Ramadan {season.hijri}
              </Text>
              <Text style={[styles.caption, { color: c.mutedForeground }]}>
                {seasonRange(season)}. Tap a day to change it.
              </Text>
            </View>
            <Text style={[styles.kept, { color: c.successForeground }]}>{kept} kept</Text>
          </View>
          <View style={styles.grid}>
            {season.keys.map((k, i) => {
              const future = k > todayKey;
              const status = fastLog[k];
              const t = tone(status);
              const lastTen = i + 1 >= LAST_TEN_FROM;
              return (
                <Pressable
                  key={k}
                  testID={`fast-day-${i + 1}`}
                  disabled={future}
                  accessibilityLabel={`Day ${i + 1}: ${status ?? 'not logged'}`}
                  onPress={() => {
                    haptic();
                    setFast(k, NEXT[status ?? 'none']);
                  }}
                  style={({ pressed }) => [
                    styles.cell,
                    {
                      backgroundColor: t.bg,
                      borderColor: k === todayKey ? c.primary : lastTen ? c.accent : t.border,
                      borderWidth: k === todayKey ? 2 : 1,
                      opacity: future ? 0.4 : pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.cellText, { color: t.fg }]}>{i + 1}</Text>
                  {lastTen ? (
                    <View style={[styles.dot, { backgroundColor: status ? t.fg : c.accent }]} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
          <View style={styles.legend}>
            <Legend color={c.success} label="Fasted" />
            <Legend color={c.pink} label="Missed" />
            <Legend color={c.accent} label="Excused" />
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: c.accent }]} />
              <Text style={[styles.legendText, { color: c.mutedForeground }]}>Last ten nights</Text>
            </View>
          </View>
        </Card>
      ) : null}

      <Card style={[styles.makeups, { backgroundColor: c.warmSurface, borderColor: c.accentSoft }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.title, { color: c.accentForeground }]}>
            Make-up fast log
          </Text>
          <Text style={[styles.caption, { color: c.accentForeground }]}>
            {marked} days marked missed or excused · {logged} make-up fasts logged
          </Text>
          <Text style={[styles.caption, { color: c.accentForeground }]}>
            Use guidance you trust to decide which make-up fasts apply.
          </Text>
        </View>
        <View style={styles.stepper}>
          <Pressable
            testID="makeup-minus"
            accessibilityLabel="Remove a completed make-up fast from the log"
            disabled={logged === 0}
            onPress={() => {
              haptic();
              changeMakeups(-1);
            }}
            style={[styles.stepBtn, { borderColor: c.accent, opacity: logged === 0 ? 0.4 : 1 }]}
          >
            <Feather name="minus" size={15} color={c.accentForeground} />
          </Pressable>
          <Pressable
            testID="makeup-plus"
            accessibilityLabel="Log a completed make-up fast"
            disabled={remaining === 0}
            onPress={() => {
              haptic('success');
              changeMakeups(1);
            }}
            style={[
              styles.stepBtn,
              { borderColor: c.accent, backgroundColor: c.accent, opacity: remaining === 0 ? 0.4 : 1 },
            ]}
          >
            <Feather name="plus" size={15} color={c.card} />
          </Pressable>
        </View>
      </Card>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  const c = useColors();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={[styles.legendText, { color: c.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: fonts.bodySemi, fontSize: 15.5 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  source: { fontFamily: fonts.bodySemi, fontSize: 12, textDecorationLine: 'underline' },
  kept: { fontFamily: fonts.bodyBold, fontSize: 13 },
  row: { flexDirection: 'row', gap: 8 },
  choice: { flex: 1, paddingVertical: 11, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  choiceText: { fontFamily: fonts.bodySemi, fontSize: 13.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '15%',
    flexGrow: 1,
    aspectRatio: 1.25,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontFamily: fonts.body, fontSize: 11.5 },
  makeups: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepper: { flexDirection: 'row', gap: 8 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
