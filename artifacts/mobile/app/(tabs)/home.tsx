import { fonts } from "@/constants/fonts";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import {
  CrescentIcon,
  FemaleMuslimIcon,
  MaleMuslimIcon,
  StarNumber,
  StarShape,
} from "@/components/Ornaments";
import { useMakeups } from "@/components/FastingLog";
import { FastingVerse } from "@/components/FastingVerse";
import { ProgressNoteCard } from "@/components/ProgressNoteCard";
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
} from "@/components/ui";
import {
  CATEGORY_TIPS,
  CHAPTERS,
  MAKEUP_ITEM_IDS,
  QUICK_RESOURCES,
  YEAR_ROUND_TIPS,
  itemsForGender,
  type Category,
  type Gender,
} from "@/constants/data";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";
import { ramadanInfo, seasonMode, shortDate } from "@/lib/ramadan";

function confirm(title: string, message: string, onOk: () => void) {
  if (Platform.OS === "web") {
    // eslint-disable-next-line no-alert
    if (
      typeof window !== "undefined" &&
      window.confirm(`${title}\n\n${message}`)
    )
      onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: "Continue", style: "destructive", onPress: onOk },
  ]);
}

export default function ReadinessScreen() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const tabBarHeight = Platform.OS === "web" ? 84 : insets.bottom + 56;
  const {
    loaded,
    gender,
    setGender,
    readiness,
    toggleReadiness,
    resetReadiness,
    notes,
    todayKey,
  } = useApp();
  const makeups = useMakeups();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [chapterIdx, setChapterIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [openNotes, setOpenNotes] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState<string | null>(null);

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

  const chapters = useMemo(
    () =>
      CHAPTERS.map((ch) => {
        const list = items
          .filter((i) => ch.categories.includes(i.category))
          .sort((a, b) => a.priority - b.priority);
        return {
          ...ch,
          items: list,
          done: list.filter((i) => readiness[i.id]).length,
        };
      }).filter((ch) => ch.items.length > 0),
    [items, readiness],
  );
  const chapter = chapters[Math.min(chapterIdx, chapters.length - 1)];
  const nextStep = showAll
    ? unchecked[0]
    : chapter?.items.find((i) => !readiness[i.id]);
  const nextStepChapter = nextStep
    ? chapters.find((ch) => ch.categories.includes(nextStep.category))
    : undefined;
  const listItems = showAll
    ? [...items].sort((a, b) => a.priority - b.priority)
    : (chapter?.items ?? []);
  const nextChapterIdx = chapters.findIndex((ch) => ch.done < ch.items.length);
  const celebrated = chapters.find((ch) => ch.id === celebrate);

  // Countdown and the weekly pace needed to finish in time
  const ramadan = useMemo(() => ramadanInfo(todayKey), [todayKey]);
  const mode = seasonMode(ramadan);
  const remaining = items.length - checkedCount;
  const countdown =
    ramadan.phase === "during"
      ? { big: `Day ${ramadan.day}`, small: "of Ramadan", pace: null }
      : mode === "everyday"
        ? {
            big: "Everyday practice",
            small: "Build steady habits at your own pace.",
            pace: null,
          }
        : {
            big: `${ramadan.daysUntil} day${ramadan.daysUntil === 1 ? "" : "s"}`,
            small: `until Ramadan, around ${shortDate(ramadan.next.start)}`,
            pace:
              remaining > 0
                ? `${Math.ceil(remaining / Math.max(1, ramadan.daysUntil / 7))} step${
                    Math.ceil(remaining / Math.max(1, ramadan.daysUntil / 7)) ===
                    1
                      ? ""
                      : "s"
                  } a week keeps you on track.`
                : null,
          };

  /** Toggle a step and celebrate when it completes its chapter */
  const toggleStep = (id: string) => {
    const wasChecked = !!readiness[id];
    haptic(wasChecked ? "light" : "success");
    toggleReadiness(id);
    if (wasChecked) return;
    const ch = chapters.find((x) => x.items.some((i) => i.id === id));
    if (ch && ch.items.every((i) => i.id === id || readiness[i.id]))
      setCelebrate(ch.id);
  };

  const randomTip = useMemo(() => {
    if (mode === "everyday") {
      const tip =
        YEAR_ROUND_TIPS[Math.floor(tipSeed * YEAR_ROUND_TIPS.length)] ??
        YEAR_ROUND_TIPS[0]!;
      return { cat: tip.category, tip: tip.text };
    }
    const cats = Object.keys(CATEGORY_TIPS) as Category[];
    const pool = cats.filter((k) => k !== "women" || gender === "female");
    const cat = pool[Math.floor(tipSeed * pool.length)] ?? "spiritual";
    const tips = CATEGORY_TIPS[cat];
    const tip = tips[Math.floor(((tipSeed * 97) % 1) * tips.length)] ?? tips[0];
    return { cat, tip };
  }, [tipSeed, gender, mode]);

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
          title="Ramadan Readiness"
          lead={
            mode === "ramadan"
              ? "The month is here. Revisit your plan and keep the steps that still help."
              : mode === "preparing"
                ? "Ramadan is close. Prepare your heart, home and schedule before it arrives."
                : "Plan ahead at your own pace. Your daily practice lives in the Self-improvement tab."
          }
        />

        <FastingVerse />

        <GenderSelect
          selected={gender}
          onSelect={(g) => {
            if (g === gender) return;
            haptic();
            setGender(g);
          }}
        />

        {!gender ? null : (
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
                      {
                        color: pass ? c.successForeground : c.accentForeground,
                      },
                    ]}
                  >
                    {percent === 100
                    ? mode === "everyday"
                      ? "Your preparation list is complete. Keep your daily practice going on Self-improvement."
                      : "Fully prepared. May Allah accept it from you."
                      : pass
                      ? mode === "everyday"
                        ? "A helpful start. Take these preparation steps at your own pace."
                        : "You're well on your way. Keep going, you're nearly ready."
                      : mode === "everyday"
                        ? "Start whenever you like. Your daily practice is on Self-improvement."
                        : "A good start. Every step you take now makes Ramadan easier."}
                  </Text>
                </View>
              </View>
            </Card>

            {/* Countdown */}
            <Card style={styles.countdown}>
              <StarShape
                size={40}
                fill={c.secondary}
                stroke={c.border}
                strokeWidth={1}
              >
                {mode === "everyday" ? (
                  <Feather name="sun" size={17} color={c.primary} />
                ) : (
                  <CrescentIcon size={18} color={c.primary} />
                )}
              </StarShape>
              <View style={{ flex: 1 }}>
                <Text style={[styles.countBig, { color: c.foreground }]}>
                  {countdown.big}{" "}
                  <Text
                    style={[styles.countSmall, { color: c.mutedForeground }]}
                  >
                    {countdown.small}
                  </Text>
                </Text>
                {countdown.pace ? (
                  <Text
                    style={[styles.countPace, { color: c.secondaryForeground }]}
                  >
                    {countdown.pace}
                  </Text>
                ) : null}
              </View>
            </Card>

            {celebrated ? (
              <LinearGradient
                colors={[c.heroCompleteStart, c.heroCompleteEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.celebrate, { borderRadius: c.radius }]}
              >
                <CrescentIcon size={26} color={c.onHero} />
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={[styles.celebrateTitle, { color: c.onHero }]}>
                    {celebrated.doneTitle}
                  </Text>
                  <Text
                    style={[styles.celebrateText, { color: c.onHeroMuted }]}
                  >
                    {celebrated.doneText}
                  </Text>
                </View>
                <Pressable
                  testID="dismiss-celebration"
                  accessibilityLabel="Dismiss"
                  hitSlop={10}
                  onPress={() => setCelebrate(null)}
                >
                  <Feather name="x" size={18} color={c.onHero} />
                </Pressable>
              </LinearGradient>
            ) : null}

            {/* Next step */}
            <SectionTitle title="Your next step" />
            <Card style={styles.nextCard}>
              {nextStep ? (
                <>
                  <View style={styles.badges}>
                    {nextStepChapter ? (
                      <Badge label={nextStepChapter.title} tone="purple" />
                    ) : null}
                    <Badge
                      label={`Priority ${nextStep.priority}`}
                      tone="gold"
                    />
                  </View>
                  <Text style={[styles.nextTitle, { color: c.foreground }]}>
                    {nextStep.title}
                  </Text>
                  <Text style={[styles.itemDesc, { color: c.mutedForeground }]}>
                    {nextStep.description}
                  </Text>
                  {nextStep.links?.length ? (
                    <View style={styles.links}>
                      {nextStep.links.map((l) => (
                        <LinkChip key={l.url} link={l} />
                      ))}
                    </View>
                  ) : null}
                  <Pressable
                    testID="next-step-complete"
                    onPress={() => toggleStep(nextStep.id)}
                    style={({ pressed }) => [
                      styles.nextBtn,
                      {
                        backgroundColor: c.primary,
                        borderRadius: c.radius,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.nextBtnText,
                        { color: c.primaryForeground },
                      ]}
                    >
                      Mark as done
                    </Text>
                    <Feather
                      name="arrow-right"
                      size={16}
                      color={c.primaryForeground}
                    />
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={[styles.nextTitle, { color: c.foreground }]}>
                    {nextChapterIdx === -1 || showAll
                      ? "Every step is complete."
                      : (chapter?.doneTitle ?? "This chapter is complete.")}
                  </Text>
                  <Text style={[styles.itemDesc, { color: c.mutedForeground }]}>
                    {nextChapterIdx === -1 || showAll
                      ? mode === "everyday"
                        ? "Your preparation checklist is complete. Your daily practice remains on Self-improvement."
                        : "Take a breath. You have prepared well for the month ahead."
                      : mode === "everyday"
                        ? "This preparation chapter is complete. Your daily practice remains on Self-improvement."
                        : `${chapter?.doneText ?? ""} When you're ready, carry on with the next chapter.`}
                  </Text>
                  {nextChapterIdx !== -1 && !showAll ? (
                    <Pressable
                      testID="next-chapter"
                      onPress={() => {
                        haptic();
                        setShowAll(false);
                        setChapterIdx(nextChapterIdx);
                      }}
                      style={({ pressed }) => [
                        styles.nextBtn,
                        {
                          backgroundColor: c.primary,
                          borderRadius: c.radius,
                          opacity: pressed ? 0.85 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.nextBtnText,
                          { color: c.primaryForeground },
                        ]}
                      >
                        Go to {chapters[nextChapterIdx].title.toLowerCase()}
                      </Text>
                      <Feather
                        name="arrow-right"
                        size={16}
                        color={c.primaryForeground}
                      />
                    </Pressable>
                  ) : null}
                </>
              )}
            </Card>

            {/* Path of chapters */}
            <SectionTitle
              title={mode === "everyday" ? "Preparation checklist" : "Your path to Ramadan"}
              subtitle={
                mode === "everyday"
                  ? "Use these steps whenever you want to prepare. Daily worship is on Self-improvement."
                  : "Three chapters. Tap one to see its steps, or view every step in priority order."
              }
            />
            <View style={{ gap: 10 }}>
              {chapters.map((ch, i) => {
                const active = !showAll && ch.id === chapter?.id;
                const complete = ch.done === ch.items.length;
                return (
                  <Pressable
                    key={ch.id}
                    testID={`chapter-${ch.id}`}
                    onPress={() => {
                      haptic();
                      setShowAll(false);
                      setChapterIdx(i);
                    }}
                    style={({ pressed }) => [
                      styles.chapter,
                      {
                        backgroundColor: active ? c.secondary : c.card,
                        borderColor: active ? c.primary : c.border,
                        borderRadius: c.radius,
                        transform: [{ scale: pressed ? 0.985 : 1 }],
                      },
                    ]}
                  >
                    {complete ? (
                      <StarShape
                        size={34}
                        fill={c.success}
                        stroke={c.success}
                        strokeWidth={1}
                      >
                        <Feather name="check" size={14} color={c.card} />
                      </StarShape>
                    ) : (
                      <StarNumber value={i + 1} />
                    )}
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[styles.itemTitle, { color: c.foreground }]}>
                        {ch.title}
                      </Text>
                      <Text
                        style={[
                          styles.chapterCaption,
                          { color: c.mutedForeground },
                        ]}
                      >
                        {ch.caption}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.chapterCount,
                        { color: c.mutedForeground },
                      ]}
                    >
                      {ch.done}/{ch.items.length}
                    </Text>
                    <Feather
                      name={active ? "chevron-down" : "chevron-right"}
                      size={16}
                      color={c.mutedForeground}
                    />
                  </Pressable>
                );
              })}
              <Pressable
                testID="chapter-all"
                onPress={() => {
                  haptic();
                  setShowAll(true);
                }}
                style={({ pressed }) => [
                  styles.chapter,
                  {
                    backgroundColor: showAll ? c.secondary : c.card,
                    borderColor: showAll ? c.primary : c.border,
                    borderRadius: c.radius,
                    transform: [{ scale: pressed ? 0.985 : 1 }],
                  },
                ]}
              >
                <StarShape
                  size={34}
                  fill={c.accentSoft}
                  stroke={c.accent}
                  strokeWidth={1}
                >
                  <Feather name="list" size={14} color={c.accentForeground} />
                </StarShape>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.itemTitle, { color: c.foreground }]}>
                    All steps
                  </Text>
                  <Text
                    style={[
                      styles.chapterCaption,
                      { color: c.mutedForeground },
                    ]}
                  >
                    Priority 1 to {items.length}
                  </Text>
                </View>
                <Text
                  style={[styles.chapterCount, { color: c.mutedForeground }]}
                >
                  {checkedCount}/{items.length}
                </Text>
                <Feather
                  name={showAll ? "chevron-down" : "chevron-right"}
                  size={16}
                  color={c.mutedForeground}
                />
              </Pressable>
            </View>

            {/* Checklist for the selected chapter */}
            <SectionTitle
              title={
                showAll
                  ? "All steps"
                  : chapter
                    ? chapter.title
                    : "Your checklist"
              }
              subtitle="Ordered by priority. Tap to mark complete."
            />
            <View style={{ gap: 10 }}>
              {listItems.map((item) => {
                const checked = !!readiness[item.id];
                const notesOpen = openNotes === item.id;
                const hasNote = !!notes[item.id];
                return (
                  <View key={item.id} style={{ gap: 8 }}>
                    <Pressable
                      testID={`readiness-${item.id}`}
                      onPress={() => toggleStep(item.id)}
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
                          <Badge
                            label={`Priority ${item.priority}`}
                            tone="gold"
                          />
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
                                ? "line-through"
                                : "none",
                            },
                          ]}
                        >
                          {item.title}
                        </Text>
                        <Text
                          style={[
                            styles.itemDesc,
                            { color: c.mutedForeground },
                          ]}
                        >
                          {item.description}
                        </Text>
                        {MAKEUP_ITEM_IDS.includes(item.id) &&
                        makeups.marked > 0 ? (
                          <Text
                            style={[
                              styles.makeupNote,
                              { color: c.accentForeground },
                            ]}
                          >
                            Fasting log: {makeups.logged} make-up fasts logged for{" "}
                            {makeups.marked} days marked missed or excused
                          </Text>
                        ) : null}
                        <View style={styles.links}>
                          {item.links?.map((l) => (
                            <LinkChip key={l.url} link={l} />
                          ))}
                          <Pressable
                            testID={`notes-${item.id}`}
                            onPress={() =>
                              setOpenNotes(notesOpen ? null : item.id)
                            }
                            style={({ pressed }) => [
                              styles.notesChip,
                              {
                                backgroundColor: hasNote
                                  ? c.secondary
                                  : "transparent",
                                borderColor: hasNote ? c.secondary : c.border,
                                opacity: pressed ? 0.7 : 1,
                              },
                            ]}
                          >
                            <Feather
                              name={notesOpen ? "chevron-up" : "edit-3"}
                              size={12}
                              color={c.secondaryForeground}
                            />
                            <Text
                              style={[
                                styles.notesChipText,
                                { color: c.secondaryForeground },
                              ]}
                            >
                              {notesOpen
                                ? "Hide notes"
                                : hasNote
                                  ? "My notes"
                                  : "Add notes"}
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </Pressable>
                    {notesOpen ? (
                      <ProgressNoteCard item={item} compact />
                    ) : null}
                  </View>
                );
              })}
            </View>

            {/* Tips & progress */}
            <SectionTitle
              title="Personalized Tips & Progress"
              subtitle={
                top3.length
                  ? "Your top priorities still open. Note where you are and get a suggestion."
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
                <Text style={[styles.completeArabic, { color: c.onHero }]}>
                  الْحَمْدُ لِلَّه
                </Text>
                <Text style={[styles.completeTitle, { color: c.onHero }]}>
                  Alhamdulillah
                </Text>
                <Text style={[styles.completeText, { color: c.onHeroMuted }]}>
                  Every item is complete. You're ready to welcome Ramadan. May
                  Allah grant you a month of mercy, forgiveness and growth.
                </Text>
              </LinearGradient>
            ) : (
              top3.map((item) => <ProgressNoteCard key={item.id} item={item} />)
            )}

            <Card
              style={[
                styles.tip,
                { backgroundColor: c.warmSurface, borderColor: c.accentSoft },
              ]}
            >
              <StarShape
                size={34}
                fill={c.accentSoft}
                stroke={c.accent}
                strokeWidth={1}
              >
                <Feather name="sun" size={14} color={c.accentForeground} />
              </StarShape>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.tipLabel, { color: c.accentForeground }]}>
                  {randomTip.cat === "women"
                    ? "SISTERS' TIP"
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
                testID="reset-readiness"
                icon="rotate-ccw"
                label="Reset All"
                tone="danger"
                onPress={() =>
                  confirm(
                    "Reset all?",
                    "This clears your checklist, notes and gender selection.",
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

function GenderSelect({
  selected,
  onSelect,
}: {
  selected: Gender | null;
  onSelect: (g: Gender) => void;
}) {
  const c = useColors();
  const options: { value: Gender; label: string; caption: string }[] = [
    { value: "male", label: "Male", caption: "16 preparation steps" },
    {
      value: "female",
      label: "Female",
      caption: "18 steps, including cycle planning",
    },
  ];
  return (
    <Card style={{ marginTop: 22, gap: 16, paddingVertical: 22 }}>
      <View style={{ alignItems: "center", gap: 6 }}>
        <StarShape
          size={56}
          fill={c.secondary}
          stroke={c.border}
          strokeWidth={1}
        >
          <CrescentIcon size={24} color={c.primary} />
        </StarShape>
        <Text style={[styles.selectTitle, { color: c.foreground }]}>
          {selected ? "Your Pathway" : "Choose Your Pathway"}
        </Text>
        <Text style={[styles.selectSub, { color: c.mutedForeground, textAlign: "center" }]}>
          {selected
            ? "Tap the other pathway to switch your checklist."
            : "We'll tailor your checklist to you."}
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 12 }}>
        {options.map((o) => {
          const active = selected === o.value;
          const dimmed = selected !== null && !active;
          return (
          <Pressable
            key={o.value}
            testID={`gender-${o.value}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${o.label} pathway`}
            onPress={() => onSelect(o.value)}
            style={({ pressed }) => [
              {
                flex: 1,
                opacity: dimmed ? 0.45 : 1,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <LinearGradient
              colors={
                o.value === "male"
                  ? [c.heroCoolStart, c.heroCoolEnd]
                  : [c.heroStart, c.heroEnd]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.genderBtn, { borderRadius: c.radius }]}
            >
              {o.value === "male" ? (
                <MaleMuslimIcon size={28} color={c.onHero} />
              ) : (
                <FemaleMuslimIcon size={28} color={c.onHero} />
              )}
              <Text style={[styles.genderLabel, { color: c.onHero }]}>
                {o.label}
              </Text>
              <Text style={[styles.genderCaption, { color: c.onHeroMuted }]}>
                {o.caption}
              </Text>
              {active ? (
                <View style={[styles.activeBadge, { backgroundColor: c.onHero }]}>
                  <Feather name="check" size={12} color={c.foreground} />
                  <Text style={[styles.activeText, { color: c.foreground }]}>Selected</Text>
                </View>
              ) : null}
            </LinearGradient>
          </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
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
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  scoreHead: { fontFamily: fonts.display, fontSize: 17, lineHeight: 24 },
  verdict: { padding: 10, borderRadius: 10 },
  verdictText: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 17 },
  item: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  badges: { flexDirection: "row", gap: 6 },
  itemTitle: { fontFamily: fonts.bodySemi, fontSize: 15.5 },
  nextCard: { gap: 10 },
  countdown: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  countBig: { fontFamily: fonts.display, fontSize: 18, lineHeight: 26 },
  countSmall: { fontFamily: fonts.body, fontSize: 13.5 },
  countPace: { fontFamily: fonts.bodyMedium, fontSize: 12.5, marginTop: 2 },
  celebrate: {
    marginTop: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  celebrateTitle: { fontFamily: fonts.display, fontSize: 18, lineHeight: 25 },
  celebrateText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  makeupNote: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  notesChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  notesChipText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  nextTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 28 },
  nextBtn: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
  },
  nextBtnText: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
  chapter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  chapterCaption: { fontFamily: fonts.body, fontSize: 12.5 },
  chapterCount: { fontFamily: fonts.bodySemi, fontSize: 13 },
  itemDesc: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  links: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 2 },
  complete: { padding: 22, alignItems: "center", gap: 8 },
  completeTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30 },
  completeArabic: {
    fontFamily: fonts.arabicBold,
    fontSize: 30,
    lineHeight: 50,
  },
  completeText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  tip: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
    alignItems: "flex-start",
  },
  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tipLabel: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1 },
  tipText: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: "row", gap: 10, marginTop: 28 },
  moonBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  selectTitle: { fontFamily: fonts.display, fontSize: 22, lineHeight: 30 },
  selectSub: { fontFamily: fonts.body, fontSize: 13.5 },
  genderBtn: {
    flex: 1,
    paddingVertical: 26,
    paddingHorizontal: 12,
    alignItems: "center",
    gap: 6,
  },
  genderLabel: { fontFamily: fonts.display, fontSize: 20, lineHeight: 28 },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activeText: { fontFamily: fonts.bodySemi, fontSize: 11 },
  genderCaption: {
    fontFamily: fonts.body,
    fontSize: 11.5,
    textAlign: "center",
  },
});
