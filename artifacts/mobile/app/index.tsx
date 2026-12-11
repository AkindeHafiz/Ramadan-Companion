import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useAuth } from '@clerk/expo';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PaletteSwitch, ThemeToggle } from '@/components/ui';
import { BrandLockup } from '@/components/BrandMark';
import { AUTH_ENABLED } from '@/constants/features';

export default function WelcomeScreen() {
  const { isSignedIn } = useAuth();
  const router = useRouter();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const { width, height } = useWindowDimensions();
  const compact = width < 380;
  const styles = createStyles(colors, compact, width, height, topInset, bottomInset);

  if (isSignedIn) return <Redirect href="/(tabs)/overview" />;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.screen, { paddingTop: topInset, paddingBottom: bottomInset + 24 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <BrandLockup size={44} compact={compact} />
        <View style={styles.appearanceControls}>
          <PaletteSwitch />
          <ThemeToggle />
        </View>
      </View>

      <View style={styles.heroContent}>
        <View style={styles.moonScene}>
          <View style={styles.sceneHalo} />
          <View style={styles.sceneArch} />
          <View pointerEvents="none" style={styles.starOne}>
            <Svg width={9} height={9} viewBox="0 0 24 24">
              <Path d="M12 0 14.8 9.2 24 12 14.8 14.8 12 24 9.2 14.8 0 12 9.2 9.2Z" fill={colors.foreground} />
            </Svg>
          </View>
          <View pointerEvents="none" style={styles.starTwo}>
            <Svg width={7} height={7} viewBox="0 0 24 24">
              <Path d="M12 0 14.8 9.2 24 12 14.8 14.8 12 24 9.2 14.8 0 12 9.2 9.2Z" fill={colors.foreground} />
            </Svg>
          </View>
          <View pointerEvents="none" style={styles.starThree}>
            <Svg width={8} height={8} viewBox="0 0 24 24">
              <Path d="M12 0 14.8 9.2 24 12 14.8 14.8 12 24 9.2 14.8 0 12 9.2 9.2Z" fill={colors.foreground} />
            </Svg>
          </View>
          <View pointerEvents="none" style={styles.starFour}>
            <Svg width={6} height={6} viewBox="0 0 24 24">
              <Path d="M12 0 14.8 9.2 24 12 14.8 14.8 12 24 9.2 14.8 0 12 9.2 9.2Z" fill={colors.foreground} />
            </Svg>
          </View>
          <View pointerEvents="none" style={styles.birdOne}>
            <Svg width={28} height={14} viewBox="0 0 32 16">
              <Path d="M1 11C5 5 10 4 16 10c6-6 11-5 15 1-6-3-10-2-15 3-5-5-9-6-15-3Z" fill={colors.foreground} />
            </Svg>
          </View>
          <View pointerEvents="none" style={styles.birdTwo}>
            <Svg width={20} height={10} viewBox="0 0 32 16">
              <Path d="M1 11C5 5 10 4 16 10c6-6 11-5 15 1-6-3-10-2-15 3-5-5-9-6-15-3Z" fill={colors.foreground} />
            </Svg>
          </View>
          <View style={styles.crescent}>
            <View style={styles.crescentCutout} />
          </View>
        </View>

        <View style={styles.heroCopy}>
          <View style={styles.titleStack}>
            <Text style={styles.titleLineOne}>A smarter way to</Text>
            <Text style={styles.titleLineTwo}>
              prepare for <Text style={styles.titleAccent}>Ramadan</Text>
            </Text>
          </View>
          <Text style={styles.description}>And stay committed throughout.</Text>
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
                <Feather name="arrow-up-right" size={17} color={colors.background} />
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
              <Feather name="arrow-up-right" size={17} color={colors.background} />
            </Pressable>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function createStyles(
  c: ReturnType<typeof useColors>,
  compact: boolean,
  screenWidth: number,
  screenHeight: number,
  topInset: number,
  bottomInset: number,
) {
  const pageBackground = c.isDark ? c.background : c.muted;
  const horizontalPadding = 18;
  const contentWidth = Math.min(screenWidth - horizontalPadding * 2, 400);
  const copyWidth = contentWidth - 4;
  const compactCopy = copyWidth < 370;
  const narrowCopy = copyWidth < 300;
  const topBarHeight = 44;
  const heroMarginTop = compact ? 18 : 28;
  const sceneHeight = Math.min(220, Math.max(150, screenHeight * 0.205));
  const sceneWidth = Math.min(contentWidth, contentWidth * 0.59);
  const targetSceneTop = screenHeight * 0.22;
  const heroStart = topInset + topBarHeight + heroMarginTop;
  const heroPaddingTop = Math.max(
    compact ? 12 : 16,
    targetSceneTop - heroStart,
  );
  const actionsMarginTop = screenHeight * 0.09 + (compactCopy ? 8 : 11);

  return StyleSheet.create({
    scroll: { flex: 1, backgroundColor: pageBackground },
    screen: {
      flexGrow: 1,
      backgroundColor: pageBackground,
      paddingHorizontal: horizontalPadding,
      justifyContent: 'flex-start',
      minHeight: screenHeight,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    appearanceControls: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 0 },
    brandName: { color: c.foreground, fontFamily: fonts.bodyBold, fontSize: 9.5, lineHeight: 12, letterSpacing: 1.1 },
    brandNameCompact: { fontSize: 8, lineHeight: 10, letterSpacing: 0.6 },
    heroContent: {
      flex: 1,
      width: '100%',
      alignSelf: 'center',
      maxWidth: 400,
      justifyContent: 'flex-start',
      marginTop: heroMarginTop,
      paddingTop: heroPaddingTop,
    },
    heroCopy: {
      alignItems: 'center',
      alignSelf: 'center',
      width: '100%',
      marginTop: compact ? 12 : 16,
    },
    moonScene: {
      width: sceneWidth,
      height: sceneHeight,
      alignSelf: 'center',
      position: 'relative',
    },
    sceneHalo: {
      position: 'absolute',
      width: '48%',
      aspectRatio: 1,
      top: '1%',
      right: '14%',
      borderRadius: 999,
      borderWidth: 1,
      borderColor: c.primary,
      opacity: 0.48,
    },
    sceneArch: {
      position: 'absolute',
      width: '63%',
      height: '91%',
      right: '10%',
      bottom: 0,
      borderWidth: 1,
      borderColor: c.primary,
      opacity: 0.56,
      borderBottomWidth: 0,
      borderTopLeftRadius: 120,
      borderTopRightRadius: 120,
    },
    crescent: {
      position: 'absolute',
      width: compact ? 68 : 76,
      height: compact ? 68 : 76,
      borderRadius: compact ? 34 : 38,
      backgroundColor: c.heroCompleteStart,
      overflow: 'hidden',
      top: '8%',
      right: '30%',
    },
    crescentCutout: {
      position: 'absolute',
      width: compact ? 64 : 72,
      height: compact ? 64 : 72,
      borderRadius: compact ? 32 : 36,
      backgroundColor: pageBackground,
      top: compact ? -12 : -13,
      left: compact ? 22 : 25,
    },
    starOne: { position: 'absolute', top: '5%', right: '47%' },
    starTwo: { position: 'absolute', top: '21%', left: '13%' },
    starThree: { position: 'absolute', top: '34%', right: '7%' },
    starFour: { position: 'absolute', top: '47%', left: '39%' },
    birdOne: { position: 'absolute', top: '43%', left: '10%' },
    birdTwo: { position: 'absolute', top: '54%', left: '48%' },
    titleStack: { alignItems: 'center' },
    titleLineOne: {
      color: c.foreground,
      fontFamily: fonts.display,
      fontSize: narrowCopy ? 25 : compactCopy ? 27 : 31,
      lineHeight: narrowCopy ? 31 : compactCopy ? 34 : 38,
      textAlign: 'center',
    },
    titleLineTwo: {
      color: c.foreground,
      fontFamily: fonts.display,
      fontSize: narrowCopy ? 22 : compactCopy ? 24 : 29,
      lineHeight: narrowCopy ? 27 : compactCopy ? 30 : 35,
      textAlign: 'center',
    },
    titleAccent: { color: c.primary },
    description: {
      color: c.accent,
      fontFamily: fonts.bodySemi,
      fontSize: narrowCopy ? 13 : compactCopy ? 14 : 16,
      lineHeight: narrowCopy ? 19 : compactCopy ? 20 : 22,
      marginTop: narrowCopy ? 7 : compactCopy ? 8 : 10,
      maxWidth: 340,
      textAlign: 'center',
    },
    actions: { gap: 8, marginTop: actionsMarginTop, marginBottom: 4 },
    primaryButton: {
      minHeight: 68,
      borderRadius: c.radius,
      backgroundColor: c.foreground,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
    },
    primaryButtonText: { color: c.background, fontFamily: fonts.bodyBold, fontSize: 14 },
    signInLink: { alignSelf: 'center', paddingVertical: 10 },
    signInText: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 12 },
    signInEmphasis: { color: c.primary, fontFamily: fonts.bodyBold },
    pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  });
}
