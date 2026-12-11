import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
} from 'react-native';

import { PageShell } from '@/components/PageShell';
import { Card, haptic, openLink } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

const INVITE_MESSAGE =
  'Join me on Ramadan Companion to prepare for Ramadan and build meaningful daily habits.';
const APP_URL = 'https://ramadancompanion.replit.app/ramadan-landing/';

export default function InviteScreen() {
  const c = useColors();
  const [status, setStatus] = useState<string | null>(null);

  const share = async () => {
    haptic();
    setStatus(null);
    const message = `${INVITE_MESSAGE}\n\n${APP_URL}`;
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({ title: 'Ramadan Companion', text: message });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(message);
          setStatus('App link copied. Paste it into WhatsApp or another app.');
        } else {
          setStatus(`Copy this app link to share: ${APP_URL}`);
        }
        return;
      }
      await Share.share({ message, title: 'Ramadan Companion' });
    } catch {
      setStatus('Sharing was not completed. Please try again.');
    }
  };

  return (
    <PageShell
      eyebrow="SPREAD GOODNESS"
      title="Share the app"
      lead="Send Ramadan Companion to a friend using WhatsApp, Messages or another app."
    >
      <Card style={styles.quote}>
        <Text style={[styles.arabic, { color: c.accent }]}>
          مَنْ دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ
        </Text>
        <Text style={[styles.body, { color: c.foreground }]}>
          “Whoever guides someone to goodness will have a reward like the one who does it.”
        </Text>
        <Pressable
          testID="invite-hadith-source"
          accessibilityRole="link"
          accessibilityLabel="Sahih Muslim 1893"
          accessibilityHint="Opens the cited hadith."
          onPress={() => {
            openLink('https://sunnah.com/muslim:1893');
          }}
        >
          <Text style={[styles.source, { color: c.mutedForeground }]}>Sahih Muslim 1893</Text>
        </Pressable>
      </Card>

      <Pressable
        testID="invite-share"
        accessibilityRole="button"
        accessibilityHint="Opens your device share sheet so you can send the app link."
        onPress={() => void share()}
        style={({ pressed }) => [
          styles.shareBtn,
          { backgroundColor: c.primary, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Feather name="share-2" size={17} color={c.primaryForeground} />
        <Text style={[styles.shareText, { color: c.primaryForeground }]}>Share Ramadan Companion</Text>
      </Pressable>
      {status ? (
        <Text accessibilityLiveRegion="polite" style={[styles.status, { color: c.mutedForeground }]}>
          {status}
        </Text>
      ) : null}

    </PageShell>
  );
}

const styles = StyleSheet.create({
  quote: { gap: 10, marginTop: 12 },
  arabic: { fontFamily: fonts.arabic, fontSize: 22, lineHeight: 40, textAlign: 'right' },
  body: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 22 },
  source: { fontFamily: fonts.bodySemi, fontSize: 12, textDecorationLine: 'underline' },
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
});
