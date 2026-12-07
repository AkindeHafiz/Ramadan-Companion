import { fonts } from '@/constants/fonts';
import { Feather } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@clerk/expo';
import { useRouter } from 'expo-router';

import { DeedDashboard } from '@/components/DeedDashboard';
import { FastingLog } from '@/components/FastingLog';
import { FastingVerse } from '@/components/FastingVerse';
import { CrescentIcon, StarShape } from '@/components/Ornaments';
import { QuranTracker } from '@/components/QuranTracker';
import { RamadanSummary } from '@/components/RamadanSummary';
import { SettingsCard } from '@/components/SettingsCard';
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
  dailyDeedsFor,
  FRIDAY_DEEDS,
  LAST_TEN_FROM,
  QUICK_RESOURCES,
  type Deed,
} from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { ramadanInfo, seasonMode, shortDate } from '@/lib/ramadan';
import { AUTH_ENABLED } from '@/constants/features';

export default function ImproveScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const router = useRouter();
  const tabBarHeight = Platform.OS === 'web' ? 84 : insets.bottom + 56;
  const { deeds, toggleDeed, resetDeeds, customDeeds, addCustomDeed, removeCustomDeed, todayKey } =
    useApp();
  const ramadan = useMemo(() => ramadanInfo(todayKey), [todayKey]);
  const mode = seasonMode(ramadan);
  const DAILY = useMemo(() => dailyDeedsFor(mode === 'ramadan'), [mode]);
  const isFriday = new Date().getDay() === 5;
  const ALL_DEEDS = [...DAILY, ...customDeeds, ...(isFriday ? FRIDAY_DEEDS : [])];
  // Before year-round mode, Taraweeh was tracked on every date. Keep an
  // existing check visible as the everyday Qiyam item without rewriting data.
  const visibleDeeds =
    mode !== 'ramadan' && deeds.taraweeh && !deeds.qiyam
      ? { ...deeds, qiyam: true }
      : deeds;
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const done = ALL_DEEDS.filter((d) => visibleDeeds[d.id]).length;
  const total = ALL_DEEDS.length;
  const percent = Math.round((done / total) * 100);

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
          eyebrow={mode === 'ramadan' ? `RAMADAN · DAY ${ramadan.phase === 'during' ? ramadan.day : ''}` : 'DAILY PRACTICE'}
          title="Today"
          lead="Worship, Qur'an, prayer and fasting, one day at a time, all year round."
        />

        <FastingVerse />

        <RamadanBanner info={ramadan} />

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
          title="Daily Worship Habits"
          subtitle={`${DAILY.filter((d) => visibleDeeds[d.id]).length} of ${DAILY.length} today`}
        />
        <DeedList list={DAILY} deeds={visibleDeeds} onToggle={toggleDeed} />

        <SectionTitle
          title="My Own Deeds"
          subtitle="Add habits of your own. They count towards your daily progress."
        />
        <CustomDeeds
          list={customDeeds}
          deeds={visibleDeeds}
          onToggle={toggleDeed}
          onAdd={addCustomDeed}
          onRemove={removeCustomDeed}
        />

        <SectionTitle
          title="Friday-Specific Tasks"
          subtitle={isFriday ? "It's Jumu'ah today" : 'For Fridays'}
        />
        <DeedList list={FRIDAY_DEEDS} deeds={visibleDeeds} onToggle={toggleDeed} />

        <SectionTitle
          title="Fasting"
          subtitle={
            mode === 'ramadan'
              ? "Mark each day's fast. Missed and excused days count towards make-up fasts."
              : 'Log voluntary and make-up fasts, and look back on last Ramadan.'
          }
        />
        <FastingLog />

        <SectionTitle title="Qur'an Progress" subtitle="Work towards a full reading of the Qur'an." />
        <QuranTracker />

        <SectionTitle
          title="Daily Dashboard"
          subtitle="Compare today with yesterday and every other day."
        />
        <DeedDashboard />

        <SectionTitle title={mode === 'ramadan' ? 'Ramadan Summary' : 'Last Ramadan'} />
        <RamadanSummary />

        <SectionTitle title="Reminders & Backup" />
        <SettingsCard />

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
          {AUTH_ENABLED ? (
            <GhostButton
              testID="sign-out"
              icon="log-out"
              label="Sign out"
              onPress={async () => {
                await signOut();
                router.replace('/');
              }}
            />
          ) : null}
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

function RamadanBanner({ info }: { info: ReturnType<typeof ramadanInfo> }) {
  const c = useColors();
  const mode = seasonMode(info);
  const during = info.phase === 'during';
  const lastTen = during && info.day >= LAST_TEN_FROM;
  const title = during
    ? `Day ${info.day} of 30`
    : mode === 'preparing'
      ? `${info.daysUntil} days until Ramadan`
      : 'Everyday practice';
  const caption = during
    ? lastTen
      ? 'The last ten nights. Seek Laylat al-Qadr in the odd nights.'
      : `${LAST_TEN_FROM - info.day} days until the last ten nights.`
    : mode === 'preparing'
      ? `Expected to begin around ${shortDate(info.next.start)}. Build the habits now.`
      : `Small deeds done consistently. Next Ramadan is expected around ${shortDate(info.next.start)} ${info.next.start.getFullYear()}.`;
  return (
    <Card
      style={[
        styles.banner,
        lastTen ? { backgroundColor: c.warmSurface, borderColor: c.accentSoft } : null,
      ]}
    >
      <StarShape size={40} fill={c.secondary} stroke={c.border} strokeWidth={1}>
        {mode === 'everyday' ? (
          <Feather name="sun" size={17} color={c.primary} />
        ) : (
          <CrescentIcon size={18} color={c.primary} />
        )}
      </StarShape>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.bannerTitle, { color: c.foreground }]}>{title}</Text>
        <Text style={[styles.bannerCaption, { color: c.mutedForeground }]}>{caption}</Text>
      </View>
    </Card>
  );
}

function CustomDeeds({
  list,
  deeds,
  onToggle,
  onAdd,
  onRemove,
}: {
  list: Deed[];
  deeds: Record<string, boolean>;
  onToggle: (id: string) => void;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
}) {
  const c = useColors();
  const [text, setText] = useState('');
  const submit = () => {
    const t = text.trim();
    if (!t) return;
    haptic('success');
    onAdd(t);
    setText('');
  };
  const remove = (d: Deed) => {
    const run = () => {
      haptic();
      onRemove(d.id);
    };
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`Remove "${d.text}"?`)) run();
      return;
    }
    Alert.alert('Remove this deed?', d.text, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: run },
    ]);
  };
  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      {list.map((d, idx) => {
        const checked = !!deeds[d.id];
        return (
          <View
            key={d.id}
            style={[
              styles.deed,
              {
                alignItems: 'center',
                borderTopWidth: idx === 0 ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: c.border,
                backgroundColor: checked ? c.checkedSurface : 'transparent',
              },
            ]}
          >
            <Pressable
              testID={`deed-${d.id}`}
              onPress={() => {
                haptic(checked ? 'light' : 'success');
                onToggle(d.id);
              }}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <CheckBox checked={checked} />
              <Text
                style={[
                  styles.deedText,
                  {
                    flex: 1,
                    color: checked ? c.mutedForeground : c.foreground,
                    textDecorationLine: checked ? 'line-through' : 'none',
                  },
                ]}
              >
                {d.text}
              </Text>
            </Pressable>
            <Pressable
              testID={`remove-${d.id}`}
              accessibilityLabel={`Remove ${d.text}`}
              hitSlop={8}
              onPress={() => remove(d)}
            >
              <Feather name="trash-2" size={16} color={c.mutedForeground} />
            </Pressable>
          </View>
        );
      })}
      <View
        style={[
          styles.addRow,
          { borderTopWidth: list.length ? StyleSheet.hairlineWidth : 0, borderTopColor: c.border },
        ]}
      >
        <TextInput
          testID="custom-deed-input"
          value={text}
          onChangeText={setText}
          onSubmitEditing={submit}
          returnKeyType="done"
          placeholder="e.g. Called a relative"
          placeholderTextColor={c.mutedForeground}
          style={[styles.addInput, { color: c.foreground, backgroundColor: c.muted, borderColor: c.input }]}
        />
        <Pressable
          testID="add-custom-deed"
          disabled={!text.trim()}
          onPress={submit}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: c.primary, opacity: !text.trim() ? 0.5 : pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="plus" size={18} color={c.primaryForeground} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  banner: { marginTop: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bannerTitle: { fontFamily: fonts.display, fontSize: 18, lineHeight: 26 },
  bannerCaption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  addInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 14,
  },
  addBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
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
  stats: { flexDirection: 'row', gap: 10, marginTop: 12 },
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
