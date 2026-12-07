import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { PageShell } from '@/components/PageShell';
import { StarShape } from '@/components/Ornaments';
import { Card, SectionTitle, haptic } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

const INVITE_MESSAGE =
  'I have been using Ramadan Companion to keep up my prayers, Qur’an reading and fasting all year round. ' +
  'Join me. The Prophet ﷺ said: “Whoever guides someone to goodness will have a reward like the one who does it.” (Muslim)';

export default function InviteScreen() {
  const c = useColors();
  const [status, setStatus] = useState<string | null>(null);

  const share = async () => {
    haptic();
    setStatus(null);
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({ title: 'Ramadan Companion', text: INVITE_MESSAGE });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(INVITE_MESSAGE);
          setStatus('Invitation copied. Paste it into a message to a friend.');
        }
        return;
      }
      await Share.share({ message: INVITE_MESSAGE, title: 'Ramadan Companion' });
    } catch {
      setStatus('Sharing was not completed. Please try again.');
    }
  };

  return (
    <PageShell
      eyebrow="SPREAD GOODNESS"
      title="Invite a friend"
      lead="Guiding someone to a good habit brings a reward like theirs, without reducing their own."
    >
      <Card style={styles.quote}>
        <Text style={[styles.arabic, { color: c.accent }]}>
          مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ
        </Text>
        <Text style={[styles.body, { color: c.foreground }]}>
          “Whoever guides someone to goodness will have a reward like the one who does it.”
        </Text>
        <Text style={[styles.source, { color: c.mutedForeground }]}>Sahih Muslim 1893</Text>
      </Card>

      <Pressable
        testID="invite-share"
        accessibilityRole="button"
        onPress={() => void share()}
        style={({ pressed }) => [
          styles.shareBtn,
          { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Feather name="share-2" size={17} color={c.primaryForeground} />
        <Text style={[styles.shareText, { color: c.primaryForeground }]}>Share an invitation</Text>
      </Pressable>
      {status ? (
        <Text accessibilityLiveRegion="polite" style={[styles.status, { color: c.mutedForeground }]}>
          {status}
        </Text>
      ) : null}

      <SectionTitle title="Your badge" />
      <Card style={styles.badgeCard}>
        <StarShape size={58} fill={c.secondary} stroke={c.border} strokeWidth={1}>
          <Feather name="lock" size={18} color={c.mutedForeground} />
        </StarShape>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[styles.badgeTitle, { color: c.foreground }]}>Spreading Goodness</Text>
          <Text style={[styles.caption, { color: c.mutedForeground }]}>
            Earned when someone you invite creates and verifies an account. Invitation tracking
            begins when accounts launch.
          </Text>
        </View>
      </Card>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  quote: { gap: 10, marginTop: 12 },
  arabic: { fontFamily: fonts.arabic, fontSize: 22, lineHeight: 40, textAlign: 'right' },
  body: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 22 },
  source: { fontFamily: fonts.bodySemi, fontSize: 12 },
  shareBtn: {
    marginTop: 16,
    minHeight: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  shareText: { fontFamily: fonts.bodyBold, fontSize: 15 },
  status: { fontFamily: fonts.body, fontSize: 12.5, marginTop: 10, textAlign: 'center' },
  badgeCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badgeTitle: { fontFamily: fonts.bodySemi, fontSize: 16 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
});
