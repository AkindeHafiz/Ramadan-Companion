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
import { useRouter } from 'expo-router';

import { FastingLog } from '@/components/FastingLog';
import { ChangeVerse } from '@/components/FastingVerse';
import { CrescentIcon, StarShape } from '@/components/Ornaments';
import { QuranTracker } from '@/components/QuranTracker';
import { UsageStreakCard } from '@/components/UsageStreakCard';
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

type ActivityGroup = {
  id: string;
  title: string;
  caption: string;
  icon: React.ComponentProps<typeof Feather>['name'];
  source: 'daily' | 'friday' | 'custom';
  deedIds?: string[];
  showFastingLog?: boolean;
  showQuranTracker?: boolean;
};

const ACTIVITY_GROUPS: ActivityGroup[] = [
  {
    id: 'worship',
    title: 'Prayer & remembrance',
    caption: 'Prayer, dhikr and daily worship',
    icon: 'sun',
    source: 'daily',
    deedIds: [
      'fajr', 'morning-adhkaar', 'salat', 'sunnah-12', 'rare-sunnah',
      'salawaat', 'tawbah', 'evening-adhkaar', 'taraweeh', 'qiyam',
      'wudu', 'sleep-dua', 'jannah',
    ],
  },
  {
    id: 'quran',
    title: 'Qur’an & learning',
    caption: 'Read, reflect and build knowledge',
    icon: 'book-open',
    source: 'daily',
    deedIds: ['juz', 'memorize', 'tafsir', 'hadith', 'lecture', 'mulk'],
    showQuranTracker: true,
  },
  {
    id: 'character',
    title: 'Character & kindness',
    caption: 'Care for people and the world around you',
    icon: 'heart',
    source: 'daily',
    deedIds: [
      'dua-parents', 'good-deed', 'kinship', 'no-argue', 'charity',
      'environment', 'dua-muslims', 'no-ill',
    ],
  },
  {
    id: 'fasting-friday',
    title: 'Fasting & Friday practice',
    caption: 'Fasting log and Jumu’ah activities',
    icon: 'calendar',
    source: 'friday',
    showFastingLog: true,
  },
  {
    id: 'custom',
    title: 'My own habits',
    caption: 'Add personal intentions to your daily list',
    icon: 'plus-circle',
    source: 'custom',
  },
];

export default function ImproveScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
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
  const completedActivities = ALL_DEEDS.filter((deed) => visibleDeeds[deed.id]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>('worship');
  const [customDraft, setCustomDraft] = useState('');
  const [lastChangedDeedId, setLastChangedDeedId] = useState<string | null>(null);

  const onReset = () => {
    const run = () => {
      haptic();
      resetDeeds();
      setLastChangedDeedId(null);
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

  const getGroupDeeds = (group: ActivityGroup) => {
    if (group.source === 'custom') return customDeeds;
    if (group.source === 'friday') return FRIDAY_DEEDS;
    const ids = new Set(group.deedIds ?? []);
    return DAILY.filter((deed) => ids.has(deed.id));
  };

  const toggleActivity = (id: string) => {
    setLastChangedDeedId(id);
    toggleDeed(id);
  };
  const completedGroupIds = ACTIVITY_GROUPS.filter((group) =>
    getGroupDeeds(group).some((deed) => completedActivities.some((completed) => completed.id === deed.id)),
  ).map((group) => group.id);
  const lastChangedGroupId = lastChangedDeedId
    ? ACTIVITY_GROUPS.find((group) =>
        getGroupDeeds(group).some((deed) => deed.id === lastChangedDeedId),
      )?.id
    : undefined;
  const feedbackGroupId =
    activeGroupId === 'all'
      ? (lastChangedGroupId && completedGroupIds.includes(lastChangedGroupId)
          ? lastChangedGroupId
          : completedGroupIds[0])
      : activeGroupId;
  const feedbackGroup = ACTIVITY_GROUPS.find((group) => group.id === feedbackGroupId);
  const nextActivity =
    feedbackGroup
      ? getGroupDeeds(feedbackGroup).find((deed) => !visibleDeeds[deed.id])
      : undefined;
  const suggestedActivity =
    nextActivity ?? ALL_DEEDS.find((deed) => !visibleDeeds[deed.id]);
  const completedAreas = ACTIVITY_GROUPS.filter((group) =>
    getGroupDeeds(group).some((deed) =>
      completedActivities.some((completed) => completed.id === deed.id),
    ),
  ).map((group) => group.id);
  const encouragement = buildActivityEncouragement(
    completedActivities,
    total,
    completedAreas,
    suggestedActivity,
  );

  const renderGroup = (group: ActivityGroup) => {
    const list = getGroupDeeds(group);
    const isCustom = group.source === 'custom';
    return (
      <View key={group.id}>
        <SectionTitle title={group.title} subtitle={group.caption} />
        {list.length || isCustom ? (
          isCustom ? (
            <CustomDeeds
              list={list}
              deeds={visibleDeeds}
              text={customDraft}
              onTextChange={setCustomDraft}
              onToggle={toggleActivity}
              onAdd={addCustomDeed}
              onRemove={removeCustomDeed}
            />
          ) : (
            <DeedList list={list} deeds={visibleDeeds} onToggle={toggleActivity} />
          )
        ) : null}
        {encouragement && feedbackGroupId === group.id ? (
          <ActivityEncouragement
            title={encouragement.title}
            message={encouragement.message}
            completed={done}
            total={total}
            allComplete={encouragement.allComplete}
          />
        ) : null}
        {group.showFastingLog ? (
          <>
            <SectionTitle
              title="Fasting log"
              subtitle={
                mode === 'ramadan'
                  ? 'Mark each day as fasted, missed or excused. Use guidance you trust for make-up decisions.'
                  : 'Log voluntary and make-up fasts, and look back on last Ramadan.'
              }
            />
            <FastingLog />
          </>
        ) : null}
        {group.showQuranTracker ? (
          <>
            <SectionTitle
              title="Qur’an reading progress"
              subtitle="Work towards a full reading of the Qur’an."
            />
            <QuranTracker />
          </>
        ) : null}
      </View>
    );
  };

  return (
    <Backdrop>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: tabBarHeight + 32,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Self-improvement"
          lead="Grow in faith, character, health and relationships, one small step at a time, all year round."
        />

        <ChangeVerse />

        <RamadanBanner info={ramadan} />
        <UsageStreakCard />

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
          title="Your daily practice"
          subtitle="Choose a focus to see its activities, or browse them all."
        />
        <View style={{ gap: 10 }}>
          {ACTIVITY_GROUPS.map((group) => {
            const list = getGroupDeeds(group);
            const groupDone = list.filter((deed) => visibleDeeds[deed.id]).length;
            const active = activeGroupId === group.id;
            const complete = list.length > 0 && groupDone === list.length;
            return (
              <View key={group.id} style={{ gap: 10 }}>
                <Pressable
                  testID={`activity-group-${group.id}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active, expanded: active }}
                  onPress={() => {
                    haptic();
                    setActiveGroupId((current) =>
                      current === group.id ? null : group.id,
                    );
                  }}
                  style={({ pressed }) => [
                    styles.group,
                    {
                      backgroundColor: active ? c.secondary : c.card,
                      borderColor: active ? c.primary : c.border,
                      borderRadius: c.radius,
                      opacity: pressed ? 0.9 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.groupIcon,
                      {
                        backgroundColor: complete ? c.successSoft : active ? c.secondaryForeground : c.muted,
                      },
                    ]}
                  >
                    <Feather
                      name={complete ? 'check' : group.icon}
                      size={16}
                      color={complete ? c.successForeground : active ? c.card : c.mutedForeground}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.groupTitle, { color: c.foreground }]}>{group.title}</Text>
                    <Text style={[styles.groupCaption, { color: c.mutedForeground }]}>{group.caption}</Text>
                  </View>
                  <Text style={[styles.groupCount, { color: c.mutedForeground }]}>
                    {groupDone}/{list.length}
                  </Text>
                  <Feather
                    name={active ? 'chevron-down' : 'chevron-right'}
                    size={16}
                    color={c.mutedForeground}
                  />
                </Pressable>
                {active ? renderGroup(group) : null}
              </View>
            );
          })}
          <View style={{ gap: 10 }}>
            <Pressable
              testID="activity-group-all"
              accessibilityRole="button"
              accessibilityState={{
                selected: activeGroupId === 'all',
                expanded: activeGroupId === 'all',
              }}
              onPress={() => {
                haptic();
                setActiveGroupId((current) =>
                  current === 'all' ? null : 'all',
                );
              }}
              style={({ pressed }) => [
                styles.group,
                {
                  backgroundColor: activeGroupId === 'all' ? c.secondary : c.card,
                  borderColor: activeGroupId === 'all' ? c.primary : c.border,
                  borderRadius: c.radius,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={[styles.groupIcon, { backgroundColor: c.accentSoft }]}>
                <Feather name="list" size={16} color={c.accentForeground} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.groupTitle, { color: c.foreground }]}>All activities</Text>
                <Text style={[styles.groupCaption, { color: c.mutedForeground }]}>Every focus area in one view</Text>
              </View>
              <Feather
                name={activeGroupId === 'all' ? 'chevron-down' : 'chevron-right'}
                size={16}
                color={c.mutedForeground}
              />
            </Pressable>
            {activeGroupId === 'all' ? (
              <View style={{ gap: 4 }}>{ACTIVITY_GROUPS.map(renderGroup)}</View>
            ) : null}
          </View>
        </View>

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
          <GhostButton
            testID="open-dashboard"
            icon="bar-chart-2"
            label="Dashboard"
            onPress={() => router.push('/dashboard')}
          />
        </View>
      </ScrollView>
    </Backdrop>
  );
}

type ActivityEncouragementCopy = {
  title: string;
  message: string;
  allComplete: boolean;
};

const AREA_LABELS: Record<string, string> = {
  worship: 'worship',
  quran: 'Qur’an learning',
  character: 'kindness',
  'fasting-friday': 'Friday practice',
  custom: 'your own habits',
};

const AREA_AFFIRMATIONS: Record<string, string> = {
  worship: 'Your care for worship and remembrance is a meaningful act of devotion.',
  quran: 'Time with the Qur’an and learning can deepen your understanding and connection.',
  character: 'Your kindness brings care into the way you treat people and the world around you.',
  'fasting-friday': 'You made space for a purposeful Friday practice.',
  custom: 'Following through on a habit you chose for yourself is worth recognising.',
};

function formatActivityNames(activities: Deed[]): string {
  const names = activities.slice(0, 2).map((activity) => {
    const name = activity.text.replace(/\s+/g, ' ').trim();
    const shortened = name.length > 64 ? `${name.slice(0, 61).trimEnd()}…` : name;
    return `“${shortened}”`;
  });
  const remaining = activities.length - names.length;
  const listed = names.length === 1 ? names[0]! : `${names[0]} and ${names[1]}`;
  return remaining > 0
    ? `${listed}, plus ${remaining} more ${remaining === 1 ? 'activity' : 'activities'}`
    : listed;
}

function buildActivityEncouragement(
  activities: Deed[],
  total: number,
  areaIds: string[],
  nextActivity: Deed | undefined,
): ActivityEncouragementCopy | null {
  if (activities.length === 0) return null;

  const allComplete = total > 0 && activities.length === total;
  const names = formatActivityNames(activities);
  const areas = areaIds.map((id) => AREA_LABELS[id]).filter(Boolean);
  const affirmation =
    areaIds.length === 1
      ? AREA_AFFIRMATIONS[areaIds[0]!] ?? 'Every sincere step matters.'
      : areas.length > 1
        ? `You made space for ${areas.join(' and ')} today. That care across different parts of life is meaningful.`
        : 'Every sincere step matters.';

  if (allComplete) {
    return {
      title: 'You showed up for every activity.',
      message: `You completed all ${total} activities on today’s list, including ${names}. MashaAllah, may Allah accept your effort. Celebrate this moment, then carry one practice you enjoyed into the rest of your day at a sustainable pace.`,
      allComplete: true,
    };
  }

  const nextStepSuggestion = nextActivity
    ? `A useful next step today is ${formatActivityNames([nextActivity])}.`
    : 'Choose one small practice that feels meaningful for the rest of today.';

  if (activities.length === 1) {
    return {
      title: 'This good step counts.',
      message: `You showed up for ${names}. ${affirmation} ${nextStepSuggestion}`,
      allComplete: false,
    };
  }

  return {
    title: 'Your effort is taking shape.',
    message: `Today, you showed up for ${names}. ${affirmation} ${nextStepSuggestion} MashaAllah, may Allah place barakah in your effort.`,
    allComplete: false,
  };
}

function ActivityEncouragement({
  title,
  message,
  completed,
  total,
  allComplete,
}: ActivityEncouragementCopy & { completed: number; total: number }) {
  const c = useColors();
  return (
    <View testID="activity-encouragement" style={styles.encouragementWrap}>
      <Card
        style={[
          styles.encouragement,
          { backgroundColor: c.successSoft, borderColor: c.checkedBorder },
        ]}
      >
        <View style={styles.encouragementHeader}>
          <View style={[styles.encouragementIcon, { backgroundColor: c.card }]}>
            <Feather
              name={allComplete ? 'award' : 'heart'}
              size={18}
              color={c.successForeground}
            />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.encouragementEyebrow, { color: c.successForeground }]}>
              {allComplete ? 'A MOMENT TO CELEBRATE' : 'YOUR EFFORT TODAY'}
            </Text>
            <Text style={[styles.encouragementTitle, { color: c.foreground }]}>{title}</Text>
          </View>
          <Text style={[styles.encouragementCount, { color: c.successForeground }]}>
            {completed}/{total}
          </Text>
        </View>
        <Text style={[styles.encouragementMessage, { color: c.foreground }]}>{message}</Text>
      </Card>
    </View>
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
  text,
  onTextChange,
  onToggle,
  onAdd,
  onRemove,
}: {
  list: Deed[];
  deeds: Record<string, boolean>;
  text: string;
  onTextChange: (text: string) => void;
  onToggle: (id: string) => void;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
}) {
  const c = useColors();
  const submit = () => {
    const t = text.trim();
    if (!t) return;
    haptic('success');
    onAdd(t);
    onTextChange('');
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
          onChangeText={onTextChange}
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
  encouragementWrap: { marginTop: 14 },
  encouragement: { padding: 15, gap: 11 },
  encouragementHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  encouragementIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  encouragementEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 9.5,
    letterSpacing: 1,
  },
  encouragementTitle: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 20 },
  encouragementCount: { fontFamily: fonts.bodySemi, fontSize: 12 },
  encouragementMessage: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19 },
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
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderWidth: 1,
  },
  groupIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupTitle: { fontFamily: fonts.bodySemi, fontSize: 14 },
  groupCaption: { fontFamily: fonts.body, fontSize: 11.5, lineHeight: 15 },
  groupCount: { fontFamily: fonts.bodySemi, fontSize: 12 },
  deed: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    alignItems: 'flex-start',
  },
  deedText: { fontFamily: fonts.bodyMedium, fontSize: 14.5, lineHeight: 20 },
});
