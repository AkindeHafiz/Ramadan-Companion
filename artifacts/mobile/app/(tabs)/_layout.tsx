import { fonts } from '@/constants/fonts';
import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { ArchIcon } from '@/components/Ornaments';
import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Redirect, Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useAuth } from '@clerk/expo';
import { useApp } from '@/context/AppContext';
import { useReminderSync } from '@/lib/reminders';
import { AUTH_ENABLED } from '@/constants/features';

/** Keeps scheduled reminders in sync whichever tab opens first */
function ReminderSync() {
  const { loaded, reminders } = useApp();
  useReminderSync(reminders, loaded);
  return null;
}

// iOS 26: native tabs with liquid glass.
function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="overview">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
        />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="improve">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'chart.line.uptrend.xyaxis', selected: 'chart.line.uptrend.xyaxis' }}
        />
        <NativeTabs.Trigger.Label>Self-improvement</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'building.columns', selected: 'building.columns.fill' }}
        />
        <NativeTabs.Trigger.Label>Ramadan</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const isDark = colors.isDark;
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        headerShown: false,
        tabBarLabelStyle: { fontFamily: fonts.bodySemi, fontSize: 11 },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: isIOS ? 'transparent' : colors.card,
          borderTopWidth: isWeb ? 1 : 0,
          borderTopColor: colors.border,
          elevation: 0,
          ...(isWeb ? { height: 84 } : {}),
        },
        tabBarBackground: () =>
          isIOS ? (
            <BlurView
              intensity={100}
              tint={isDark ? 'dark' : 'light'}
              style={StyleSheet.absoluteFill}
            />
          ) : isWeb ? (
            <View
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: colors.card },
              ]}
            />
          ) : null,
      }}
    >
      <Tabs.Screen
        name="overview"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) =>
            <Feather name="home" size={21} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="improve"
        options={{
          title: 'Self-improvement',
          tabBarIcon: ({ color }) =>
            <Feather name="trending-up" size={21} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="home"
        options={{
          title: 'Ramadan',
          tabBarIcon: ({ color, focused }) =>
            <ArchIcon size={24} color={color as string} filled={focused} />,
        }}
      />
    </Tabs>
  );
}

export default function TabLayout() {
  const { isSignedIn } = useAuth();

  if (AUTH_ENABLED && !isSignedIn) return <Redirect href="/sign-in" />;
  return (
    <>
      <ReminderSync />
      {isLiquidGlassAvailable() ? <NativeTabLayout /> : <ClassicTabLayout />}
    </>
  );
}
