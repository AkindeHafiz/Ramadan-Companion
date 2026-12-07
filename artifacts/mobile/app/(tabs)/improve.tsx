import { fonts } from '@/constants/fonts';
import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DeedDashboard } from '@/components/DeedDashboard';
import {
  Backdrop,
  Card,
  CheckBox,
  GhostButton,
  ScreenHeader,
  LinkChip,
  ProgressBar,
  QuickResources,
  SectionTitle,
  haptic,
} from '@/components/ui';
import {
  DAILY_DEEDS,
  FRIDAY_DEEDS,
  QUICK_RESOURCES,
  type Deed,
} from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const ALL_DEEDS = [...DAILY_DEEDS, ...FRIDAY_DEEDS];

export default function ImproveScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'web' ? 84 : insets.bottom + 56;
  const { deeds, toggleDeed, resetDeeds } = useApp();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const done = ALL_DEEDS.filter((d) => deeds[d.id]).length;
  const total = ALL_DEEDS.length;
  const percent = Math.round((done / total) * 100);
  const isFriday = new Date().getDay() === 5;

  const onReset = () => {
    const run = () => {
      haptic();
      resetDeeds();
    };
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm("Reset today's activities?"))
        run();
      return;
    }
    Alert.alert("Reset today's activities?", 'Ticks for previous days are kept.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: run },
    ]);
  };

  const stats: {
    label: string;
    value: string;
    icon: React.ComponentProps<typeof Feather>['name'];
    bg: string;
    fg: string;
  }[] = [
    {
      label: 'Improvements Tracked',
      value: String(done),
      icon: 'check-circle',
      bg: c.heroCoolStart,
      fg: c.onHero,
    },
    {
      label: 'Progress',
      value: `${percent}%`,
      icon: 'trending-up',
      bg: c.heroCompleteStart,
      fg: c.onHero,
    },
    {
      label: 'Still Working On',
      value: String(total - done),
      icon: 'target',
      bg: c.heroStart,
      fg: c.onHero,
    },
  ];

  return (
    <Backdrop>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingBottom: tabBarHeight + 32,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          arabic="مُحَاسَبَةُ النَّفْس"
          eyebrow="DAILY MUHASABAH"
          title="Self-Improvement"
          lead="Reflect on your day and tick off each deed you completed."
        />

        <View style={styles.stats}>
          {stats.map((s) => (
            <Card key={s.label} style={[styles.stat, { backgroundColor: s.bg, borderColor: s.bg }]}>
              <View style={[styles.statIcon, { backgroundColor: c.onHero }]}>
                <Feather name={s.icon} size={15} color={s.bg} />
              </View>
              <Text style={[styles.statValue, { color: s.fg }]}>
                {s.value}
              </Text>
              <Text style={[styles.statLabel, { color: c.onHeroMuted }]}>
                {s.label}
              </Text>
            </Card>
          ))}
        </View>
        <View style={{ marginTop: 14 }}>
          <ProgressBar percent={percent} color={c.primary} track={c.secondary} />
        </View>

        <SectionTitle
          title="Daily Required Activities"
          subtitle={`${DAILY_DEEDS.filter((d) => deeds[d.id]).length} of ${DAILY_DEEDS.length} today`}
        />
        <DeedList list={DAILY_DEEDS} deeds={deeds} onToggle={toggleDeed} />

        <SectionTitle
          title="Friday-Specific Tasks"
          subtitle={isFriday ? "It's Jumu'ah today" : 'For Fridays'}
        />
        <DeedList list={FRIDAY_DEEDS} deeds={deeds} onToggle={toggleDeed} />

        <SectionTitle
          title="Daily Dashboard"
          subtitle="Compare today with yesterday and every other day."
        />
        <DeedDashboard />

        <SectionTitle title="Quick Resources" />
        <QuickResources items={QUICK_RESOURCES} />

        <View style={{ flexDirection: 'row', marginTop: 28 }}>
          <GhostButton
            testID="reset-deeds"
            icon="rotate-ccw"
            label="Reset"
            tone="danger"
            onPress={onReset}
          />
        </View>
      </ScrollView>
    </Backdrop>
  );
}

function DeedList({
  list,
  deeds,
  onToggle,
}: {
  list: Deed[];
  deeds: Record<string, boolean>;
  onToggle: (id: string) => void;
}) {
  const c = useColors();
  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      {list.map((d, idx) => {
        const checked = !!deeds[d.id];
        return (
          <Pressable
            key={d.id}
            testID={`deed-${d.id}`}
            onPress={() => {
              haptic(checked ? 'light' : 'success');
              onToggle(d.id);
            }}
            style={({ pressed }) => [
              styles.deed,
              {
                borderTopWidth: idx === 0 ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: c.border,
                backgroundColor: pressed
                  ? c.muted
                  : checked
                    ? c.checkedSurface
                    : 'transparent',
              },
            ]}
          >
            <CheckBox checked={checked} />
            <View style={{ flex: 1, gap: 6 }}>
              <Text
                style={[
                  styles.deedText,
                  {
                    color: checked ? c.mutedForeground : c.foreground,
                    textDecorationLine: checked ? 'line-through' : 'none',
                  },
                ]}
              >
                {d.text}
              </Text>
              {d.link ? (
                <View style={{ flexDirection: 'row' }}>
                  <LinkChip link={d.link} />
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11.5,
    letterSpacing: 1.6,
    marginBottom: 6,
  },
  h1: { fontFamily: fonts.bodyBold, fontSize: 28 },
  lead: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 6,
  },
  stats: { flexDirection: 'row', gap: 10, marginTop: 20 },
  stat: { flex: 1, padding: 12, gap: 4 },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statValue: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32 },
  statLabel: { fontFamily: fonts.bodyMedium, fontSize: 11.5, lineHeight: 15 },
  deed: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    alignItems: 'flex-start',
  },
  deedText: { fontFamily: fonts.bodyMedium, fontSize: 14.5, lineHeight: 20 },
});
