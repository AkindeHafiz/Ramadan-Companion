import * as Linking from 'expo-linking';
import React from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { Card } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

function VerseCard({
  label,
  arabic,
  arabicLabel,
  translation,
  source,
  sourceUrl,
  sourceTestID,
}: {
  label: string;
  arabic: string;
  arabicLabel: string;
  translation: string;
  source: string;
  sourceUrl: string;
  sourceTestID: string;
}) {
  const c = useColors();
  return (
    <Card style={[styles.card, { borderLeftColor: c.accent }]}>
      <Text style={[styles.label, { color: c.accentForeground }]}>{label}</Text>
      <Text style={[styles.arabic, { color: c.foreground }]} accessibilityLabel={arabicLabel}>
        {arabic}
      </Text>
      <Text style={[styles.translation, { color: c.foreground }]}>{translation}</Text>
      <Pressable
        testID={sourceTestID}
        accessibilityRole="link"
        accessibilityLabel={`Open ${source}`}
        accessibilityHint="Opens the cited Qur’an passage."
        onPress={() => {
          void Linking.openURL(sourceUrl).catch(() =>
            Alert.alert('Unable to open source', 'Check your connection and try again.'),
          );
        }}
      >
        <Text style={[styles.source, { color: c.mutedForeground }]}>{source}</Text>
      </Pressable>
    </Card>
  );
}

/** Qur'an 2:183, shown on the Ramadan screen */
export function FastingVerse() {
  return (
    <VerseCard
      label="A VERSE ABOUT FASTING"
      arabic="يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ"
      arabicLabel="Qur'an, Surah Al-Baqarah, verse 183"
      translation="“O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous.”"
      source="Al-Baqarah 2:183 · Saheeh International"
      sourceUrl="https://quran.com/2/183"
      sourceTestID="fasting-verse-source"
    />
  );
}

/** Qur'an 13:11, shown on the Self-improvement screen */
export function ChangeVerse() {
  return (
    <VerseCard
      label="A VERSE ABOUT CHANGE"
      arabic="إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ"
      arabicLabel="Qur'an, Surah Ar-Ra'd, verse 11"
      translation="“Indeed, Allah will not change the condition of a people until they change what is in themselves.”"
      source="Ar-Ra’d 13:11 (excerpt) · Saheeh International"
      sourceUrl="https://quran.com/13/11"
      sourceTestID="change-verse-source"
    />
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 18, padding: 18, gap: 10, borderLeftWidth: 3 },
  label: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.3 },
  arabic: { fontFamily: fonts.arabic, fontSize: 20, lineHeight: 36, textAlign: 'right' },
  translation: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19 },
  source: { fontFamily: fonts.bodySemi, fontSize: 12, textDecorationLine: 'underline' },
});
