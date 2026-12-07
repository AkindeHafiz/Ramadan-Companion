import { Feather } from '@expo/vector-icons';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card, haptic } from '@/components/ui';
import { dailyDeedsFor, FRIDAY_DEEDS } from '@/constants/data';
import { fonts } from '@/constants/fonts';
import { dayKey, useApp } from '@/context/AppContext';
import { isRamadanDay, ramadanInfo } from '@/lib/ramadan';
import { LAST_TEN_FROM } from '@/constants/data';
import { useColors } from '@/hooks/useColors';

const RAMADAN_IDS = dailyDeedsFor(true).map((d) => d.id);
const EVERYDAY_IDS = dailyDeedsFor(false).map((d) => d.id);
const FRIDAY_IDS = FRIDAY_DEEDS.map((d) => d.id);
const MIN_DAYS = 7;
const BAR_MAX = 120;

interface DayStat {
  key: string;
  date: Date;
  done: number;
  total: number;
  percent: number;
  isToday: boolean;
  /** Day of Ramadan (1-30) when the dashboard is in Ramadan mode */
  ramadanDay?: number;
}

function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function statFor(
  key: string,
  record: Record<string, boolean> | undefined,
  todayKey: string,
  customIds: string[],
): DayStat {
  const date = parseKey(key);
  const duringRamadan = isRamadanDay(key);
  const daily = [...(duringRamadan ? RAMADAN_IDS : EVERYDAY_IDS), ...customIds];
  const ids = date.getDay() === 5 ? [...daily, ...FRIDAY_IDS] : daily;
  const done = ids.filter(
    (id) =>
      record?.[id] ||
      (!duringRamadan && id === 'qiyam' && record?.taraweeh),
  ).length;
  return {
    key,
    date,
    done,
    total: ids.length,
    percent: Math.round((done / ids.length) * 100),
    isToday: key === todayKey,
  };
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const longLabel = (d: Date) => `${WEEKDAY[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]}`;

/** Daily dashboard: today vs yesterday, a bar for every day, and highlights */
export function DeedDashboard() {
  const c = useColors();
  const { deedHistory, todayKey, customDeeds } = useApp();
  const ramadan = useMemo(() => ramadanInfo(todayKey), [todayKey]);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const days = useMemo<DayStat[]>(() => {
    const customIds = customDeeds.map((d) => d.id);
    if (ramadan.phase === 'during') {
      // Ramadan mode: one bar per day of the month so far
      return ramadan.season.keys
        .filter((k) => k <= todayKey)
        .map((k, i) => ({ ...statFor(k, deedHistory[k], todayKey, customIds), ramadanDay: i + 1 }));
    }
    const today = parseKey(todayKey);
    const keys = Object.keys(deedHistory).filter((k) => k <= todayKey).sort();
    const earliest = keys[0] ? parseKey(keys[0]) : today;
    const start = new Date(today);
    start.setDate(today.getDate() - (MIN_DAYS - 1));
    const from = earliest < start ? earliest : start;
    const list: DayStat[] = [];
    for (const d = new Date(from); d <= today; d.setDate(d.getDate() + 1)) {
      const k = dayKey(d);
      list.push(statFor(k, deedHistory[k], todayKey, customIds));
    }
    return list;
  }, [deedHistory, todayKey, customDeeds, ramadan]);

  const today = days[days.length - 1]!;
  const yesterday = useMemo<DayStat>(() => {
    const prev = days[days.length - 2];
    if (prev) return prev;
    const d = parseKey(todayKey);
    d.setDate(d.getDate() - 1);
    const k = dayKey(d);
    return statFor(k, deedHistory[k], todayKey, customDeeds.map((x) => x.id));
  }, [days, todayKey, deedHistory, customDeeds]);
  const [selectedKey, setSelectedKey] = useState<string>(yesterday.key);
  const selected = days.find((d) => d.key === selectedKey) ?? yesterday;

  useEffect(() => {
    const t = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 50);
    return () => clearTimeout(t);
  }, [days.length]);

  const tracked = days.filter((d) => d.done > 0);
  const best = tracked.reduce<DayStat | null>((b, d) => (!b || d.percent > b.percent ? d : b), null);
  const average = tracked.length
    ? Math.round(tracked.reduce((s, d) => s + d.percent, 0) / tracked.length)
    : 0;
  let streak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i]!;
    if (d.done > 0) streak++;
    else if (!d.isToday) break;
  }

  return (
    <View style={{ gap: 12 }}>
      <CompareCard today={today} other={yesterday} otherLabel="Yesterday" />

      <Card style={{ gap: 14 }}>
        <View style={styles.chartHead}>
          <Text style={[styles.cardTitle, { color: c.foreground }]}>
            {ramadan.phase === 'during' ? `Ramadan ${ramadan.season.hijri}` : 'Every day'}
          </Text>
          <View style={styles.legend}>
            <LegendDot color={c.primary} label="Today" />
            <LegendDot color={c.accent} label="Selected" />
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bars}
        >
          {days.map((d) => {
            const isSel = d.key === selected.key && !d.isToday;
            const fill = d.isToday ? c.primary : isSel ? c.accent : c.heroCoolStart;
            return (
              <Pressable
                key={d.key}
                testID={`day-bar-${d.key}`}
                accessibilityLabel={`${longLabel(d.date)}: ${d.done} of ${d.total} deeds`}
                onPress={() => {
                  haptic();
                  setSelectedKey(d.key);
                }}
                style={styles.barCol}
              >
                <Text style={[styles.barPct, { color: d.done ? c.foreground : c.mutedForeground }]}>
                  {d.done}
                </Text>
                <View style={[styles.barTrack, { backgroundColor: c.muted }]}>
                  <View
                    style={{
                      height: Math.max((d.percent / 100) * BAR_MAX, d.done ? 6 : 0),
                      backgroundColor: fill,
                      borderRadius: 10,
                      opacity: d.isToday || isSel ? 1 : 0.75,
                    }}
                  />
                </View>
                <Text
                  style={[
                    styles.barDay,
                    { color: d.isToday || isSel ? c.foreground : c.mutedForeground },
                  ]}
                >
                  {d.isToday ? 'Today' : d.ramadanDay ? `Day` : WEEKDAY[d.date.getDay()]}
                </Text>
                <Text
                  style={[
                    styles.barDate,
                    {
                      color:
                        d.ramadanDay && d.ramadanDay >= LAST_TEN_FROM ? c.accentForeground : c.mutedForeground,
                    },
                  ]}
                >
                  {d.ramadanDay ?? d.date.getDate()}
                </Text>
                {d.ramadanDay && d.ramadanDay >= LAST_TEN_FROM ? (
                  <View style={[styles.lastTen, { backgroundColor: c.accent }]} />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>

        {selected.key !== today.key ? (
          <CompareRow today={today} other={selected} />
        ) : (
          <Text style={[styles.hint, { color: c.mutedForeground }]}>
            Tap any day to compare it with today.
          </Text>
        )}
      </Card>

      <View style={styles.highlights}>
        <Highlight
          icon="award"
          label="Best day"
          value={best ? `${best.percent}%` : '-'}
          caption={best ? longLabel(best.date) : 'No days yet'}
          bg={c.accentSoft}
          fg={c.accentForeground}
        />
        <Highlight
          icon="bar-chart-2"
          label="Average"
          value={`${average}%`}
          caption={`${tracked.length} day${tracked.length === 1 ? '' : 's'} tracked`}
          bg={c.secondary}
          fg={c.secondaryForeground}
        />
        <Highlight
          icon="zap"
          label="Streak"
          value={String(streak)}
          caption={streak === 1 ? 'day in a row' : 'days in a row'}
          bg={c.successSoft}
          fg={c.successForeground}
        />
      </View>
    </View>
  );
}

function Delta({ diff }: { diff: number }) {
  const c = useColors();
  const up = diff > 0;
  const same = diff === 0;
  const bg = same ? c.muted : up ? c.successSoft : c.pinkSoft;
  const fg = same ? c.mutedForeground : up ? c.successForeground : c.pinkForeground;
  return (
    <View style={[styles.delta, { backgroundColor: bg }]}>
      <Feather name={same ? 'minus' : up ? 'arrow-up-right' : 'arrow-down-right'} size={13} color={fg} />
      <Text style={[styles.deltaText, { color: fg }]}>
        {same ? 'Same' : `${up ? '+' : ''}${diff}`}
      </Text>
    </View>
  );
}

function CompareCard({ today, other, otherLabel }: { today: DayStat; other: DayStat; otherLabel: string }) {
  const c = useColors();
  const diff = today.done - other.done;
  const message =
    today.done === 0 && other.done === 0
      ? 'A fresh start. Tick your first deed to begin.'
      : diff > 0
        ? `${diff} more deed${diff === 1 ? '' : 's'} than yesterday. MashaAllah, keep going.`
        : diff < 0
          ? `${-diff} behind yesterday. There's still time today.`
          : 'Level with yesterday. One more deed puts you ahead.';
  return (
    <View style={[styles.compare, { backgroundColor: c.heroCompleteStart, borderRadius: c.radius }]}>
      <View style={styles.compareCols}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.compareLabel, { color: c.onHeroMuted }]}>TODAY</Text>
          <Text style={[styles.compareValue, { color: c.onHero }]}>
            {today.done}
            <Text style={[styles.compareOf, { color: c.onHeroMuted }]}> / {today.total}</Text>
          </Text>
          <MiniBar percent={today.percent} />
        </View>
        <View style={[styles.vsDivider, { backgroundColor: c.onHero }]} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.compareLabel, { color: c.onHeroMuted }]}>
            {otherLabel.toUpperCase()}
          </Text>
          <Text style={[styles.compareValue, { color: c.onHero }]}>
            {other.done}
            <Text style={[styles.compareOf, { color: c.onHeroMuted }]}> / {other.total}</Text>
          </Text>
          <MiniBar percent={other.percent} />
        </View>
      </View>
      <View style={styles.compareFoot}>
        <Text style={[styles.compareMsg, { color: c.onHero }]}>{message}</Text>
        <Delta diff={diff} />
      </View>
    </View>
  );
}

function MiniBar({ percent }: { percent: number }) {
  const c = useColors();
  return (
    <View style={[styles.miniTrack, { backgroundColor: c.onHero + '22' }]}>
      <View style={[styles.miniFill, { width: `${percent}%`, backgroundColor: c.onHero }]} />
    </View>
  );
}

function CompareRow({ today, other }: { today: DayStat; other: DayStat }) {
  const c = useColors();
  const diff = today.done - other.done;
  return (
    <View style={[styles.compareRow, { backgroundColor: c.muted, borderRadius: 14 }]}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.rowTitle, { color: c.foreground }]}>{longLabel(other.date)}</Text>
        <Text style={[styles.rowSub, { color: c.mutedForeground }]}>
          {other.done} of {other.total} deeds ({other.percent}%) · today {today.done}
        </Text>
      </View>
      <Delta diff={diff} />
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  const c = useColors();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.legendText, { color: c.mutedForeground }]}>{label}</Text>
    </View>
  );
}

function Highlight({
  icon,
  label,
  value,
  caption,
  bg,
  fg,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  value: string;
  caption: string;
  bg: string;
  fg: string;
}) {
  const c = useColors();
  return (
    <Card style={styles.hl}>
      <View style={[styles.hlIcon, { backgroundColor: bg }]}>
        <Feather name={icon} size={14} color={fg} />
      </View>
      <Text style={[styles.hlLabel, { color: c.mutedForeground }]}>{label}</Text>
      <Text style={[styles.hlValue, { color: c.foreground }]}>{value}</Text>
      <Text style={[styles.hlCaption, { color: c.mutedForeground }]} numberOfLines={1}>
        {caption}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  lastTen: { width: 14, height: 3, borderRadius: 2, marginTop: 2 },
  compare: { padding: 18, gap: 16 },
  compareCols: { flexDirection: 'row', alignItems: 'stretch', gap: 16 },
  compareLabel: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.6 },
  compareValue: { fontFamily: fonts.displayBold, fontSize: 38, lineHeight: 50 },
  compareOf: { fontFamily: fonts.bodySemi, fontSize: 16 },
  vsDivider: { width: StyleSheet.hairlineWidth, opacity: 0.3 },
  compareFoot: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  compareMsg: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 13.5, lineHeight: 19 },
  miniTrack: { height: 6, borderRadius: 999, overflow: 'hidden', marginTop: 6 },
  miniFill: { height: '100%', borderRadius: 999 },
  delta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  deltaText: { fontFamily: fonts.bodyBold, fontSize: 12.5 },
  chartHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24 },
  legend: { flexDirection: 'row', gap: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontFamily: fonts.bodyMedium, fontSize: 11.5 },
  bars: { gap: 8, paddingRight: 2, alignItems: 'flex-end' },
  barCol: { width: 38, alignItems: 'center', gap: 5 },
  barPct: { fontFamily: fonts.bodyBold, fontSize: 11 },
  barTrack: {
    width: 26,
    height: BAR_MAX,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barDay: { fontFamily: fonts.bodySemi, fontSize: 10.5 },
  barDate: { fontFamily: fonts.body, fontSize: 10.5, marginTop: -4 },
  hint: { fontFamily: fonts.body, fontSize: 12.5, textAlign: 'center' },
  compareRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowTitle: { fontFamily: fonts.bodySemi, fontSize: 14 },
  rowSub: { fontFamily: fonts.body, fontSize: 12.5 },
  highlights: { flexDirection: 'row', gap: 10 },
  hl: { flex: 1, padding: 12, gap: 2 },
  hlIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  hlLabel: { fontFamily: fonts.bodyMedium, fontSize: 11.5 },
  hlValue: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30 },
  hlCaption: { fontFamily: fonts.body, fontSize: 10.5 },
});
