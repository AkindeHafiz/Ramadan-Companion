import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { ReminderSettings } from '@/context/AppContext';

export const remindersSupported = Platform.OS !== 'web';

if (remindersSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Weekdays use expo's numbering: 1 = Sunday ... 7 = Saturday */
const DAYS: Record<ReminderSettings['frequency'], number[]> = {
  off: [],
  weekly: [1],
  twice: [2, 5],
};

export async function requestReminderPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Keep scheduled reminders in line with the settings and the current next step */
export function useReminderSync(settings: ReminderSettings, nextStep: string | null, loaded: boolean) {
  useEffect(() => {
    if (!remindersSupported || !loaded) return;
    let cancelled = false;
    (async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      if (cancelled || settings.frequency === 'off' || !nextStep) return;
      const perm = await Notifications.getPermissionsAsync();
      if (!perm.granted || cancelled) return;
      for (const weekday of DAYS[settings.frequency]) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Your next Ramadan step',
            body: nextStep,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday,
            hour: settings.hour,
            minute: 0,
          },
        });
      }
    })().catch(() => {
      // Scheduling can fail if permission is revoked; the settings card shows the state
    });
    return () => {
      cancelled = true;
    };
  }, [settings.frequency, settings.hour, nextStep, loaded]);
}
