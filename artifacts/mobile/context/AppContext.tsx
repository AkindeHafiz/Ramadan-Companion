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

import type { Gender } from '@/constants/data';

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
}

const STORAGE_KEY = 'ramadan-companion:v1';

const EMPTY: PersistedState = {
  gender: null,
  readiness: {},
  notes: {},
  deedHistory: {},
};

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
          setState({ ...EMPTY, ...rest, deedHistory: history });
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
