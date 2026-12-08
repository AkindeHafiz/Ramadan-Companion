import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useAuth } from '@clerk/expo';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PaletteSwitch, ThemeToggle } from '@/components/ui';
import { BrandMark } from '@/components/BrandMark';
import { AUTH_ENABLED } from '@/constants/features';

export default function WelcomeScreen() {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const styles = createStyles(colors, compact);

  if (isSignedIn) return <Redirect href="/(tabs)/overview" />;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.screen, { paddingTop: topInset + 14, paddingBottom: bottomInset + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <View style={styles.brandLockup}>
          <BrandMark size={44} />
          <View style={styles.brandCopy}>
            <Text numberOfLines={1} style={[styles.brandName, compact && styles.brandNameCompact]}>
              RAMADAN COMPANION
            </Text>
          </View>
        </View>
        <View style={styles.appearanceControls}>
          <PaletteSwitch />
          <ThemeToggle />
        </View>
      </View>

      <View style={styles.heroContent}>
        <View style={styles.moonScene}>
          <View style={[styles.star, styles.starOne]} />
          <View style={[styles.star, styles.starTwo]} />
          <View style={[styles.star, styles.starThree]} />
          <View style={[styles.star, styles.starFour]} />
          <View style={styles.greetingRow}>
            <Text style={styles.arabic} accessibilityLabel="Ramadan Kareem">رمضان كريم</Text>
            <View style={styles.crescent}>
              <View style={styles.crescentCutout} />
            </View>
          </View>
        </View>

        <View style={styles.heroCopy}>
          <Text style={[styles.title, compact && styles.titleCompact]}>
            A gentler way{'\n'}to get ready for{'\n'}<Text style={styles.titleAccent}>Ramadan</Text>
          </Text>
          <Text style={styles.description}>and stay committed throughout Ramadan.</Text>
        </View>
      </View>

      <View style={styles.actions}>
        {AUTH_ENABLED ? (
          <>
            <Pressable
              testID="welcome-create-account"
              accessibilityRole="button"
              onPress={() => router.push('/sign-up')}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.primaryButtonText}>Create your account</Text>
              <Feather name="arrow-up-right" size={17} color={colors.primaryForeground} />
            </Pressable>
            <Pressable
              testID="welcome-sign-in"
              accessibilityRole="button"
              onPress={() => router.push('/sign-in')}
              style={({ pressed }) => [styles.signInLink, pressed && styles.pressed]}
            >
              <Text style={styles.signInText}>Already have an account? <Text style={styles.signInEmphasis}>Sign in</Text></Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            testID="welcome-continue-as-guest"
            accessibilityRole="button"
            onPress={() => router.replace('/(tabs)/overview')}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>Get started</Text>
            <Feather name="arrow-up-right" size={17} color={colors.primaryForeground} />
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

function createStyles(c: ReturnType<typeof useColors>, compact: boolean) {
  return StyleSheet.create({
    scroll: { flex: 1, backgroundColor: c.background },
    screen: {
      flexGrow: 1,
      backgroundColor: c.background,
      paddingHorizontal: compact ? 20 : 24,
      justifyContent: 'space-between',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
    brandCopy: { flexShrink: 1 },
    appearanceControls: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 0 },
    brandName: { color: c.foreground, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
    brandNameCompact: { fontSize: 8.5, letterSpacing: 0.7 },
    heroContent: {
      width: '100%',
      alignSelf: 'center',
      maxWidth: 400,
      marginVertical: compact ? 18 : 24,
    },
    heroCopy: {
      alignItems: 'flex-start',
      paddingHorizontal: 2,
      marginTop: compact ? 20 : 24,
    },
    moonScene: {
      height: compact ? 176 : 198,
      position: 'relative',
    },
    greetingRow: {
      position: 'absolute',
      left: 10,
      top: compact ? 30 : 34,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    crescent: {
      width: compact ? 58 : 64,
      height: compact ? 58 : 64,
      borderRadius: compact ? 29 : 32,
      backgroundColor: c.heroCompleteStart,
      overflow: 'hidden',
      marginLeft: 0,
    },
    crescentCutout: {
      position: 'absolute',
      width: compact ? 54 : 60,
      height: compact ? 54 : 60,
      borderRadius: compact ? 27 : 30,
      backgroundColor: c.background,
      top: -7,
      left: -9,
    },
    star: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: c.mutedForeground, opacity: 0.65 },
    starOne: { top: 16, right: compact ? 72 : 92 },
    starTwo: { top: 51, right: 12, width: 3, height: 3 },
    starThree: { top: 112, left: compact ? 90 : 110, width: 3, height: 3 },
    starFour: { top: 84, right: compact ? 126 : 154, width: 3, height: 3 },
    arabic: {
      fontFamily: fonts.arabic,
      fontSize: compact ? 27 : 29,
      color: c.accentForeground,
      writingDirection: 'rtl',
    },
    title: {
      color: c.foreground,
      fontFamily: fonts.display,
      fontSize: 36,
      lineHeight: 43,
      textAlign: 'left',
    },
    titleCompact: { fontSize: 32, lineHeight: 38 },
    titleAccent: { color: c.primary },
    description: {
      color: c.accent,
      fontFamily: fonts.bodySemi,
      fontSize: 17,
      lineHeight: 24,
      marginTop: 10,
      maxWidth: 320,
    },
    actions: { gap: 8, marginBottom: 8 },
    primaryButton: {
      minHeight: 62,
      borderRadius: c.radius,
      backgroundColor: c.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
    },
    primaryButtonText: { color: c.primaryForeground, fontFamily: fonts.bodyBold, fontSize: 14 },
    signInLink: { alignSelf: 'center', paddingVertical: 10 },
    signInText: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 12 },
    signInEmphasis: { color: c.primary, fontFamily: fonts.bodyBold },
    pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  });
}
