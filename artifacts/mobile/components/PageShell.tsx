import { Feather } from '@expo/vector-icons';
import { useAuth } from '@clerk/expo';
import { Redirect, useRouter } from 'expo-router';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Backdrop, haptic } from '@/components/ui';
import { AUTH_ENABLED } from '@/constants/features';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

/** Full page opened from the menu, with a back button and a title block. */
export function PageShell({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isSignedIn } = useAuth();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  if (AUTH_ENABLED && !isSignedIn) return <Redirect href="/sign-in" />;

  return (
    <Backdrop>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingBottom: bottomPad + 40,
          paddingHorizontal: 18,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          testID="page-back"
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
          onPress={() => {
            haptic();
            if (router.canGoBack()) router.back();
            else router.replace('/(tabs)/improve');
          }}
          style={({ pressed }) => [
            styles.back,
            { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <Feather name="arrow-left" size={18} color={c.foreground} />
        </Pressable>
        <Text style={[styles.eyebrow, { color: c.accentForeground }]}>{eyebrow}</Text>
        <Text style={[styles.title, { color: c.foreground }]}>{title}</Text>
        {lead ? <Text style={[styles.lead, { color: c.mutedForeground }]}>{lead}</Text> : null}
        <View style={{ marginTop: 8 }}>{children}</View>
      </ScrollView>
    </Backdrop>
  );
}

const styles = StyleSheet.create({
  back: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 2.2, marginBottom: 2 },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 42 },
  lead: { fontFamily: fonts.body, fontSize: 14.5, lineHeight: 22, marginTop: 4, maxWidth: 340 },
});
