import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type { Gender } from '@/constants/data';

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
  deeds: Record<string, boolean>;
}

interface AppContextValue extends PersistedState {
  loaded: boolean;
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
  deeds: {},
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
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState({ ...EMPTY, ...parsed });
        }
      })
      .catch(() => {
        // Corrupt or unavailable storage: start fresh
      })
      .finally(() => setLoaded(true));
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
        update((p) => ({ ...p, deeds: { ...p.deeds, [id]: !p.deeds[id] } })),
      resetDeeds: () => update((p) => ({ ...p, deeds: {} })),
    }),
    [state, loaded, update],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
