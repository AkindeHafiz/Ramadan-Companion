import type { ReminderSettings } from '@/context/AppContext';

/** Notifications are not available on web; these are no-op stand-ins. */
export const remindersSupported = false;

export async function requestReminderPermission(): Promise<boolean> {
  return false;
}

export function useReminderSync(_settings: ReminderSettings, _nextStep: string | null, _loaded: boolean) {}
