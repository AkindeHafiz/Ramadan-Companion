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
            <Text numberOfLines={1} style={styles.editionText}>A gentler start to Ramadan</Text>
          </View>
        </View>
        <View style={styles.appearanceControls}>
          <PaletteSwitch />
          <ThemeToggle />
        </View>
      </View>

      <View style={styles.heroCopy}>
        <Text style={styles.kicker}>PREPARE WITH INTENTION</Text>
        <Text style={[styles.title, compact && styles.titleCompact]}>
          A gentler way to{'\n'}get ready for{'\n'}<Text style={styles.titleAccent}>Ramadan.</Text>
        </Text>
        <Text style={styles.description}>
          Get started on the right foot with a practical plan for your intentions, Qur’an, fasting and daily habits. Keep what helps beyond Ramadan.
        </Text>
      </View>

      <View
        style={styles.previewScene}
        accessibilityLabel="Preview of the Ramadan readiness checklist"
      >
        <View style={styles.previewArchOuter} />
        <View style={styles.previewArchInner} />
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewBrand}>
              <BrandMark size={22} />
              <Text style={styles.previewBrandText}>RAMADAN PLAN</Text>
            </View>
            <Text style={styles.previewStatus}>READY · 01</Text>
          </View>
          <Text style={styles.previewEyebrow}>A good place to begin</Text>
          <Text style={styles.previewTitle}>Ready for Ramadan?</Text>
          <View style={styles.previewProgressRow}>
            <View style={styles.previewProgressTrack}>
              <View style={styles.previewProgressFill} />
            </View>
            <Text style={styles.previewProgressText}>2 of 4</Text>
          </View>
          <View style={styles.previewSteps}>
            <PreviewStep label="Set one intention" colors={colors} />
            <PreviewStep label="Choose Qur’an time" colors={colors} />
            <PreviewStep label="Plan a kind act" colors={colors} />
          </View>
        </View>
      </View>

      <View style={styles.yearRoundNote}>
        <Feather name="repeat" size={14} color={colors.accent} />
        <Text style={styles.yearRoundText}>Keep the habits that help beyond Ramadan.</Text>
      </View>

      <View style={styles.featureStrip}>
        <Feature icon="check-circle" title="Prepare" detail="Your Ramadan plan" colors={colors} />
        <View style={styles.featureDivider} />
        <Feature icon="book-open" title="Make time" detail="Qur’an & daily deeds" colors={colors} />
        <View style={styles.featureDivider} />
        <Feature icon="calendar" title="Find rhythm" detail="Fasting & reminders" colors={colors} />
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
    </ScrollView>
  );
}

function PreviewStep({ label, colors }: { label: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={stylesPreview.step}>
      <View style={[stylesPreview.check, { backgroundColor: colors.primary }]}>
        <Feather name="check" size={10} color={colors.primaryForeground} />
      </View>
      <Text style={[stylesPreview.label, { color: colors.foreground }]}>{label}</Text>
    </View>
  );
}

const stylesPreview = StyleSheet.create({
  step: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 24 },
  check: { width: 16, height: 16, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bodyMedium, fontSize: 11 },
});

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
  item: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 2 },
  title: { fontFamily: fonts.bodySemi, fontSize: 11.5, textAlign: 'center' },
  detail: { fontFamily: fonts.body, fontSize: 9.5, lineHeight: 13, textAlign: 'center' },
});

function createStyles(c: ReturnType<typeof useColors>, compact: boolean) {
  return StyleSheet.create({
    scroll: { flex: 1, backgroundColor: c.background },
    screen: {
      flexGrow: 1,
      backgroundColor: c.background,
      paddingHorizontal: compact ? 20 : 24,
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 26,
    },
    brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
    brandCopy: { flexShrink: 1 },
    appearanceControls: { flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 0 },
    brandName: { color: c.foreground, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
    brandNameCompact: { fontSize: 8.5, letterSpacing: 0.7 },
    editionText: { color: c.mutedForeground, fontFamily: fonts.bodyMedium, fontSize: 10, marginTop: 2 },
    heroCopy: { paddingHorizontal: 1, marginBottom: 18 },
    kicker: {
      color: c.accent,
      fontFamily: fonts.bodyBold,
      letterSpacing: 1.5,
      fontSize: 9.5,
      marginBottom: 8,
    },
    title: {
      color: c.foreground,
      fontFamily: fonts.display,
      fontSize: 38,
      lineHeight: 43,
    },
    titleCompact: { fontSize: 33, lineHeight: 38 },
    titleAccent: { color: c.primary },
    description: {
      color: c.mutedForeground, fontFamily: fonts.body, fontSize: 14, lineHeight: 22,
      marginTop: 10, maxWidth: 360,
    },
    previewScene: {
      height: compact ? 214 : 232,
      backgroundColor: c.secondary,
      borderTopLeftRadius: 150,
      borderTopRightRadius: 150,
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      position: 'relative',
    },
    previewArchOuter: {
      position: 'absolute',
      width: compact ? 224 : 238,
      height: compact ? 212 : 228,
      bottom: 0,
      borderWidth: 1,
      borderColor: c.input,
      borderBottomWidth: 0,
      borderTopLeftRadius: 128,
      borderTopRightRadius: 128,
    },
    previewArchInner: {
      position: 'absolute',
      width: compact ? 202 : 216,
      height: compact ? 198 : 214,
      bottom: 0,
      borderWidth: 1,
      borderColor: c.border,
      borderBottomWidth: 0,
      borderTopLeftRadius: 112,
      borderTopRightRadius: 112,
    },
    previewCard: {
      width: '90%',
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: c.card,
      borderColor: c.border,
      borderWidth: 1,
      borderRadius: c.radius,
      shadowColor: c.shadow,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: c.isDark ? 0.18 : 0.1,
      shadowRadius: 14,
      elevation: 3,
    },
    previewHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderColor: c.border,
    },
    previewBrand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    previewBrandText: {
      color: c.mutedForeground,
      fontFamily: fonts.bodyBold,
      fontSize: 8,
      letterSpacing: 0.8,
    },
    previewStatus: {
      color: c.mutedForeground,
      fontFamily: fonts.bodySemi,
      fontSize: 8,
      letterSpacing: 0.7,
    },
    previewEyebrow: {
      color: c.mutedForeground,
      fontFamily: fonts.body,
      fontSize: 9,
      marginTop: 8,
    },
    previewTitle: {
      color: c.foreground,
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      marginTop: 2,
    },
    previewProgressRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
    previewProgressTrack: { height: 4, flex: 1, backgroundColor: c.muted, borderRadius: 3 },
    previewProgressFill: { width: '55%', height: 4, backgroundColor: c.primary, borderRadius: 3 },
    previewProgressText: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 8 },
    previewSteps: { marginTop: 7 },
    yearRoundNote: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      marginTop: 11,
      marginBottom: 15,
    },
    yearRoundText: { color: c.mutedForeground, fontFamily: fonts.bodyMedium, fontSize: 10.5 },
    featureStrip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 9,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: c.border,
      paddingVertical: 12,
      marginBottom: 16,
    },
    featureDivider: { width: 1, height: 38, backgroundColor: c.border },
    actions: { gap: 9 },
    primaryButton: {
      minHeight: 54,
      borderRadius: c.radius,
      backgroundColor: c.primary,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 9,
    },
    primaryButtonText: { color: c.primaryForeground, fontFamily: fonts.bodyBold, fontSize: 14 },
    secondaryButton: {
      minHeight: 48,
      borderRadius: c.radius,
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.card,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: { color: c.foreground, fontFamily: fonts.bodySemi, fontSize: 13 },
    footnote: { textAlign: 'center', color: c.mutedForeground, fontFamily: fonts.body, fontSize: 10.5, marginTop: 4 },
    pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  });
}
