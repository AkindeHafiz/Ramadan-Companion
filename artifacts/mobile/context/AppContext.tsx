import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { AppState } from 'react-native';

import type { Deed, FastStatus, Gender } from '@/constants/data';

/** Local calendar day key, e.g. 2026-12-07 */
export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export interface ProgressNote {
  goal: string;
  current: string;
  challenges: string;
  savedAt: number;
}

interface PersistedState {
  gender: Gender | null;
  readiness: Record<string, boolean>;
  notes: Record<string, ProgressNote>;
  /** Completed deeds per calendar day (dayKey -> deed id -> done) */
  deedHistory: Record<string, Record<string, boolean>>;
  /** Fasting log per calendar day */
  fastLog: Record<string, FastStatus>;
  /** Make-up fasts already repaid */
  makeupsDone: number;
  /** Juz' read in the current reading of the Qur'an ("1".."30") */
  quranJuz: Record<string, boolean>;
  /** Completed readings of the whole Qur'an */
  khatms: number;
  /** Deeds the user added to the daily list */
  customDeeds: Deed[];
  reminders: ReminderSettings;
}

export interface ReminderSettings {
  frequency: 'off' | 'weekly' | 'twice';
  hour: number;
}

interface AppContextValue extends PersistedState {
  loaded: boolean;
  /** Today's deeds (a fresh list each day) */
  deeds: Record<string, boolean>;
  todayKey: string;
  setGender: (g: Gender | null) => void;
  toggleReadiness: (id: string) => void;
  resetReadiness: () => void;
  saveNote: (id: string, note: Omit<ProgressNote, 'savedAt'>) => void;
  clearNote: (id: string) => void;
  toggleDeed: (id: string) => void;
  resetDeeds: () => void;
  setFast: (key: string, status: FastStatus | null) => void;
  changeMakeups: (delta: number) => void;
  toggleJuz: (n: number) => void;
  completeKhatm: () => void;
  addCustomDeed: (text: string) => void;
  removeCustomDeed: (id: string) => void;
  setReminders: (r: ReminderSettings) => void;
  /** Everything above as a JSON backup string */
  exportData: () => string;
  /** Replace all data from a backup string. Returns an error message on failure. */
  importData: (raw: string) => string | null;
}

const STORAGE_KEY = 'ramadan-companion:v1';

const EMPTY: PersistedState = {
  gender: null,
  readiness: {},
  notes: {},
  deedHistory: {},
  fastLog: {},
  makeupsDone: 0,
  quranJuz: {},
  khatms: 0,
  customDeeds: [],
  reminders: { frequency: 'off', hour: 19 },
};

const BACKUP_APP = 'ramadan-companion';

function sanitize(raw: Partial<PersistedState>): PersistedState {
  const obj = <T,>(v: unknown, fallback: T): T =>
    v && typeof v === 'object' && !Array.isArray(v) ? (v as T) : fallback;
  return {
    gender: raw.gender === 'male' || raw.gender === 'female' ? raw.gender : null,
    readiness: obj(raw.readiness, {}),
    notes: obj(raw.notes, {}),
    deedHistory: obj(raw.deedHistory, {}),
    fastLog: obj(raw.fastLog, {}),
    makeupsDone: typeof raw.makeupsDone === 'number' ? Math.max(0, raw.makeupsDone) : 0,
    quranJuz: obj(raw.quranJuz, {}),
    khatms: typeof raw.khatms === 'number' ? Math.max(0, raw.khatms) : 0,
    customDeeds: Array.isArray(raw.customDeeds)
      ? raw.customDeeds.filter((d) => d && typeof d.id === 'string' && typeof d.text === 'string')
      : [],
    reminders: obj(raw.reminders, EMPTY.reminders),
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(EMPTY);
  const [loaded, setLoaded] = useState<boolean>(false);

  // Load persisted state once
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState> & {
            deeds?: Record<string, boolean>;
          };
          const { deeds: legacy, ...rest } = parsed;
          const history = { ...(rest.deedHistory ?? {}) };
          // Older versions stored a single undated list: treat it as today's
          if (legacy && Object.keys(legacy).length && !history[dayKey()]) {
            history[dayKey()] = legacy;
          }
          setState(sanitize({ ...rest, deedHistory: history }));
        }
      })
      .catch(() => {
        // Corrupt or unavailable storage: start fresh
      })
      .finally(() => setLoaded(true));
  }, []);

  // Track the current day so the deed list rolls over at midnight
  const [todayKey, setTodayKey] = useState<string>(() => dayKey());
  useEffect(() => {
    const refresh = () => setTodayKey(dayKey());
    const timer = setInterval(refresh, 60_000);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);

  const update = useCallback(
    (fn: (prev: PersistedState) => PersistedState) => {
      setState((prev) => {
        const next = fn(prev);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(
          () => {},
        );
        return next;
      });
    },
    [],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      loaded,
      todayKey,
      deeds: state.deedHistory[todayKey] ?? {},
      setGender: (gender) => update((p) => ({ ...p, gender })),
      toggleReadiness: (id) =>
        update((p) => ({
          ...p,
          readiness: { ...p.readiness, [id]: !p.readiness[id] },
        })),
      resetReadiness: () =>
        update((p) => ({ ...p, readiness: {}, notes: {}, gender: null })),
      saveNote: (id, note) =>
        update((p) => ({
          ...p,
          notes: { ...p.notes, [id]: { ...note, savedAt: Date.now() } },
        })),
      clearNote: (id) =>
        update((p) => {
          const notes = { ...p.notes };
          delete notes[id];
          return { ...p, notes };
        }),
      toggleDeed: (id) =>
        update((p) => {
          const day = p.deedHistory[todayKey] ?? {};
          return {
            ...p,
            deedHistory: {
              ...p.deedHistory,
              [todayKey]: { ...day, [id]: !day[id] },
            },
          };
        }),
      resetDeeds: () =>
        update((p) => ({
          ...p,
          deedHistory: { ...p.deedHistory, [todayKey]: {} },
        })),
      setFast: (key, status) =>
        update((p) => {
          const fastLog = { ...p.fastLog };
          if (status) fastLog[key] = status;
          else delete fastLog[key];
          return { ...p, fastLog };
        }),
      changeMakeups: (delta) =>
        update((p) => ({ ...p, makeupsDone: Math.max(0, p.makeupsDone + delta) })),
      toggleJuz: (n) =>
        update((p) => ({
          ...p,
          quranJuz: { ...p.quranJuz, [String(n)]: !p.quranJuz[String(n)] },
        })),
      completeKhatm: () =>
        update((p) => ({ ...p, quranJuz: {}, khatms: p.khatms + 1 })),
      addCustomDeed: (text) =>
        update((p) => ({
          ...p,
          customDeeds: [...p.customDeeds, { id: `custom-${Date.now()}`, text }],
        })),
      removeCustomDeed: (id) =>
        update((p) => ({ ...p, customDeeds: p.customDeeds.filter((d) => d.id !== id) })),
      setReminders: (reminders) => update((p) => ({ ...p, reminders })),
      exportData: () =>
        JSON.stringify({ app: BACKUP_APP, version: 1, exportedAt: new Date().toISOString(), data: state }),
      importData: (raw) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(raw.trim());
        } catch {
          return "That doesn't look like a backup. Paste the whole text you exported.";
        }
        const p = parsed as { app?: string; data?: Partial<PersistedState> };
        if (p?.app !== BACKUP_APP || !p.data || typeof p.data !== 'object') {
          return 'This text is not a Ramadan Companion backup.';
        }
        const data = sanitize(p.data);
        update(() => data);
        return null;
      },
    }),
    [state, loaded, todayKey, update],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
