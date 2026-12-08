import { Feather } from '@expo/vector-icons';
import { useAuth } from '@clerk/expo';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Card, haptic } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useApp, type ReminderSettings } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import {
  reminderPermissionGranted,
  remindersSupported,
  requestReminderPermission,
} from '@/lib/reminders';

function confirm(title: string, message: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onOk();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Restore', style: 'destructive', onPress: onOk },
  ]);
}

function Chip({
  label,
  active,
  onPress,
  testID,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const c = useColors();
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: active ? c.secondary : c.card,
          borderColor: active ? c.primary : c.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text style={[styles.chipText, { color: active ? c.secondaryForeground : c.foreground }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Reminder schedule and data backup / restore */
export function SettingsCard() {
  const c = useColors();
  const { reminders, setReminders, exportData, importData, syncStatus } = useApp();
  const { isSignedIn } = useAuth();
  const [permissionError, setPermissionError] = useState(false);
  const [exported, setExported] = useState<string | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!remindersSupported || reminders.frequency === 'off') {
      setPermissionError(false);
      return;
    }

    let active = true;
    const checkPermission = () => {
      void reminderPermissionGranted()
        .then((granted) => {
          if (active) setPermissionError(!granted);
        })
        .catch(() => {
          if (active) setPermissionError(true);
        });
    };
    checkPermission();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkPermission();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, [reminders.frequency]);

  const changeReminders = async (next: ReminderSettings) => {
    haptic();
    if (reminders.frequency === 'off' && next.frequency !== 'off') {
      try {
        const ok = await requestReminderPermission();
        setPermissionError(!ok);
        if (!ok) return;
      } catch {
        setPermissionError(true);
        return;
      }
    }
    if (next.frequency === 'off') {
      setPermissionError(false);
    }
    setReminders(next);
  };

  const openNotificationSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Open device settings',
        'Find Ramadan Companion in your device settings and allow notifications.',
      );
    }
  };

  const onExport = async () => {
    haptic();
    const data = exportData();
    setExported(data);
    if (Platform.OS !== 'web') {
      try {
        await Share.share({ message: data, title: 'Ramadan Companion backup' });
      } catch {
        // The text stays visible below for manual copying
      }
    }
  };

  const onRestore = () =>
    confirm('Restore backup?', 'This replaces everything currently saved in the app.', () => {
      const error = importData(restoreText);
      if (error) {
        setRestoreMsg({ ok: false, text: error });
      } else {
        haptic('success');
        setRestoreMsg({ ok: true, text: 'Backup restored.' });
        setRestoreText('');
        setRestoreOpen(false);
      }
    });

  const freq: { value: ReminderSettings['frequency']; label: string }[] = [
    { value: 'off', label: 'Off' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'twice', label: 'Mon & Thu' },
  ];
  const hours = [
    { value: 7, label: '7:00 am' },
    { value: 12, label: '12:00 pm' },
    { value: 19, label: '7:00 pm' },
    { value: 21, label: '9:00 pm' },
  ];
  const practices: { value: ReminderSettings['practice']; label: string }[] = [
    { value: 'worship', label: 'Daily worship' },
    { value: 'quran', label: 'Qur’an reading' },
    { value: 'fasting', label: 'Fasting' },
  ];

  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 12 }}>
        <View style={styles.head}>
          <Feather name="bell" size={16} color={c.primary} />
          <Text style={[styles.title, { color: c.foreground }]}>Reminders</Text>
        </View>
        <Text style={[styles.caption, { color: c.mutedForeground }]}>
          Choose an everyday practice, how often to be reminded and a time in your local timezone.
        </Text>
        {remindersSupported ? (
          <>
            <View style={styles.chips}>
              {freq.map((f) => (
                <Chip
                  key={f.value}
                  testID={`reminder-${f.value}`}
                  label={f.label}
                  active={reminders.frequency === f.value}
                  onPress={() => changeReminders({ ...reminders, frequency: f.value })}
                />
              ))}
            </View>
            {reminders.frequency !== 'off' ? (
              <>
                <Text style={[styles.label, { color: c.mutedForeground }]}>Practice</Text>
                <View style={styles.chips}>
                  {practices.map((practice) => (
                    <Chip
                      key={practice.value}
                      testID={`reminder-practice-${practice.value}`}
                      label={practice.label}
                      active={reminders.practice === practice.value}
                      onPress={() =>
                        changeReminders({ ...reminders, practice: practice.value })
                      }
                    />
                  ))}
                </View>
                <Text style={[styles.label, { color: c.mutedForeground }]}>Local time</Text>
                <View style={styles.chips}>
                  {hours.map((h) => (
                    <Chip
                      key={h.value}
                      testID={`reminder-hour-${h.value}`}
                      label={h.label}
                      active={reminders.hour === h.value}
                      onPress={() => changeReminders({ ...reminders, hour: h.value })}
                    />
                  ))}
                </View>
              </>
            ) : null}
            {permissionError ? (
              <View style={{ gap: 8 }}>
                <Text style={[styles.caption, { color: c.destructive }]}>
                  Notifications are off for this app. Allow them in device settings, then choose a reminder again.
                </Text>
                {Platform.OS !== 'web' ? (
                  <Pressable
                    testID="open-notification-settings"
                    accessibilityRole="button"
                    onPress={() => void openNotificationSettings()}
                    style={({ pressed }) => [
                      styles.settingsButton,
                      { borderColor: c.border, backgroundColor: c.muted, opacity: pressed ? 0.8 : 1 },
                    ]}
                  >
                    <Feather name="settings" size={14} color={c.primary} />
                    <Text style={[styles.settingsButtonText, { color: c.primary }]}>
                      Open app settings
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </>
        ) : (
          <Text style={[styles.caption, { color: c.accentForeground }]}>
            Reminders work in the phone app. Open it with Expo Go to turn them on.
          </Text>
        )}
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={styles.head}>
          <Feather name="shield" size={16} color={c.primary} />
          <Text style={[styles.title, { color: c.foreground }]}>Backup</Text>
        </View>
        <Text style={[styles.caption, { color: c.mutedForeground }]}>
          {isSignedIn
            ? 'Your progress syncs to your account across devices. Export a backup for an extra copy or to move data manually.'
            : 'Progress is stored on this device until account sign-in is introduced. Export a backup to keep an extra copy.'}
        </Text>
        {isSignedIn ? (
          <>
            <Text
              accessibilityLiveRegion="polite"
              style={[
                styles.caption,
                { color: syncStatus === 'offline' ? c.destructive : c.mutedForeground },
              ]}
            >
              {syncStatus === 'syncing'
                ? 'Syncing your progress…'
                : syncStatus === 'offline'
                  ? 'Sync is unavailable. Your progress is saved on this device and will sync when the connection returns.'
                  : syncStatus === 'synced'
                    ? 'Your progress is synced to your account.'
                    : 'Connecting your progress to your account…'}
            </Text>
            <Text style={[styles.caption, { color: c.mutedForeground }]}>
              Separate changes from your devices are combined. If both devices change the same item before syncing, this device’s change is kept.
            </Text>
          </>
        ) : null}
        <View style={styles.chips}>
          <Chip testID="export-backup" label="Export backup" active={false} onPress={onExport} />
          <Chip
            testID="open-restore"
            label="Restore backup"
            active={restoreOpen}
            onPress={() => {
              setRestoreOpen((v) => !v);
              setRestoreMsg(null);
            }}
          />
        </View>
        {exported ? (
          <View style={{ gap: 6 }}>
            <Text style={[styles.label, { color: c.secondaryForeground }]}>
              Copy this text and keep it somewhere safe:
            </Text>
            <TextInput
              value={exported}
              editable={false}
              multiline
              selectTextOnFocus
              style={[styles.input, { borderColor: c.input, backgroundColor: c.muted, color: c.foreground }]}
            />
          </View>
        ) : null}
        {restoreOpen ? (
          <View style={{ gap: 8 }}>
            <TextInput
              testID="restore-input"
              value={restoreText}
              onChangeText={(t) => {
                setRestoreText(t);
                setRestoreMsg(null);
              }}
              placeholder="Paste your backup text here"
              placeholderTextColor={c.mutedForeground}
              multiline
              style={[styles.input, { borderColor: c.input, backgroundColor: c.muted, color: c.foreground }]}
            />
            <Pressable
              testID="restore-backup"
              disabled={!restoreText.trim()}
              onPress={onRestore}
              style={({ pressed }) => [
                styles.btn,
                {
                  backgroundColor: c.primary,
                  borderRadius: c.radius,
                  opacity: !restoreText.trim() ? 0.5 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.btnText, { color: c.primaryForeground }]}>Restore</Text>
            </Pressable>
          </View>
        ) : null}
        {restoreMsg ? (
          <Text style={[styles.caption, { color: restoreMsg.ok ? c.successForeground : c.destructive }]}>
            {restoreMsg.text}
          </Text>
        ) : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontFamily: fonts.bodySemi, fontSize: 15.5 },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1 },
  chipText: { fontFamily: fonts.bodySemi, fontSize: 13 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 90,
    maxHeight: 160,
    fontFamily: fonts.body,
    fontSize: 12.5,
    textAlignVertical: 'top',
  },
  btn: { alignItems: 'center', paddingVertical: 12 },
  btnText: { fontFamily: fonts.bodySemi, fontSize: 14.5 },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  settingsButtonText: { fontFamily: fonts.bodySemi, fontSize: 12.5 },
});
