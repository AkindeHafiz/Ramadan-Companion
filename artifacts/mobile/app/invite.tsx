import { Feather } from '@expo/vector-icons';
import { useAuth } from '@clerk/expo';
import * as Linking from 'expo-linking';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useGetReferralSummary } from '@workspace/api-client-react';

import { PageShell } from '@/components/PageShell';
import { StarShape } from '@/components/Ornaments';
import { Card, SectionTitle, haptic, openLink } from '@/components/ui';
import { AUTH_ENABLED } from '@/constants/features';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

const INVITE_MESSAGE =
  'I have been using Ramadan Companion to keep up my prayers, Qur’an reading and fasting all year round. ' +
  'Join me in spreading goodness. The Prophet ﷺ said: “Whoever guides someone to goodness will have a reward like the one who does it.” (Sahih Muslim 1893)';
const PUBLISHED_WEB_ORIGIN = 'https://ramadancompanion.replit.app';

export default function InviteScreen() {
  const c = useColors();
  const { isSignedIn, userId } = useAuth();
  const [status, setStatus] = useState<string | null>(null);
  const referralsEnabled = AUTH_ENABLED && isSignedIn === true;
  const referrals = useGetReferralSummary({
    query: {
      enabled: referralsEnabled,
      queryKey: ['getReferralSummary', userId],
      retry: false,
    },
  });
  const referralCode = referrals.data?.referralCode;
  const referralUrl = useMemo(
    () => {
      if (!referralCode) return null;
      const origin =
        Platform.OS === 'web' && typeof window !== 'undefined'
          ? window.location.origin
          : PUBLISHED_WEB_ORIGIN;
      return `${origin}/ramadan-landing/invite?ref=${encodeURIComponent(referralCode)}`;
    },
    [referralCode],
  );

  const share = async () => {
    haptic();
    setStatus(null);
    if (!referralUrl) return;
    const appUrl =
      Platform.OS === 'web' || !referralCode
        ? null
        : Linking.createURL('invite-accept', {
            queryParams: { ref: referralCode },
          });
    const message = appUrl
      ? `${INVITE_MESSAGE}\n\nOpen in Ramadan Companion: ${appUrl}\n\nIf that does not open, use this browser link: ${referralUrl}`
      : `${INVITE_MESSAGE}\n\n${referralUrl}`;
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({ title: 'Ramadan Companion', text: message });
        } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
          await navigator.clipboard.writeText(message);
          setStatus('Invitation copied. Paste it into a message to a friend.');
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
      title="Invite a friend"
      lead="Invite someone to build a good habit with you."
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

      {!referralsEnabled ? (
        <Card style={styles.comingSoon}>
          <Feather name="info" size={16} color={c.accentForeground} />
          <Text style={[styles.caption, { color: c.accentForeground, flex: 1 }]}>
            Referral links and rewards will be available when accounts launch.
          </Text>
        </Card>
      ) : referrals.isPending ? (
        <Card style={styles.comingSoon}>
          <ActivityIndicator size="small" color={c.primary} />
          <Text style={[styles.caption, { color: c.mutedForeground, flex: 1 }]}>
            Loading your referral link…
          </Text>
        </Card>
      ) : referrals.isError || !referralUrl ? (
        <Card style={styles.retryCard}>
          <Text accessibilityLiveRegion="polite" style={[styles.caption, { color: c.destructive }]}>
            Your referral link could not load. Please try again.
          </Text>
          <Pressable
            testID="invite-retry"
            accessibilityRole="button"
            onPress={() => void referrals.refetch()}
            style={({ pressed }) => [
              styles.retryBtn,
              { borderColor: c.border, backgroundColor: c.secondary, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Feather name="refresh-cw" size={15} color={c.secondaryForeground} />
            <Text style={[styles.retryText, { color: c.secondaryForeground }]}>Try again</Text>
          </Pressable>
        </Card>
      ) : (
        <>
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
          {referrals.data ? (
            <Text style={[styles.count, { color: c.mutedForeground }]}>
              {referrals.data.referralCount} verified {referrals.data.referralCount === 1 ? 'friend' : 'friends'} invited
            </Text>
          ) : null}
        </>
      )}
      {status ? (
        <Text accessibilityLiveRegion="polite" style={[styles.status, { color: c.mutedForeground }]}>
          {status}
        </Text>
      ) : null}

      <SectionTitle title="Your badge" />
      <Card style={styles.badgeCard}>
        <StarShape
          size={58}
          fill={referrals.data?.badgeEarned ? c.accentSoft : c.secondary}
          stroke={referrals.data?.badgeEarned ? c.accent : c.border}
          strokeWidth={1}
        >
          <Feather
            name={referrals.data?.badgeEarned ? 'award' : 'lock'}
            size={18}
            color={referrals.data?.badgeEarned ? c.accentForeground : c.mutedForeground}
          />
        </StarShape>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={[styles.badgeTitle, { color: c.foreground }]}>Spreading Goodness</Text>
          <Text style={[styles.caption, { color: c.mutedForeground }]}>
            {referrals.data?.badgeEarned
              ? 'Earned for guiding a friend to goodness.'
              : 'Earned when someone you invite creates and verifies an account.'}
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
  count: { fontFamily: fonts.bodySemi, fontSize: 13, textAlign: 'center', marginTop: 10 },
  comingSoon: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 16 },
  retryCard: { gap: 10, marginTop: 16 },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  retryText: { fontFamily: fonts.bodySemi, fontSize: 13.5 },
  badgeCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  badgeTitle: { fontFamily: fonts.bodySemi, fontSize: 16 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 18 },
});
