import { Feather } from '@expo/vector-icons';
import { useAuth, useUser } from '@clerk/expo';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PageShell } from '@/components/PageShell';
import { Card, GhostButton, SectionTitle } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

export default function ProfileScreen() {
  const c = useColors();
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const { gender, setGender, deedHistory, fastLog, khatms, quranJuz } = useApp();

  const email = isSignedIn ? user?.primaryEmailAddress?.emailAddress ?? null : null;
  const name = email ? email.split('@')[0] : 'Guest';
  const initial = name.charAt(0).toUpperCase();

  const stats = useMemo(() => {
    const daysActive = Object.values(deedHistory).filter((day) =>
      Object.values(day).some(Boolean),
    ).length;
    const fasts = Object.values(fastLog).filter((s) => s === 'fasted').length;
    const juz = Object.values(quranJuz).filter(Boolean).length;
    return [
      { label: 'Days with good deeds', value: daysActive, icon: 'sun' as const },
      { label: 'Fasts logged', value: fasts, icon: 'moon' as const },
      { label: "Juz' in this reading", value: juz, icon: 'book-open' as const },
      { label: "Full Qur'an readings", value: khatms, icon: 'award' as const },
    ];
  }, [deedHistory, fastLog, quranJuz, khatms]);

  return (
    <PageShell eyebrow="PROFILE" title={name}>
      <Card style={styles.identity}>
        <View style={[styles.avatar, { backgroundColor: c.primary }]}>
          <Text style={[styles.avatarText, { color: c.primaryForeground }]}>{initial}</Text>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={[styles.name, { color: c.foreground }]}>{email ?? 'Guest'}</Text>
          <Text style={[styles.caption, { color: c.mutedForeground }]}>
            {email
              ? 'Progress syncs to your account.'
              : 'Your progress is saved on this device.'}
          </Text>
        </View>
      </Card>

      <SectionTitle title="Milestones" />
      <View style={styles.grid}>
        {stats.map((s) => (
          <Card key={s.label} style={styles.stat}>
            <Feather name={s.icon} size={16} color={c.accent} />
            <Text style={[styles.statValue, { color: c.foreground }]}>{s.value}</Text>
            <Text style={[styles.caption, { color: c.mutedForeground }]}>{s.label}</Text>
          </Card>
        ))}
      </View>

      <SectionTitle
        title="Checklist"
        subtitle={
          gender
            ? `Your Ramadan checklist is tailored for ${gender === 'male' ? 'men' : 'women'}.`
            : 'Choose a checklist on the Ramadan tab.'
        }
      />
      <View style={{ flexDirection: 'row' }}>
        <GhostButton
          testID="profile-change-checklist"
          icon="refresh-cw"
          label={gender ? 'Change checklist' : 'Choose checklist'}
          onPress={() => {
            setGender(null);
            router.replace('/(tabs)/home');
          }}
        />
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 12 },
  avatar: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.display, fontSize: 22 },
  name: { fontFamily: fonts.bodySemi, fontSize: 16 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { width: '48%', flexGrow: 1, gap: 6, padding: 14 },
  statValue: { fontFamily: fonts.display, fontSize: 26, lineHeight: 32 },
});
