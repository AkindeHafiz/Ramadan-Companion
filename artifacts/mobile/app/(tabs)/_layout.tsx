import { fonts } from '@/constants/fonts';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { ArchIcon, LanternIcon } from '@/components/Ornaments';
import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useAuth } from '@clerk/expo';
import { Redirect } from 'expo-router';
import { useEffect } from 'react';
import { setAuthTokenGetter } from '@workspace/api-client-react';
import { itemsForGender } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useReminderSync } from '@/lib/reminders';

/** Keeps scheduled reminders in sync whichever tab opens first */
function ReminderSync() {
  const { loaded, gender, readiness, reminders } = useApp();
  const next = gender
    ? itemsForGender(gender)
        .filter((i) => !readiness[i.id])
        .sort((a, b) => a.priority - b.priority)[0]?.title ?? null
    : null;
  useReminderSync(reminders, next, loaded);
  return null;
}

// iOS 26: native tabs with liquid glass.
function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="improve">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'moon.stars', selected: 'moon.stars.fill' }}
        />
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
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
        name="improve"
        options={{
          title: 'Today',
          tabBarIcon: ({ color }) =>
            <LanternIcon size={24} color={color as string} />,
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
  const { isSignedIn, getToken } = useAuth();
  useEffect(() => {
    setAuthTokenGetter(() => getToken());
    return () => setAuthTokenGetter(null);
  }, [getToken]);

  if (!isSignedIn) return <Redirect href="/sign-in" />;
  return (
    <>
      <ReminderSync />
      {isLiquidGlassAvailable() ? <NativeTabLayout /> : <ClassicTabLayout />}
    </>
  );
}
