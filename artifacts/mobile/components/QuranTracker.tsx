import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, ProgressBar, haptic } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

const JUZ = Array.from({ length: 30 }, (_, i) => i + 1);

/** 30 juz' to tick off towards a khatm (a full reading of the Qur'an) */
export function QuranTracker() {
  const c = useColors();
  const { quranJuz, khatms, toggleJuz, completeKhatm } = useApp();
  const read = JUZ.filter((n) => quranJuz[String(n)]).length;
  const percent = Math.round((read / 30) * 100);

  return (
    <Card style={{ gap: 14 }}>
      <View style={styles.head}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.title, { color: c.foreground }]}>
            {read} of 30 juz'
          </Text>
          <Text style={[styles.caption, { color: c.mutedForeground }]}>
            Tap a juz' when you finish it.
          </Text>
        </View>
        <View style={[styles.khatm, { backgroundColor: c.successSoft }]}>
          <Text style={[styles.khatmValue, { color: c.successForeground }]}>{khatms}</Text>
          <Text style={[styles.khatmLabel, { color: c.successForeground }]}>
            {khatms === 1 ? 'khatm' : 'khatms'}
          </Text>
        </View>
      </View>

      <ProgressBar percent={percent} color={c.success} track={c.successSoft} />

      <View style={styles.grid}>
        {JUZ.map((n) => {
          const done = !!quranJuz[String(n)];
          return (
            <Pressable
              key={n}
              testID={`juz-${n}`}
              accessibilityLabel={`Juz ${n}${done ? ', read' : ''}`}
              onPress={() => {
                haptic(done ? 'light' : 'success');
                toggleJuz(n);
              }}
              style={({ pressed }) => [
                styles.cell,
                {
                  backgroundColor: done ? c.success : c.muted,
                  borderColor: done ? c.success : c.border,
                  transform: [{ scale: pressed ? 0.94 : 1 }],
                },
              ]}
            >
              <Text style={[styles.cellText, { color: done ? c.card : c.mutedForeground }]}>
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {read === 30 ? (
        <Pressable
          testID="complete-khatm"
          onPress={() => {
            haptic('success');
            completeKhatm();
          }}
          style={({ pressed }) => [
            styles.btn,
            { backgroundColor: c.primary, borderRadius: c.radius, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="award" size={16} color={c.primaryForeground} />
          <Text style={[styles.btnText, { color: c.primaryForeground }]}>
            Record khatm and start again
          </Text>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: fonts.display, fontSize: 18, lineHeight: 26 },
  caption: { fontFamily: fonts.body, fontSize: 12.5 },
  khatm: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14, alignItems: 'center' },
  khatmValue: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24 },
  khatmLabel: { fontFamily: fonts.bodySemi, fontSize: 10.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: {
    width: '15%',
    flexGrow: 1,
    aspectRatio: 1.25,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
  },
  btnText: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
});
