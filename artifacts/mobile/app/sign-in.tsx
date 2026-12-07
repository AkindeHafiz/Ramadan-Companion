import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';
import { useSignIn } from '@clerk/expo';
import { Feather } from '@expo/vector-icons';
import { type Href, Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SignInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;
  const router = useRouter();
  const { signIn, errors, fetchStatus } = useSignIn();
  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [factor, setFactor] = useState<'email_code' | 'totp'>('email_code');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const styles = createStyles(colors);
  const loading = busy || fetchStatus === 'fetching';
  const verifyStep = signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor';

  const finalize = async () => {
    await signIn.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setMessage('Your account needs one more step. Please continue in the app.');
          return;
        }
        router.replace(decorateUrl('/(tabs)/home') as Href);
      },
    });
  };

  const handlePassword = async () => {
    if (!emailAddress.trim() || !password) return;
    setMessage('');
    setBusy(true);
    try {
      const result = await signIn.password({ emailAddress: emailAddress.trim(), password });
      if (result.error) {
        setMessage(readableError(result.error));
        return;
      }
      if (signIn.status === 'complete') {
        await finalize();
      } else if (signIn.status === 'needs_client_trust') {
        const emailFactor = signIn.supportedSecondFactors.find((item) => item.strategy === 'email_code');
        if (emailFactor) {
          setFactor('email_code');
          const sent = await signIn.mfa.sendEmailCode();
          if (sent.error) setMessage(readableError(sent.error));
          else setMessage(`A sign-in code was sent to ${emailAddress.trim()}.`);
        } else {
          setMessage('This sign-in needs an additional verification method that is not available for this account. Please contact support.');
        }
      } else if (signIn.status === 'needs_second_factor') {
        const available = signIn.supportedSecondFactors;
        if (available.some((item) => item.strategy === 'email_code')) {
          setFactor('email_code');
          const sent = await signIn.mfa.sendEmailCode();
          if (sent.error) setMessage(readableError(sent.error));
          else setMessage('Enter the email verification code to continue.');
        } else if (available.some((item) => item.strategy === 'totp')) {
          setFactor('totp');
          setMessage('Enter the code from your authenticator app.');
        } else {
          setMessage('Your account requires a second factor that this app cannot verify yet. Please contact support.');
        }
      } else {
        setMessage('We could not complete sign-in. Please review your details and try again.');
      }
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
      const result = factor === 'totp'
        ? await signIn.mfa.verifyTOTP({ code: code.trim() })
        : await signIn.mfa.verifyEmailCode({ code: code.trim() });
      if (result.error) {
        setMessage(readableError(result.error));
        return;
      }
      if (signIn.status === 'complete') await finalize();
      else setMessage('That code was accepted, but one more sign-in step is required. Please try again or contact support.');
    } catch (error) {
      setMessage(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    setMessage('');
    setBusy(true);
    try {
      const result = await signIn.mfa.sendEmailCode();
      if (result.error) setMessage(readableError(result.error));
      else setMessage('A fresh sign-in code has been sent.');
    } catch (error) {
      setMessage(readableError(error));
    } finally {
      setBusy(false);
    }
  };

  const startOver = async () => {
    await signIn.reset();
    setCode('');
    setMessage('');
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
          <Pressable testID="signin-back" accessibilityRole="button" accessibilityLabel="Back to welcome" style={styles.backButton}>
            <Feather name="arrow-left" size={18} color={colors.foreground} />
          </Pressable>
        </Link>
        <Text style={styles.brand}>RAMADAN COMPANION</Text>
      </View>

      <View style={styles.intro}>
        <View style={styles.iconMark}><Feather name={verifyStep ? 'shield' : 'moon'} size={19} color={colors.accentForeground} /></View>
        <Text style={styles.kicker}>{verifyStep ? 'A MOMENT OF CARE' : 'WELCOME BACK'}</Text>
        <Text style={styles.title}>{verifyStep ? 'Let’s make sure it’s you.' : 'Return to your rhythm.'}</Text>
        <Text style={styles.subtitle}>
          {verifyStep
            ? factor === 'totp' ? 'Enter the current code from your authenticator app.' : 'Enter the secure code sent to your email address.'
            : 'Your preparations and reflections are stored on this device and ready when you are.'}
        </Text>
      </View>

      <View style={styles.form}>
        {verifyStep ? (
          <>
            <FieldLabel text={factor === 'totp' ? 'Authenticator code' : 'Email verification code'} colors={colors} />
            <TextInput
              testID="signin-code"
              accessibilityLabel={factor === 'totp' ? 'Authenticator code' : 'Email verification code'}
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
            <SubmitButton testID="signin-verify" label="Verify and continue" loading={loading} disabled={!code.trim()} onPress={handleVerify} colors={colors} />
            {factor === 'email_code' ? (
              <Pressable testID="signin-resend-code" accessibilityRole="button" disabled={loading} onPress={resend} style={styles.textAction}>
                <Text style={styles.textActionLabel}>Send a new code</Text>
              </Pressable>
            ) : null}
            <Pressable testID="signin-start-over" accessibilityRole="button" disabled={loading} onPress={startOver} style={styles.textAction}>
              <Text style={styles.textActionLabel}>Use a different account</Text>
            </Pressable>
          </>
        ) : (
          <>
            <FieldLabel text="Email address" colors={colors} />
            <TextInput
              testID="signin-email"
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
            {!!errors.fields.identifier?.message && <Text style={styles.fieldError}>{errors.fields.identifier.message}</Text>}
            <FieldLabel text="Password" colors={colors} />
            <TextInput
              testID="signin-password"
              accessibilityLabel="Password"
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry
              textContentType="password"
              autoComplete="current-password"
              returnKeyType="done"
              onSubmitEditing={handlePassword}
            />
            {!!errors.fields.password?.message && <Text style={styles.fieldError}>{errors.fields.password.message}</Text>}
            <SubmitButton testID="signin-submit" label="Sign in" loading={loading} disabled={!emailAddress.trim() || !password} onPress={handlePassword} colors={colors} />
          </>
        )}
        {!!message && (
          <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.notice}>
            <Feather name="info" size={15} color={colors.accentForeground} />
            <Text style={styles.noticeText}>{message}</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>New to Ramadan Companion?</Text>
        <Link href="/sign-up" asChild>
          <Pressable testID="signin-to-signup" accessibilityRole="link">
            <Text style={styles.footerLink}>Create an account</Text>
          </Pressable>
        </Link>
        <Text style={styles.privacy}>Take it one day, one intention at a time.</Text>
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
    form: {},
    input: { minHeight: 53, paddingHorizontal: 15, borderRadius: 14, borderWidth: 1, borderColor: c.input, backgroundColor: c.card, color: c.foreground, fontFamily: fonts.body, fontSize: 14, marginBottom: 17 },
    codeInput: { letterSpacing: 4, fontFamily: fonts.bodyBold, fontSize: 19 },
    fieldError: { color: c.destructive, fontFamily: fonts.body, fontSize: 11, marginTop: -11, marginBottom: 12 },
    textAction: { alignSelf: 'center', paddingVertical: 11 },
    textActionLabel: { color: c.secondaryForeground, fontFamily: fonts.bodySemi, fontSize: 12.5 },
    notice: { flexDirection: 'row', gap: 9, alignItems: 'flex-start', borderRadius: 12, backgroundColor: c.accentSoft, padding: 12, marginTop: 14 },
    noticeText: { color: c.accentForeground, flex: 1, fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
    footer: { alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5, flexWrap: 'wrap', marginTop: 28 },
    footerText: { color: c.mutedForeground, fontFamily: fonts.body, fontSize: 12 },
    footerLink: { color: c.secondaryForeground, fontFamily: fonts.bodyBold, fontSize: 12 },
    privacy: { width: '100%', textAlign: 'center', color: c.mutedForeground, fontFamily: fonts.body, fontSize: 10, marginTop: 18, lineHeight: 15 },
  });
}
