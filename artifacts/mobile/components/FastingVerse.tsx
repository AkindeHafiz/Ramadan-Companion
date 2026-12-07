import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { Card } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

/** Qur'an 2:183, shown on the first screen after signing in */
export function FastingVerse() {
  const c = useColors();
  return (
    <Card style={[styles.card, { borderLeftColor: c.accent }]}>
      <Text style={[styles.label, { color: c.accentForeground }]}>A VERSE ABOUT FASTING</Text>
      <Text
        style={[styles.arabic, { color: c.foreground }]}
        accessibilityLabel="Qur'an, Surah Al-Baqarah, verse 183"
      >
        يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ
        قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ
      </Text>
      <Text style={[styles.translation, { color: c.foreground }]}>
        “O you who have believed, decreed upon you is fasting as it was decreed upon those before
        you that you may become righteous.”
      </Text>
      <Text style={[styles.source, { color: c.mutedForeground }]}>
        Qur’an 2:183 · Saheeh International
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 18, padding: 18, gap: 10, borderLeftWidth: 3 },
  label: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.3 },
  arabic: { fontFamily: fonts.arabic, fontSize: 20, lineHeight: 36, textAlign: 'right' },
  translation: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19 },
  source: { fontFamily: fonts.bodySemi, fontSize: 11.5 },
});
