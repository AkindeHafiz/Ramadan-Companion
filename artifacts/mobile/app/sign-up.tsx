import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { BrandMark } from '@/components/BrandMark';
import { AUTH_ENABLED } from '@/constants/features';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';
import { useSignUp } from '@clerk/expo';
import { Feather } from '@expo/vector-icons';
import { Redirect, type Href, Link, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SignUpScreen() {
  if (!AUTH_ENABLED) return <Redirect href="/(tabs)/overview" />;
  return <SignUpForm />;
}

function SignUpForm() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const router = useRouter();
  const { ref } = useLocalSearchParams<{ ref?: string | string[] }>();
  const { signUp, errors, fetchStatus } = useSignUp();
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const styles = createStyles(colors);
  const loading = busy || fetchStatus === 'fetching';
  const needsCode = signUp.status === 'missing_requirements'
    && signUp.unverifiedFields.includes('email_address')
    && signUp.missingFields.length === 0;
  const referralCode = (Array.isArray(ref) ? ref[0] : ref)?.trim();
  const validReferralCode =
    referralCode && /^[A-Za-z0-9_-]{8,32}$/.test(referralCode)
      ? referralCode
      : undefined;

  const finalize = async () => {
    await signUp.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setMessage('Your account needs one more step. Please continue in the app.');
          return;
        }
        router.replace(decorateUrl('/(tabs)/overview') as Href);
      },
    });
  };

  const handleCreate = async () => {
    if (!emailAddress.trim() || !password) return;
    setMessage('');
    setBusy(true);
    try {
      const result = await signUp.password({
        emailAddress: emailAddress.trim(),
        password,
        ...(validReferralCode
          ? { unsafeMetadata: { referralCode: validReferralCode } }
          : {}),
      });
      if (result.error) {
        setMessage(readableError(result.error));
        return;
      }
      const sent = await signUp.verifications.sendEmailCode();
      if (sent.error) setMessage(readableError(sent.error));
      else setMessage(`A verification code is on its way to ${emailAddress.trim()}.`);
    } catch (error) {
      setMessage(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    if (!code.trim()) return;
    setMessage('');
    setBusy(true);
    try {
      const result = await signUp.verifications.verifyEmailCode({ code: code.trim() });
      if (result.error) {
        setMessage(readableError(result.error));
        return;
      }
      if (signUp.status === 'complete') await finalize();
      else setMessage('Your email is verified, but a few account details are still needed. Contact support to continue.');
    } catch (error) {
      setMessage(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setMessage('');
    setBusy(true);
    try {
      const result = await signUp.verifications.sendEmailCode();
      if (result.error) setMessage(readableError(result.error));
      else setMessage('A fresh verification code has been sent.');
    } catch (error) {
      setMessage(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAwareScrollViewCompat
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: topInset + 14, paddingBottom: bottomInset + 26 }]}
      bottomOffset={72}
      keyboardDismissMode="interactive"
    >
      <View style={styles.topBar}>
        <Link href="/" asChild>
          <Pressable testID="signup-back" accessibilityRole="button" accessibilityLabel="Back to welcome" style={styles.backButton}>
            <Feather name="arrow-left" size={18} color={colors.foreground} />
          </Pressable>
        </Link>
        <BrandMark size={28} />
        <Text style={styles.brand}>RAMADAN COMPANION</Text>
      </View>

      <View style={styles.intro}>
        <View style={styles.iconMark}><Feather name={needsCode ? 'mail' : 'sun'} size={19} color={colors.accentForeground} /></View>
        <Text style={styles.kicker}>{needsCode ? 'ONE SMALL STEP' : 'BEGIN WITH INTENTION'}</Text>
        <Text style={styles.title}>{needsCode ? 'Check your inbox.' : 'A place for your practice.'}</Text>
        <Text style={styles.subtitle}>
          {needsCode
            ? `We sent a six-digit code to ${emailAddress}. Enter it here to confirm your email.`
            : 'Create a secure sign-in for Ramadan Companion. Your preparations, deeds and reflections stay on this device for now.'}
        </Text>
      </View>

      <View style={styles.form}>
        {needsCode ? (
          <>
            <FieldLabel text="Email verification code" colors={colors} />
            <TextInput
              testID="signup-code"
              accessibilityLabel="Email verification code"
              style={[styles.input, styles.codeInput]}
              value={code}
              onChangeText={setCode}
              placeholder="Enter your code"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              autoFocus
              maxLength={10}
              returnKeyType="done"
              onSubmitEditing={handleVerify}
            />
            <SubmitButton testID="signup-verify" label="Verify email" loading={loading} disabled={!code.trim()} onPress={handleVerify} colors={colors} />
            <Pressable testID="signup-resend-code" accessibilityRole="button" disabled={loading} onPress={handleResend} style={styles.textAction}>
              <Text style={styles.textActionLabel}>Send a new code</Text>
            </Pressable>
            <View nativeID="clerk-captcha" />
          </>
        ) : (
          <>
            <FieldLabel text="Email address" colors={colors} />
            <TextInput
              testID="signup-email"
              accessibilityLabel="Email address"
              style={styles.input}
              value={emailAddress}
              onChangeText={setEmailAddress}
              placeholder="you@example.com"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              autoComplete="email"
              returnKeyType="next"
            />
            {!!errors.fields.emailAddress?.message && <Text style={styles.fieldError}>{errors.fields.emailAddress.message}</Text>}
            <FieldLabel text="Password" colors={colors} />
            <TextInput
              testID="signup-password"
              accessibilityLabel="Password"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="At least 8 characters"
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry
              textContentType="newPassword"
              autoComplete="new-password"
              returnKeyType="done"
              onSubmitEditing={handleCreate}
            />
            {!!errors.fields.password?.message && <Text style={styles.fieldError}>{errors.fields.password.message}</Text>}
            <Text style={styles.helper}>Use a password you have not used elsewhere.</Text>
            <SubmitButton testID="signup-submit" label="Create account" loading={loading} disabled={!emailAddress.trim() || !password} onPress={handleCreate} colors={colors} />
            <View nativeID="clerk-captcha" style={styles.captcha} />
          </>
        )}

        {!!message && (
          <View
            accessibilityRole={message.toLowerCase().includes('sent') || message.toLowerCase().includes('way') ? 'text' : 'alert'}
            accessibilityLiveRegion="polite"
            style={[styles.notice, message.toLowerCase().includes('error') && styles.noticeError]}
          >
            <Feather name="info" size={15} color={colors.accentForeground} />
            <Text style={styles.noticeText}>{message}</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Already have an account?</Text>
        <Link href="/sign-in" asChild>
          <Pressable testID="signup-to-signin" accessibilityRole="link">
            <Text style={styles.footerLink}>Sign in</Text>
          </Pressable>
        </Link>
        <Text style={styles.privacy}>Your account secures sign-in. Tracker data is stored on this device and is not synced yet.</Text>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

function FieldLabel({ text, colors }: { text: string; colors: ReturnType<typeof useColors> }) {
  return <Text style={{ color: colors.foreground, fontFamily: fonts.bodySemi, fontSize: 12, marginBottom: 7 }}>{text}</Text>;
}

function SubmitButton({ testID, label, loading, disabled, onPress, colors }: {
  testID: string; label: string; loading: boolean; disabled: boolean; onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 54, borderRadius: 15, marginTop: 7, backgroundColor: colors.primary,
        alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9,
        opacity: disabled || loading ? 0.58 : pressed ? 0.84 : 1,
      })}
    >
      {loading ? <ActivityIndicator size="small" color={colors.primaryForeground} /> : null}
      <Text style={{ color: colors.primaryForeground, fontFamily: fonts.bodyBold, fontSize: 14 }}>{loading ? 'Please wait…' : label}</Text>
    </Pressable>
  );
}

function readableError(error: unknown) {
  if (error && typeof error === 'object' && 'errors' in error) {
    const entries = (error as { errors?: Array<{ longMessage?: string; message?: string }> }).errors;
    const first = entries?.[0];
    if (first?.longMessage || first?.message) return first.longMessage || first.message || 'Please try again.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'We could not complete that step. Please check your details and try again.';
}

function createStyles(c: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    content: { flexGrow: 1, paddingHorizontal: 25, justifyContent: 'space-between' },
    topBar: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    backButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: c.card, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
    brand: { fontFamily: fonts.bodyBold, color: c.mutedForeground, fontSize: 10, letterSpacing: 1.5 },
    intro: { marginTop: 28, marginBottom: 25 },
    iconMark: { width: 40, height: 40, borderRadius: 15, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
    kicker: { color: c.accent, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.7, marginBottom: 7 },
    title: { color: c.foreground, fontFamily: fonts.display, fontSize: 32, lineHeight: 39 },
    subtitle: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 21, marginTop: 7, maxWidth: 350 },
    form: { gap: 0 },
    input: { minHeight: 53, paddingHorizontal: 15, borderRadius: 14, borderWidth: 1, borderColor: c.input, backgroundColor: c.card, color: c.foreground, fontFamily: fonts.body, fontSize: 14, marginBottom: 17 },
    codeInput: { letterSpacing: 4, fontFamily: fonts.bodyBold, fontSize: 19 },
    helper: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 11, marginTop: -9, marginBottom: 15 },
    fieldError: { color: c.destructive, fontFamily: fonts.body, fontSize: 11, marginTop: -11, marginBottom: 12 },
    textAction: { alignSelf: 'center', paddingVertical: 13 },
    textActionLabel: { color: c.secondaryForeground, fontFamily: fonts.bodySemi, fontSize: 12.5 },
    captcha: { minHeight: 1 },
    notice: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', borderRadius: 12, backgroundColor: c.accentSoft, padding: 12, marginTop: 14 },
    noticeError: { backgroundColor: c.warmSurface },
    noticeText: { color: c.accentForeground, flex: 1, fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
    footer: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5, flexWrap: 'wrap', marginTop: 28 },
    footerText: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 12 },
    footerLink: { color: c.secondaryForeground, fontFamily: fonts.bodyBold, fontSize: 12 },
    privacy: { width: '100%', textAlign: 'center', color: c.mutedForeground, fontFamily: fonts.body, fontSize: 10, marginTop: 18, lineHeight: 15 },
  });
}
