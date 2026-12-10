import { Feather } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useMemo } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExternalBrowser } from '@/components/ExternalBrowser';
import { fonts } from '@/constants/fonts';
import { useColors } from '@/hooks/useColors';

export default function ExternalLinkScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { url: rawUrl } = useLocalSearchParams<{ url?: string | string[] }>();
  const requestedUrl = Array.isArray(rawUrl) ? rawUrl[0] : rawUrl;
  const url = useMemo(() => {
    if (!requestedUrl) return null;
    try {
      const parsed = new URL(requestedUrl);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
        ? parsed.toString()
        : null;
    } catch {
      return null;
    }
  }, [requestedUrl]);
  const pageTitle = useMemo(() => {
    if (!url) return 'External page';
    try {
      return new URL(url).hostname;
    } catch {
      return 'External page';
    }
  }, [url]);

  const backToApp = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/overview');
  };

  const openInBrowser = () => {
    if (url) void WebBrowser.openBrowserAsync(url);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View
        style={[
          styles.toolbar,
          {
            paddingTop: Platform.OS === 'web' ? 67 : insets.top + 8,
            borderBottomColor: colors.border,
            backgroundColor: colors.background,
          },
        ]}
      >
        <Pressable
          testID="external-link-back"
          accessibilityRole="button"
          accessibilityLabel="Back to app"
          onPress={backToApp}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.foreground }]}>Back to app</Text>
        </Pressable>

        <Text
          numberOfLines={1}
          style={[styles.pageTitle, { color: colors.mutedForeground }]}
        >
          {pageTitle}
        </Text>

        {url ? (
          <Pressable
            testID="external-link-open-browser"
            accessibilityRole="button"
            accessibilityLabel="Open in browser"
            onPress={openInBrowser}
            style={({ pressed }) => [
              styles.openButton,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <Feather name="external-link" size={17} color={colors.foreground} />
          </Pressable>
        ) : null}
      </View>

      {url ? (
        <ExternalBrowser url={url} />
      ) : (
        <View style={styles.invalidState}>
          <Feather name="alert-circle" size={24} color={colors.accent} />
          <Text style={[styles.invalidText, { color: colors.mutedForeground }]}>
            This link cannot be opened.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backButton: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  backLabel: { fontFamily: fonts.bodySemi, fontSize: 13 },
  pageTitle: { flex: 1, fontFamily: fonts.body, fontSize: 12 },
  openButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 14,
  },
  invalidState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  invalidText: { fontFamily: fonts.body, fontSize: 14, textAlign: 'center' },
});
