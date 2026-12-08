import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useAuth } from '@clerk/expo';
import React from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
  const styles = createStyles(colors, compact, width);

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
            <Text style={[styles.brandName, compact && styles.brandNameCompact]}>
              RAMADAN
            </Text>
            <Text style={[styles.brandName, compact && styles.brandNameCompact]}>
              COMPANION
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
          <View style={styles.sceneHalo} />
          <View style={styles.sceneArch} />
          <View style={[styles.star, styles.starOne]} />
          <View style={[styles.star, styles.starTwo]} />
          <View style={[styles.star, styles.starThree]} />
          <View style={styles.crescent}>
            <View style={styles.crescentCutout} />
          </View>
          <Text style={styles.arabic} accessibilityLabel="Ramadan Kareem">رمضان كريم</Text>
        </View>

        <View style={styles.heroCopy}>
          <Image
            source={require('../assets/images/companion-logo.png')}
            resizeMode="contain"
            accessible={false}
            style={styles.logoWatermark}
          />
          <Text style={[styles.title, compact && styles.titleCompact, styles.heroText]}>
            A gentler way{'\n'}to get ready for{'\n'}<Text style={styles.titleAccent}>Ramadan</Text>
          </Text>
          <Text style={[styles.description, styles.heroText]}>and stay committed throughout Ramadan.</Text>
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

function createStyles(c: ReturnType<typeof useColors>, compact: boolean, screenWidth: number) {
  const pageBackground = c.isDark ? c.background : c.muted;
  const horizontalPadding = compact ? 20 : 24;
  const contentWidth = Math.min(screenWidth - horizontalPadding * 2, 400);
  const sceneSize = compact ? Math.min(contentWidth, 300) : contentWidth;

  return StyleSheet.create({
    scroll: { flex: 1, backgroundColor: pageBackground },
    screen: {
      flexGrow: 1,
      backgroundColor: pageBackground,
      paddingHorizontal: horizontalPadding,
      justifyContent: 'space-between',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
    brandCopy: { flexShrink: 1, justifyContent: 'center', gap: 1 },
    appearanceControls: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 0 },
    brandName: { color: c.foreground, fontFamily: fonts.bodyBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.1 },
    brandNameCompact: { fontSize: 8, lineHeight: 10, letterSpacing: 0.6 },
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
      position: 'relative',
      overflow: 'visible',
    },
    logoWatermark: {
      position: 'absolute',
      width: compact ? 248 : 276,
      height: compact ? 248 : 276,
      left: '50%',
      marginLeft: compact ? -124 : -138,
      top: compact ? -26 : -34,
      opacity: 0.075,
      zIndex: 0,
    },
    heroText: { zIndex: 1 },
    moonScene: {
      width: sceneSize,
      aspectRatio: 1,
      alignSelf: 'center',
      backgroundColor: c.secondary,
      borderRadius: 26,
      borderWidth: 1,
      borderColor: c.border,
      overflow: 'hidden',
      position: 'relative',
    },
    sceneHalo: {
      position: 'absolute',
      width: '36%',
      aspectRatio: 1,
      top: '3%',
      right: '17%',
      borderRadius: 999,
      borderWidth: 1,
      borderColor: c.border,
    },
    sceneArch: {
      position: 'absolute',
      width: '52%',
      height: '92%',
      right: '8%',
      bottom: 0,
      borderWidth: 1,
      borderColor: c.input,
      borderBottomWidth: 0,
      borderTopLeftRadius: 100,
      borderTopRightRadius: 100,
    },
    crescent: {
      position: 'absolute',
      width: compact ? 72 : 80,
      height: compact ? 72 : 80,
      borderRadius: compact ? 36 : 40,
      backgroundColor: c.heroCompleteStart,
      overflow: 'hidden',
      top: '10%',
      right: '24%',
    },
    crescentCutout: {
      position: 'absolute',
      width: compact ? 68 : 76,
      height: compact ? 68 : 76,
      borderRadius: compact ? 34 : 38,
      backgroundColor: c.secondary,
      top: compact ? -12 : -14,
      left: compact ? 24 : 27,
    },
    star: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: c.mutedForeground, opacity: 0.65 },
    starOne: { top: '30%', left: '39%' },
    starTwo: { top: '52%', right: '10%', width: 3, height: 3 },
    starThree: { top: '14%', right: '37%', width: 3, height: 3 },
    arabic: {
      position: 'absolute',
      left: '5%',
      bottom: '8%',
      fontFamily: fonts.arabic,
      fontSize: compact ? 24 : 26,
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
