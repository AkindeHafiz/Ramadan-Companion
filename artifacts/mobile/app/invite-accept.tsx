import { Redirect, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui';
import { PageShell } from '@/components/PageShell';
import { AUTH_ENABLED } from '@/constants/features';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

export default function InviteAcceptScreen() {
  const colors = useColors();
  const { ref } = useLocalSearchParams<{ ref?: string | string[] }>();
  const referralCode = Array.isArray(ref) ? ref[0] : ref;
  const validCode =
    typeof referralCode === 'string' && /^[A-Za-z0-9_-]{8,32}$/.test(referralCode)
      ? referralCode
      : null;

  if (AUTH_ENABLED) {
    return (
      <Redirect
        href={validCode ? { pathname: '/sign-up', params: { ref: validCode } } : '/sign-up'}
      />
    );
  }

  return (
    <PageShell
      eyebrow="SPREAD GOODNESS"
      title={validCode ? 'You’re invited' : 'Invitation link'}
      lead={
        validCode
          ? 'A friend invited you to build good habits with Ramadan Companion.'
          : 'This invitation does not include a valid code. Ask your friend to send a fresh link.'
      }
    >
      <Card style={styles.card}>
        <Text style={[styles.heading, { color: colors.foreground }]}>
          {validCode ? 'Keep your invitation code' : 'We could not find your code'}
        </Text>
        <Text style={[styles.copy, { color: colors.mutedForeground }]}>
          {validCode
            ? 'Account sign-up is not open yet. Save this code and use it when registration becomes available.'
            : 'A valid invitation code is 8–32 characters. Ask your friend to resend the invitation.'}
        </Text>
        {validCode ? (
          <View style={[styles.codeBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Text selectable style={[styles.code, { color: colors.foreground }]}>
              {validCode}
            </Text>
          </View>
        ) : null}
      </Card>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, marginTop: 12 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 16 },
  copy: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21 },
  codeBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  code: { fontFamily: fonts.bodyBold, fontSize: 16, letterSpacing: 1.2 },
});
