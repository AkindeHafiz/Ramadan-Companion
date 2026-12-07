import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Badge, Card, haptic } from '@/components/ui';
import { tailoredSuggestion, type ReadinessItem } from '@/constants/data';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';

/** Progress notes form + saved view for one high-priority unchecked item */
export function ProgressNoteCard({ item }: { item: ReadinessItem }) {
  const c = useColors();
  const { notes, saveNote, clearNote } = useApp();
  const saved = notes[item.id];
  const [editing, setEditing] = useState<boolean>(!saved);
  const [goal, setGoal] = useState<string>(saved?.goal ?? '');
  const [current, setCurrent] = useState<string>(saved?.current ?? '');
  const [challenges, setChallenges] = useState<string>(
    saved?.challenges ?? '',
  );
  const [error, setError] = useState<string | null>(null);

  const onSave = () => {
    if (!goal.trim() && !current.trim() && !challenges.trim()) {
      setError('Add at least one note before saving.');
      return;
    }
    setError(null);
    saveNote(item.id, {
      goal: goal.trim(),
      current: current.trim(),
      challenges: challenges.trim(),
    });
    haptic('success');
    setEditing(false);
  };

  const fields: {
    label: string;
    value: string;
    set: (v: string) => void;
    placeholder: string;
  }[] = [
    {
      label: 'What I want to achieve',
      value: goal,
      set: setGoal,
      placeholder: 'e.g. Have a clear plan before the 1st night',
    },
    {
      label: 'Where I am now',
      value: current,
      set: setCurrent,
      placeholder: "e.g. I haven't started yet",
    },
    {
      label: 'Main challenges',
      value: challenges,
      set: setChallenges,
      placeholder: 'e.g. Busy work schedule',
    },
  ];

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <View style={[styles.rank, { backgroundColor: c.accent }]}>
          <Text style={[styles.rankText, { color: c.accentForeground }]}>
            {item.priority}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.title, { color: c.foreground }]}>
            {item.title}
          </Text>
          <Text style={[styles.desc, { color: c.mutedForeground }]}>
            {item.description}
          </Text>
        </View>
      </View>

      {editing ? (
        <View style={{ gap: 10 }}>
          {fields.map((f) => (
            <View key={f.label} style={{ gap: 5 }}>
              <Text style={[styles.label, { color: c.secondaryForeground }]}>
                {f.label}
              </Text>
              <TextInput
                value={f.value}
                onChangeText={(t) => {
                  f.set(t);
                  if (error) setError(null);
                }}
                placeholder={f.placeholder}
                placeholderTextColor={c.mutedForeground}
                multiline
                style={[
                  styles.input,
                  {
                    borderColor: c.input,
                    backgroundColor: c.muted,
                    color: c.foreground,
                  },
                ]}
              />
            </View>
          ))}
          {error ? (
            <Text style={[styles.error, { color: c.destructive }]}>
              {error}
            </Text>
          ) : null}
          <View style={styles.row}>
            {saved ? (
              <Pressable
                onPress={() => setEditing(false)}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  { borderColor: c.border, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={[styles.btnText, { color: c.mutedForeground }]}>
                  Cancel
                </Text>
              </Pressable>
            ) : null}
            <Pressable
              testID={`save-note-${item.id}`}
              onPress={onSave}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: c.primary,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <Feather name="save" size={15} color={c.primaryForeground} />
              <Text style={[styles.btnText, { color: c.primaryForeground }]}>
                Save notes
              </Text>
            </Pressable>
          </View>
        </View>
      ) : saved ? (
        <View style={{ gap: 10 }}>
          {saved.goal ? (
            <NoteLine label="Goal" value={saved.goal} />
          ) : null}
          {saved.current ? (
            <NoteLine label="Now" value={saved.current} />
          ) : null}
          {saved.challenges ? (
            <NoteLine label="Challenge" value={saved.challenges} />
          ) : null}
          <View
            style={[
              styles.suggestion,
              { backgroundColor: c.warmSurface, borderColor: c.accentSoft },
            ]}
          >
            <Feather name="sun" size={16} color={c.accentForeground} />
            <Text style={[styles.suggestionText, { color: c.accentForeground }]}>
              {tailoredSuggestion(item.category, saved.challenges)}
            </Text>
          </View>
          <View style={styles.row}>
            <Pressable
              onPress={() => setEditing(true)}
              hitSlop={6}
              style={styles.inlineAction}
            >
              <Feather name="edit-2" size={14} color={c.primary} />
              <Text style={[styles.inlineText, { color: c.primary }]}>
                Edit
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                clearNote(item.id);
                setGoal('');
                setCurrent('');
                setChallenges('');
                setEditing(true);
              }}
              hitSlop={6}
              style={styles.inlineAction}
            >
              <Feather name="trash-2" size={14} color={c.mutedForeground} />
              <Text style={[styles.inlineText, { color: c.mutedForeground }]}>
                Clear
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </Card>
  );
}

function NoteLine({ label, value }: { label: string; value: string }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <Badge label={label} tone="purple" />
      <Text style={[styles.noteValue, { color: c.foreground }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 14, marginBottom: 12 },
  head: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  rank: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  title: { fontFamily: 'Inter_600SemiBold', fontSize: 15.5 },
  desc: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 18 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 12.5 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    minHeight: 44,
    textAlignVertical: 'top',
  },
  error: { fontFamily: 'Inter_500Medium', fontSize: 12.5 },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
  },
  secondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  btnText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  noteValue: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 20,
  },
  suggestion: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  suggestionText: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 13.5,
    lineHeight: 19,
  },
  inlineAction: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  inlineText: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
});
