import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { Redirect, useRouter } from 'expo-router';
import { useAuth } from '@clerk/expo';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PaletteSwitch, ThemeToggle } from '@/components/ui';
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
    <View style={[styles.screen, { paddingTop: topInset + 16, paddingBottom: bottomInset + 18 }]}>
      <View style={styles.topBar}>
        <View style={styles.brandLockup}>
          <View style={styles.brandMark}>
            <Feather name="moon" size={17} color={colors.primaryForeground} />
          </View>
          <View style={styles.brandCopy}>
            <Text numberOfLines={1} style={[styles.brandName, compact && styles.brandNameCompact]}>
              RAMADAN COMPANION
            </Text>
            <Text numberOfLines={1} style={styles.editionText}>A little more present</Text>
          </View>
        </View>
        <View style={styles.appearanceControls}>
          <PaletteSwitch />
          <ThemeToggle />
        </View>
      </View>

      <View style={styles.hero}>
        <View style={styles.moonScene} accessibilityElementsHidden>
          <View style={styles.haloOuter} />
          <View style={styles.haloInner} />
          <View style={styles.moon}>
            <View style={styles.moonCutout} />
          </View>
          <View style={[styles.star, styles.starOne]} />
          <View style={[styles.star, styles.starTwo]} />
          <View style={[styles.star, styles.starThree]} />
          <View style={styles.horizon} />
          <View style={styles.arch}>
            <View style={styles.archInner} />
          </View>
          <View style={styles.sceneGround} />
          <Text style={styles.arabic} accessibilityLabel="Ramadan Kareem">رمضان كريم</Text>
        </View>

        <View style={styles.copy}>
          <Text style={styles.kicker}>A GENTLER WAY TO GET READY</Text>
          <Text style={styles.title}>Make room{'\n'}for what matters.</Text>
          <Text style={styles.description}>
            Prepare for Ramadan, then keep daily worship, Qur’an and fasting close all year round.
          </Text>
        </View>
      </View>

      <View style={styles.featureStrip}>
        <Feature icon="check-circle" title="Prepare" detail="A readiness checklist" colors={colors} />
        <View style={styles.featureDivider} />
        <Feature icon="book-open" title="Keep close" detail="Qur’an & daily deeds" colors={colors} />
        <View style={styles.featureDivider} />
        <Feature icon="sunrise" title="Find rhythm" detail="Fasts & reminders" colors={colors} />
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
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryButtonText}>I already have an account</Text>
            </Pressable>
            <Text style={styles.footnote}>Your progress syncs securely to your account.</Text>
          </>
        ) : (
          <>
            <Pressable
              testID="welcome-continue-as-guest"
              accessibilityRole="button"
              onPress={() => router.replace('/(tabs)/overview')}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.primaryButtonText}>Continue without an account</Text>
              <Feather name="arrow-up-right" size={17} color={colors.primaryForeground} />
            </Pressable>
            <Text style={styles.footnote}>
              Your progress stays on this device. Accounts will be introduced later.
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

function Feature({ icon, title, detail, colors }: {
  icon: React.ComponentProps<typeof Feather>['name'];
  title: string;
  detail: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={stylesFeature.item}>
      <Feather name={icon} size={15} color={colors.accent} />
      <Text style={[stylesFeature.title, { color: colors.foreground }]}>{title}</Text>
      <Text style={[stylesFeature.detail, { color: colors.mutedForeground }]}>{detail}</Text>
    </View>
  );
}

const stylesFeature = StyleSheet.create({
  item: { flex: 1, gap: 5 },
  title: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  detail: { fontFamily: fonts.body, fontSize: 10.5, lineHeight: 15 },
});

function createStyles(c: ReturnType<typeof useColors>, compact: boolean) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: c.background,
      paddingHorizontal: compact ? 22 : 28,
      justifyContent: 'space-between',
      overflow: 'hidden',
    },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
    brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
    brandCopy: { flexShrink: 1 },
    appearanceControls: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 0 },
    brandMark: {
      width: 32, height: 32, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
      backgroundColor: c.primary,
    },
    brandName: { color: c.foreground, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.4 },
    brandNameCompact: { fontSize: 9, letterSpacing: 0.8 },
    editionText: { color: c.mutedForeground, fontFamily: fonts.bodyMedium, fontSize: 10, marginTop: 2 },
    hero: { flexGrow: 1, justifyContent: 'center', paddingTop: 4, paddingBottom: 12 },
    moonScene: {
      height: compact ? 228 : 250, borderRadius: 28, overflow: 'hidden',
      backgroundColor: c.secondary, position: 'relative',
      marginBottom: 24,
    },
    haloOuter: {
      position: 'absolute', width: 180, height: 180, borderRadius: 90,
      backgroundColor: c.accentSoft, top: 14, right: 28,
    },
    haloInner: {
      position: 'absolute', width: 140, height: 140, borderRadius: 70,
      backgroundColor: c.card, top: 34, right: 48,
    },
    moon: {
      position: 'absolute', width: 82, height: 82, borderRadius: 41, backgroundColor: c.heroCompleteStart,
      top: 55, right: 76, overflow: 'hidden',
    },
    moonCutout: {
      position: 'absolute', width: 76, height: 76, borderRadius: 38,
      backgroundColor: c.secondary, top: -12, left: 22,
    },
    star: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: c.warm },
    starOne: { top: 52, right: 188 }, starTwo: { top: 104, right: 37, width: 3, height: 3 },
    starThree: { top: 34, right: 60, width: 3, height: 3 },
    horizon: { position: 'absolute', height: 1, left: 0, right: 0, bottom: 68, backgroundColor: c.border },
    arch: {
      position: 'absolute', width: 112, height: 142, borderWidth: 1, borderColor: c.input,
      borderBottomWidth: 0, borderTopLeftRadius: 60, borderTopRightRadius: 60, right: 24, bottom: 0,
    },
    archInner: {
      position: 'absolute', left: 13, right: 13, top: 13, bottom: 0, borderWidth: 1,
      borderColor: c.border, borderBottomWidth: 0,
      borderTopLeftRadius: 48, borderTopRightRadius: 48,
    },
    sceneGround: {
      position: 'absolute', height: 34, left: 0, right: 0, bottom: 0,
      backgroundColor: c.muted,
    },
    arabic: {
      position: 'absolute', left: 20, bottom: 24, fontFamily: fonts.arabic, fontSize: 24,
      color: c.accentForeground,
    },
    copy: { paddingHorizontal: 2 },
    kicker: { color: c.accent, fontFamily: fonts.bodyBold, letterSpacing: 1.7, fontSize: 10, marginBottom: 8 },
    title: { color: c.foreground, fontFamily: fonts.display, fontSize: compact ? 35 : 39, lineHeight: compact ? 42 : 47 },
    description: {
      color: c.mutedForeground, fontFamily: fonts.body, fontSize: 14, lineHeight: 22,
      marginTop: 8, maxWidth: 340,
    },
    featureStrip: {
      flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderBottomWidth: 1,
      borderColor: c.border, paddingVertical: 14, marginBottom: 18,
    },
    featureDivider: { width: 1, height: 34, backgroundColor: c.border },
    actions: { gap: 9 },
    primaryButton: {
      minHeight: 54, borderRadius: 16, backgroundColor: c.primary, flexDirection: 'row',
      alignItems: 'center', justifyContent: 'center', gap: 9,
    },
    primaryButtonText: { color: c.primaryForeground, fontFamily: fonts.bodyBold, fontSize: 14 },
    secondaryButton: {
      minHeight: 50, borderRadius: 16, borderWidth: 1, borderColor: c.border,
      backgroundColor: c.card, alignItems: 'center', justifyContent: 'center',
    },
    secondaryButtonText: { color: c.foreground, fontFamily: fonts.bodySemi, fontSize: 13 },
    footnote: { textAlign: 'center', color: c.mutedForeground, fontFamily: fonts.body, fontSize: 10.5, marginTop: 4 },
    pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  });
}
