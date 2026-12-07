import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, haptic } from '@/components/ui';
import { fonts } from '@/constants/fonts';
import { useApp, type ReminderSettings } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { remindersSupported, requestReminderPermission } from '@/lib/reminders';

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
  const [permissionError, setPermissionError] = useState(false);
  const [exported, setExported] = useState<string | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const changeReminders = async (next: ReminderSettings) => {
    haptic();
    if (next.frequency !== 'off') {
      const ok = await requestReminderPermission();
      setPermissionError(!ok);
      if (!ok) return;
    } else {
      setPermissionError(false);
    }
    setReminders(next);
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
    { value: 'weekly', label: 'Sundays' },
    { value: 'twice', label: 'Mon & Thu' },
  ];
  const hours = [
    { value: 8, label: 'Morning, 8:00' },
    { value: 19, label: 'Evening, 19:00' },
  ];

  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 12 }}>
        <View style={styles.head}>
          <Feather name="bell" size={16} color={c.primary} />
          <Text style={[styles.title, { color: c.foreground }]}>Reminders</Text>
        </View>
        <Text style={[styles.caption, { color: c.mutedForeground }]}>
          A notification with your next step, so preparation keeps moving.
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
              <View style={styles.chips}>
                {hours.map((h) => (
                  <Chip
                    key={h.value}
                    label={h.label}
                    active={reminders.hour === h.value}
                    onPress={() => changeReminders({ ...reminders, hour: h.value })}
                  />
                ))}
              </View>
            ) : null}
            {permissionError ? (
              <Text style={[styles.caption, { color: c.destructive }]}>
                Notifications are turned off for this app. Allow them in your phone's settings, then try again.
              </Text>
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
          Your progress syncs to your account across devices. Export a backup for an extra copy or to move data manually.
        </Text>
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
});
