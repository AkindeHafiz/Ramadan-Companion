import { Feather } from '@expo/vector-icons';
import { useAuth } from '@clerk/expo';
import { type Href, useRouter } from 'expo-router';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptic } from '@/components/ui';
import { AUTH_ENABLED } from '@/constants/features';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

type Item = {
  href: Href;
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  caption: string;
  testID: string;
};

const ITEMS: Item[] = [
  { href: '/(tabs)/overview', icon: 'home', label: 'Home', caption: 'Return to the main overview', testID: 'menu-home' },
  { href: '/profile', icon: 'user', label: 'Profile', caption: 'Your details and milestones', testID: 'menu-profile' },
  { href: '/dashboard', icon: 'bar-chart-2', label: 'Dashboard', caption: 'Daily progress and your Ramadan summary', testID: 'menu-dashboard' },
  { href: '/invite', icon: 'gift', label: 'Invite a friend', caption: 'Spread goodness and earn a badge', testID: 'menu-invite' },
  { href: '/settings', icon: 'bell', label: 'Reminders & backup', caption: 'Notifications and your saved data', testID: 'menu-settings' },
];

export default function MenuScreen() {
  const c = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isSignedIn, signOut } = useAuth();
  const topPad = Platform.OS === 'web' ? 24 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/overview');
  };

  const go = (href: Href) => {
    haptic();
    router.replace(href);
  };

  return (
    <View style={[styles.screen, { backgroundColor: c.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingTop: topPad + 16, paddingBottom: bottomPad + 24, paddingHorizontal: 20 }}
      >
        <View style={styles.head}>
          <View>
            <Text style={[styles.eyebrow, { color: c.accentForeground }]}>RAMADAN COMPANION</Text>
            <Text style={[styles.title, { color: c.foreground }]}>Menu</Text>
          </View>
          <Pressable
            testID="menu-close"
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            hitSlop={8}
            onPress={close}
            style={({ pressed }) => [
              styles.close,
              { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <Feather name="x" size={18} color={c.foreground} />
          </Pressable>
        </View>

        <View style={[styles.list, { backgroundColor: c.card, borderColor: c.border }]}>
          {ITEMS.map((item, idx) => (
            <Pressable
              key={item.testID}
              testID={item.testID}
              accessibilityRole="button"
              onPress={() => go(item.href)}
              style={({ pressed }) => [
                styles.row,
                {
                  borderTopWidth: idx === 0 ? 0 : StyleSheet.hairlineWidth,
                  borderTopColor: c.border,
                  backgroundColor: pressed ? c.muted : 'transparent',
                },
              ]}
            >
              <View style={[styles.icon, { backgroundColor: c.secondary }]}>
                <Feather name={item.icon} size={17} color={c.secondaryForeground} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.label, { color: c.foreground }]}>{item.label}</Text>
                <Text style={[styles.caption, { color: c.mutedForeground }]}>{item.caption}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={c.mutedForeground} />
            </Pressable>
          ))}
        </View>

        {AUTH_ENABLED && isSignedIn ? (
          <Pressable
            testID="menu-sign-out"
            accessibilityRole="button"
            onPress={async () => {
              haptic();
              await signOut();
              router.dismissAll();
              router.replace('/');
            }}
            style={({ pressed }) => [
              styles.signOut,
              { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <Feather name="log-out" size={17} color={c.destructive} />
            <Text style={[styles.label, { color: c.destructive }]}>Log out</Text>
          </Pressable>
        ) : (
          <View style={[styles.note, { backgroundColor: c.accentSoft }]}>
            <Feather name="info" size={15} color={c.accentForeground} />
            <Text style={[styles.caption, { color: c.accentForeground, flex: 1 }]}>
              You're using the app as a guest. Accounts, sign-in and log out will arrive with the public release.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 22 },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 2.2 },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 42 },
  close: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  list: { borderWidth: 1, borderRadius: 22, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 15 },
  icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bodySemi, fontSize: 15 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 15,
    marginTop: 16,
  },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 16, padding: 14, marginTop: 16 },
});
