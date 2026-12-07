import { fonts } from '@/constants/fonts';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import {
  CrescentIcon,
  FemaleMuslimIcon,
  MaleMuslimIcon,
  StarShape,
} from '@/components/Ornaments';
import { ProgressNoteCard } from '@/components/ProgressNoteCard';
import {
  Backdrop,
  Badge,
  Card,
  CheckBox,
  GhostButton,
  ScreenHeader,
  LinkChip,
  ProgressBar,
  QuickResources,
  ScoreRing,
  SectionTitle,
  haptic,
} from '@/components/ui';
import {
  CATEGORY_TIPS,
  QUICK_RESOURCES,
  itemsForGender,
  type Category,
  type Gender,
} from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

function confirm(title: string, message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`))
      onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Continue', style: 'destructive', onPress: onOk },
  ]);
}

export default function ReadinessScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === 'web' ? 84 : insets.bottom + 56;
  const { loaded, gender, setGender, readiness, toggleReadiness, resetReadiness } =
    useApp();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  // Random category tip, chosen once per visit
  const [tipSeed] = useState<number>(() => Math.random());

  const items = useMemo(() => (gender ? itemsForGender(gender) : []), [gender]);
  const checkedCount = items.filter((i) => readiness[i.id]).length;
  const percent = items.length
    ? Math.round((checkedCount / items.length) * 100)
    : 0;
  const pass = percent >= 50;
  const unchecked = items
    .filter((i) => !readiness[i.id])
    .sort((a, b) => a.priority - b.priority);
  const top3 = unchecked.slice(0, 3);

  const randomTip = useMemo(() => {
    const cats = Object.keys(CATEGORY_TIPS) as Category[];
    const pool = cats.filter((k) => k !== 'women' || gender === 'female');
    const cat = pool[Math.floor(tipSeed * pool.length)] ?? 'spiritual';
    const tips = CATEGORY_TIPS[cat];
    const tip = tips[Math.floor(((tipSeed * 97) % 1) * tips.length)] ?? tips[0];
    return { cat, tip };
  }, [tipSeed, gender]);

  if (!loaded) {
    return (
      <Backdrop>
        <View style={styles.center}>
          <ActivityIndicator color={c.primary} />
        </View>
      </Backdrop>
    );
  }

  return (
    <Backdrop>
      <KeyboardAwareScrollViewCompat
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingBottom: tabBarHeight + 32,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
        bottomOffset={tabBarHeight + 16}
      >
        <ScreenHeader
          arabic="رَفِيقُ رَمَضَان"
          eyebrow="RAMADAN COMPANION"
          title="Readiness Checker"
          lead="Prepare your heart, home and schedule before the blessed month arrives."
        />

        {!gender ? (
          <GenderSelect onSelect={(g) => {
            haptic();
            setGender(g);
          }} />
        ) : (
          <>
            {/* Score */}
            <Card style={styles.scoreCard}>
              <ScoreRing
                percent={percent}
                color={pass ? c.success : c.warm}
                track={pass ? c.successSoft : c.warmSoft}
              />
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={[styles.scoreHead, { color: c.foreground }]}>
                  {checkedCount} of {items.length} complete
                </Text>
                <ProgressBar
                  percent={percent}
                  color={pass ? c.success : c.warm}
                  track={pass ? c.successSoft : c.warmSoft}
                />
                <View
                  style={[
                    styles.verdict,
                    {
                      backgroundColor: pass ? c.successSoft : c.warmSurface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.verdictText,
                      { color: pass ? c.successForeground : c.accentForeground },
                    ]}
                  >
                    {percent === 100
                      ? 'Fully prepared. May Allah accept it from you.'
                      : pass
                        ? "You're well on your way. Keep going, you're nearly ready."
                        : 'A good start. Every step you take now makes Ramadan easier.'}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Checklist */}
            <SectionTitle
              title="Your checklist"
              subtitle="Ordered by priority. Tap to mark complete."
            />
            <View style={{ gap: 10 }}>
              {items.map((item) => {
                const checked = !!readiness[item.id];
                return (
                  <Pressable
                    key={item.id}
                    testID={`readiness-${item.id}`}
                    onPress={() => {
                      haptic(checked ? 'light' : 'success');
                      toggleReadiness(item.id);
                    }}
                    style={({ pressed }) => [
                      styles.item,
                      {
                        backgroundColor: checked ? c.checkedSurface : c.card,
                        borderColor: checked ? c.checkedBorder : c.border,
                        borderRadius: c.radius,
                        transform: [{ scale: pressed ? 0.985 : 1 }],
                      },
                    ]}
                  >
                    <CheckBox checked={checked} />
                    <View style={{ flex: 1, gap: 6 }}>
                      <View style={styles.badges}>
                        <Badge label={`Priority ${item.priority}`} tone="gold" />
                        {item.femaleOnly ? (
                          <Badge label="Female" tone="pink" />
                        ) : null}
                      </View>
                      <Text
                        style={[
                          styles.itemTitle,
                          {
                            color: checked ? c.mutedForeground : c.foreground,
                            textDecorationLine: checked
                              ? 'line-through'
                              : 'none',
                          },
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text
                        style={[styles.itemDesc, { color: c.mutedForeground }]}
                      >
                        {item.description}
                      </Text>
                      {item.links?.length ? (
                        <View style={styles.links}>
                          {item.links.map((l) => (
                            <LinkChip key={l.url} link={l} />
                          ))}
                        </View>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {/* Tips & progress */}
            <SectionTitle
              title="Personalized Tips & Progress"
              subtitle={
                top3.length
                  ? 'Your top priorities still open. Note where you are and get a suggestion.'
                  : undefined
              }
            />
            {top3.length === 0 ? (
              <LinearGradient
                colors={[c.heroCompleteStart, c.heroCompleteEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.complete, { borderRadius: c.radius }]}
              >
                <CrescentIcon size={30} color={c.onHero} />
                <Text style={[styles.completeArabic, { color: c.onHero }]}>الْحَمْدُ لِلَّه</Text>
                <Text style={[styles.completeTitle, { color: c.onHero }]}>Alhamdulillah</Text>
                <Text style={[styles.completeText, { color: c.onHeroMuted }]}>
                  Every item is complete. You're ready to welcome Ramadan. May
                  Allah grant you a month of mercy, forgiveness and growth.
                </Text>
              </LinearGradient>
            ) : (
              top3.map((item) => <ProgressNoteCard key={item.id} item={item} />)
            )}

            <Card style={[styles.tip, { backgroundColor: c.warmSurface, borderColor: c.accentSoft }]}>
              <StarShape size={34} fill={c.accentSoft} stroke={c.accent} strokeWidth={1}>
                <Feather name="sun" size={14} color={c.accentForeground} />
              </StarShape>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.tipLabel, { color: c.accentForeground }]}>
                  {randomTip.cat === 'women'
                    ? 'FOR SISTERS'
                    : `${randomTip.cat.toUpperCase()} TIP`}
                </Text>
                <Text style={[styles.tipText, { color: c.accentForeground }]}>
                  {randomTip.tip}
                </Text>
              </View>
            </Card>

            <SectionTitle title="Quick Resources" />
            <QuickResources items={QUICK_RESOURCES} />

            <View style={styles.actions}>
              <GhostButton
                testID="change-gender"
                icon="user"
                label="Change Gender"
                onPress={() => setGender(null)}
              />
              <GhostButton
                testID="reset-readiness"
                icon="rotate-ccw"
                label="Reset All"
                tone="danger"
                onPress={() =>
                  confirm(
                    'Reset all?',
                    'This clears your checklist, notes and gender selection.',
                    () => {
                      haptic();
                      resetReadiness();
                    },
                  )
                }
              />
            </View>
          </>
        )}
      </KeyboardAwareScrollViewCompat>
    </Backdrop>
  );
}

function GenderSelect({ onSelect }: { onSelect: (g: Gender) => void }) {
  const c = useColors();
  const options: { value: Gender; label: string; caption: string }[] = [
    { value: 'male', label: 'Male', caption: '16 preparation steps' },
    {
      value: 'female',
      label: 'Female',
      caption: '18 steps, including cycle planning',
    },
  ];
  return (
    <Card style={{ marginTop: 22, gap: 16, paddingVertical: 22 }}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <StarShape size={56} fill={c.secondary} stroke={c.border} strokeWidth={1}>
          <CrescentIcon size={24} color={c.primary} />
        </StarShape>
        <Text style={[styles.selectTitle, { color: c.foreground }]}>
          Select Your Gender
        </Text>
        <Text style={[styles.selectSub, { color: c.mutedForeground }]}>
          We'll tailor your checklist to you.
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {options.map((o) => (
          <Pressable
            key={o.value}
            testID={`gender-${o.value}`}
            onPress={() => onSelect(o.value)}
            style={({ pressed }) => [
              { flex: 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <LinearGradient
              colors={
                o.value === 'male'
                  ? [c.heroCoolStart, c.heroCoolEnd]
                  : [c.heroStart, c.heroEnd]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.genderBtn, { borderRadius: c.radius }]}
            >
              {o.value === 'male' ? (
                <MaleMuslimIcon size={28} color={c.onHero} />
              ) : (
                <FemaleMuslimIcon size={28} color={c.onHero} />
              )}
              <Text style={[styles.genderLabel, { color: c.onHero }]}>{o.label}</Text>
              <Text style={[styles.genderCaption, { color: c.onHeroMuted }]}>{o.caption}</Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
  scoreCard: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scoreHead: { fontFamily: fonts.display, fontSize: 17, lineHeight: 24 },
  verdict: { padding: 10, borderRadius: 10 },
  verdictText: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 17 },
  item: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  badges: { flexDirection: 'row', gap: 6 },
  itemTitle: { fontFamily: fonts.bodySemi, fontSize: 15.5 },
  itemDesc: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  complete: { padding: 22, alignItems: 'center', gap: 8 },
  completeTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30 },
  completeArabic: { fontFamily: fonts.arabicBold, fontSize: 30, lineHeight: 50 },
  completeText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  tip: { flexDirection: 'row', gap: 12, marginTop: 4, alignItems: 'flex-start' },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipLabel: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1 },
  tipText: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 28 },
  moonBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  selectTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30 },
  selectSub: { fontFamily: fonts.body, fontSize: 13.5 },
  genderBtn: { flex: 1, paddingVertical: 26, paddingHorizontal: 12, alignItems: 'center', gap: 6 },
  genderLabel: { fontFamily: fonts.display, fontSize: 20, lineHeight: 28 },
  genderCaption: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    textAlign: 'center',
  },
});
