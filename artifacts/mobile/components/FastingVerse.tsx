import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

function VerseCard({
  label,
  arabic,
  arabicLabel,
  translation,
  source,
}: {
  label: string;
  arabic: string;
  arabicLabel: string;
  translation: string;
  source: string;
}) {
  const c = useColors();
  return (
    <Card style={[styles.card, { borderLeftColor: c.accent }]}>
      <Text style={[styles.label, { color: c.accentForeground }]}>{label}</Text>
      <Text style={[styles.arabic, { color: c.foreground }]} accessibilityLabel={arabicLabel}>
        {arabic}
      </Text>
      <Text style={[styles.translation, { color: c.foreground }]}>{translation}</Text>
      <Text style={[styles.source, { color: c.mutedForeground }]}>{source}</Text>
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
      source="Qur’an 2:183 · Saheeh International"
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
      source="Qur’an 13:11 · Saheeh International"
    />
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 18, padding: 18, gap: 10, borderLeftWidth: 3 },
  label: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.3 },
  arabic: { fontFamily: fonts.arabic, fontSize: 20, lineHeight: 36, textAlign: 'right' },
  translation: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19 },
  source: { fontFamily: fonts.bodySemi, fontSize: 11.5 },
});
