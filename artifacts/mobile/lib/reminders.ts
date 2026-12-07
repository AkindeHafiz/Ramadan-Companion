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

/** Weekdays use Expo's numbering: 1 = Sunday ... 7 = Saturday */
const WEEKDAYS: Record<'weekly' | 'twice', number[]> = {
  weekly: [1],
  twice: [2, 5],
};

const PRACTICE_COPY: Record<ReminderSettings['practice'], { title: string; body: string }> = {
  worship: {
    title: 'A moment for daily worship',
    body: 'Take a little time for prayer, remembrance or another good deed.',
  },
  quran: {
    title: 'Your Qur’an reading',
    body: 'A few verses can help keep your Qur’an practice moving.',
  },
  fasting: {
    title: 'Your fasting practice',
    body: 'Check in with your voluntary or make-up fast goals.',
  },
};

export async function reminderPermissionGranted(): Promise<boolean> {
  if (!remindersSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  return current.granted;
}

export async function requestReminderPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

async function clearPracticeReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const ours = scheduled.filter(
    (notification) =>
      notification.content.data?.kind === 'practice-reminder' ||
      notification.content.title === 'Your next Ramadan step',
  );
  await Promise.all(
    ours.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(notification.identifier),
    ),
  );
}

async function schedulePracticeReminders(settings: ReminderSettings) {
  await clearPracticeReminders();
  if (settings.frequency === 'off') return;

  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) return;

  const copy = PRACTICE_COPY[settings.practice];
  const content = {
    title: copy.title,
    body: copy.body,
    data: { kind: 'practice-reminder' },
  };

  if (settings.frequency === 'daily') {
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.hour,
        minute: 0,
      },
    });
    return;
  }

  for (const weekday of WEEKDAYS[settings.frequency]) {
    await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour: settings.hour,
        minute: 0,
      },
    });
  }
}

/** Keep local schedules in sync, serially, so quick preference changes don't duplicate reminders. */
let syncQueue: Promise<void> = Promise.resolve();

export function useReminderSync(settings: ReminderSettings, loaded: boolean) {
  useEffect(() => {
    if (!remindersSupported || !loaded) return;
    syncQueue = syncQueue
      .then(() => schedulePracticeReminders(settings))
      .catch((error: unknown) => {
        console.warn('Unable to update practice reminders', error);
      });
  }, [settings.frequency, settings.hour, settings.practice, loaded]);
}
