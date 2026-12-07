import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { AppState } from 'react-native';
import { useAuth } from '@clerk/expo';
import {
  getGetProgressQueryKey,
  setAuthTokenGetter,
  useGetProgress,
  useSaveProgress,
  type ProgressData,
} from '@workspace/api-client-react';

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
  /** Days when the user made a progress change in the app */
  usageDays: Record<string, boolean>;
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
  frequency: 'off' | 'daily' | 'weekly' | 'twice';
  hour: number;
  practice: 'worship' | 'quran' | 'fasting';
}

interface AppContextValue extends PersistedState {
  loaded: boolean;
  syncStatus: 'loading' | 'syncing' | 'synced' | 'offline';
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
const LEGACY_STORAGE_KEY = STORAGE_KEY;
const userStorageKey = (userId: string) =>
  `${STORAGE_KEY}:user:${encodeURIComponent(userId)}`;

const EMPTY: PersistedState = {
  gender: null,
  readiness: {},
  notes: {},
  deedHistory: {},
  usageDays: {},
  fastLog: {},
  makeupsDone: 0,
  quranJuz: {},
  khatms: 0,
  customDeeds: [],
  reminders: { frequency: 'off', hour: 19, practice: 'worship' },
};

const BACKUP_APP = 'ramadan-companion';

function sanitize(raw: Partial<PersistedState>): PersistedState {
  const obj = <T,>(v: unknown, fallback: T): T =>
    v && typeof v === 'object' && !Array.isArray(v) ? (v as T) : fallback;
  const isValidDayKey = (value: unknown): value is string => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year!, month! - 1, day!);
    return date.getFullYear() === year && date.getMonth() === month! - 1 && date.getDate() === day;
  };
  const deedHistory = obj(raw.deedHistory, {});
  const fastLog = obj(raw.fastLog, {});
  const historicalUsageDays = [
    ...Object.entries(deedHistory)
      .filter(
        ([key, day]) =>
          isValidDayKey(key) &&
          day &&
          typeof day === 'object' &&
          Object.values(day).some(Boolean),
      )
      .map(([key]) => key),
    ...Object.entries(fastLog)
      .filter(([key, status]) => isValidDayKey(key) && Boolean(status))
      .map(([key]) => key),
  ];
  const savedUsageDays = obj(raw.usageDays, {});
  const usageDays: Record<string, boolean> = {};
  for (const key of historicalUsageDays) usageDays[key] = true;
  for (const [key, active] of Object.entries(savedUsageDays)) {
    if (isValidDayKey(key) && active === true) usageDays[key] = true;
  }
  if (Array.isArray(raw.usageDays)) {
    for (const key of raw.usageDays) {
      if (isValidDayKey(key)) usageDays[key] = true;
    }
  }
  const storedReminders = raw.reminders as Partial<ReminderSettings> | undefined;
  const frequency =
    storedReminders?.frequency === 'off' ||
    storedReminders?.frequency === 'daily' ||
    storedReminders?.frequency === 'weekly' ||
    storedReminders?.frequency === 'twice'
      ? storedReminders.frequency
      : EMPTY.reminders.frequency;
  const storedHour = storedReminders?.hour;
  const hour =
    typeof storedHour === 'number' &&
    Number.isInteger(storedHour) &&
    storedHour >= 0 &&
    storedHour <= 23
      ? storedHour
      : EMPTY.reminders.hour;
  const practice =
    storedReminders?.practice === 'worship' ||
    storedReminders?.practice === 'quran' ||
    storedReminders?.practice === 'fasting'
      ? storedReminders.practice
      : EMPTY.reminders.practice;
  return {
    gender: raw.gender === 'male' || raw.gender === 'female' ? raw.gender : null,
    readiness: obj(raw.readiness, {}),
    notes: obj(raw.notes, {}),
    deedHistory,
    usageDays,
    fastLog,
    makeupsDone: typeof raw.makeupsDone === 'number' ? Math.max(0, raw.makeupsDone) : 0,
    quranJuz: obj(raw.quranJuz, {}),
    khatms: typeof raw.khatms === 'number' ? Math.max(0, raw.khatms) : 0,
    customDeeds: Array.isArray(raw.customDeeds)
      ? raw.customDeeds.filter((d) => d && typeof d.id === 'string' && typeof d.text === 'string')
      : [],
    reminders: { frequency, hour, practice },
  };
}

function parseStoredState(raw: string | null): PersistedState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedState> & {
      deeds?: Record<string, boolean>;
    };
    const { deeds: legacy, ...rest } = parsed;
    const history = { ...(rest.deedHistory ?? {}) };
    if (legacy && Object.keys(legacy).length && !history[dayKey()]) {
      history[dayKey()] = legacy;
    }
    return sanitize({ ...rest, deedHistory: history });
  } catch {
    return null;
  }
}

function mergeProgress(remote: PersistedState, local: PersistedState): PersistedState {
  const merge = (remoteValue: unknown, localValue: unknown): unknown => {
    if (
      remoteValue &&
      localValue &&
      typeof remoteValue === 'object' &&
      typeof localValue === 'object' &&
      !Array.isArray(remoteValue) &&
      !Array.isArray(localValue)
    ) {
      const merged: Record<string, unknown> = { ...remoteValue };
      for (const [key, value] of Object.entries(localValue)) {
        merged[key] = key in merged ? merge(merged[key], value) : value;
      }
      return merged;
    }
    return localValue;
  };
  return sanitize(merge(remote, local) as Partial<PersistedState>);
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { isLoaded: authLoaded, isSignedIn, userId, getToken } = useAuth();
  const accountId = authLoaded && isSignedIn ? userId ?? null : null;
  const activeAccountRef = useRef<string | null>(accountId);
  activeAccountRef.current = accountId;
  const tokenAccountId = accountId;
  setAuthTokenGetter(async () => {
    const token = await getToken();
    return activeAccountRef.current === tokenAccountId ? token : null;
  });

  const [state, setState] = useState<PersistedState>(EMPTY);
  const stateRef = useRef<PersistedState>(state);
  stateRef.current = state;
  const [loaded, setLoaded] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] =
    useState<AppContextValue['syncStatus']>('loading');
  const [syncRetryTick, setSyncRetryTick] = useState(0);
  const cloudReadyRef = useRef(false);
  const pendingOfflineEditsRef = useRef(false);
  const bootstrapPhaseRef = useRef('');
  const progressQuery = useGetProgress({
    query: {
      enabled: Boolean(accountId),
      queryKey: [...getGetProgressQueryKey(), accountId],
      refetchOnMount: 'always',
      retry: false,
      staleTime: 0,
    },
  });
  const saveMutation = useSaveProgress({ mutation: { retry: false } });

  // Reset immediately when the signed-in account changes so one person's
  // cached progress is never displayed while another account is loading.
  useEffect(() => {
    cloudReadyRef.current = false;
    pendingOfflineEditsRef.current = false;
    bootstrapPhaseRef.current = '';
    setState(EMPTY);
    setLoaded(false);
    setSyncStatus(accountId ? 'syncing' : 'loading');
  }, [accountId, authLoaded]);

  // Load the legacy anonymous save only to migrate it to the first account
  // that claims it. Account-specific saves are never read for another user.
  useEffect(() => {
    if (!authLoaded) return;

    if (!accountId) {
      const phase = 'signed-out';
      if (bootstrapPhaseRef.current === phase) return;
      bootstrapPhaseRef.current = phase;
      let cancelled = false;
      AsyncStorage.getItem(LEGACY_STORAGE_KEY)
        .then((raw) => {
          if (!cancelled) setState(parseStoredState(raw) ?? EMPTY);
        })
        .catch(() => {
          if (!cancelled) setState(EMPTY);
        })
        .finally(() => {
          if (!cancelled) setLoaded(true);
        });
      return () => {
        cancelled = true;
      };
    }

    if (progressQuery.isSuccess) {
      const phase = `${accountId}:online`;
      if (bootstrapPhaseRef.current === phase) return;
      bootstrapPhaseRef.current = phase;
      let cancelled = false;

      void (async () => {
        const accountKey = userStorageKey(accountId);
        const [accountRaw, legacyRaw] = await Promise.all([
          AsyncStorage.getItem(accountKey),
          AsyncStorage.getItem(LEGACY_STORAGE_KEY),
        ]);
        const accountState = parseStoredState(accountRaw);
        const legacyState = parseStoredState(legacyRaw);
        const remoteRaw = progressQuery.data.data;
        const remoteState =
          remoteRaw && typeof remoteRaw === 'object' && !Array.isArray(remoteRaw)
            ? sanitize(remoteRaw as Partial<PersistedState>)
            : null;
        const wasOffline = pendingOfflineEditsRef.current;
        const cachedState = stateRef.current;

        let nextState: PersistedState;
        if (remoteState) {
          nextState = wasOffline
            ? mergeProgress(remoteState, cachedState)
            : remoteState;
        } else {
          const localState = accountState ?? legacyState;
          nextState = wasOffline
            ? mergeProgress(localState ?? sanitize(EMPTY), cachedState)
            : localState ?? sanitize(EMPTY);
        }

        await AsyncStorage.setItem(accountKey, JSON.stringify(nextState));
        // The old unscoped value is claimed once and then removed, preventing
        // a later account on this device from inheriting it.
        await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
        if (cancelled || activeAccountRef.current !== accountId) return;

        cloudReadyRef.current = true;
        pendingOfflineEditsRef.current = false;
        setState(nextState);
        setLoaded(true);
        setSyncStatus('syncing');
      })().catch(() => {
        if (cancelled || activeAccountRef.current !== accountId) return;
        setLoaded(true);
        setSyncStatus('offline');
      });

      return () => {
        cancelled = true;
      };
    }

    if (progressQuery.isError) {
      const phase = `${accountId}:offline`;
      if (bootstrapPhaseRef.current === phase) return;
      bootstrapPhaseRef.current = phase;
      let cancelled = false;
      AsyncStorage.getItem(userStorageKey(accountId))
        .then((raw) => {
          if (cancelled || activeAccountRef.current !== accountId) return;
          setState(parseStoredState(raw) ?? EMPTY);
          setLoaded(true);
          setSyncStatus('offline');
        })
        .catch(() => {
          if (!cancelled && activeAccountRef.current === accountId) {
            setState(EMPTY);
            setLoaded(true);
            setSyncStatus('offline');
          }
        });
      return () => {
        cancelled = true;
      };
    }
  }, [
    accountId,
    authLoaded,
    progressQuery.data,
    progressQuery.isError,
    progressQuery.isSuccess,
  ]);

  // Retry failed syncs without repeatedly posting while offline. If the first
  // load failed, retry the account fetch; otherwise retry the pending save.
  useEffect(() => {
    if (!accountId || syncStatus !== 'offline') return;
    const timer = setInterval(() => {
      if (activeAccountRef.current !== accountId) return;
      if (cloudReadyRef.current) setSyncRetryTick((tick) => tick + 1);
      else void progressQuery.refetch();
    }, 30_000);
    return () => clearInterval(timer);
  }, [accountId, progressQuery.refetch, syncStatus]);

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
      if (activeAccountRef.current !== accountId) return;
      setState((prev) => {
        if (activeAccountRef.current !== accountId) return prev;
        const changed = fn(prev);
        const next = changed.usageDays[todayKey]
          ? changed
          : { ...changed, usageDays: { ...changed.usageDays, [todayKey]: true } };
        if (accountId && !cloudReadyRef.current) {
          pendingOfflineEditsRef.current = true;
        }
        AsyncStorage.setItem(
          accountId ? userStorageKey(accountId) : LEGACY_STORAGE_KEY,
          JSON.stringify(next),
        ).catch(() => {});
        return next;
      });
    },
    [accountId, todayKey],
  );

  // Keep a local cache for quick/offline access and debounce cloud writes.
  useEffect(() => {
    if (!accountId || !loaded || !cloudReadyRef.current) return;
    setSyncStatus('syncing');
    const timer = setTimeout(() => {
      void (async () => {
        try {
          if (activeAccountRef.current !== accountId) return;
          await AsyncStorage.setItem(
            userStorageKey(accountId),
            JSON.stringify(state),
          );
          await saveMutation.mutateAsync({
            data: { data: state as unknown as ProgressData },
          });
          if (activeAccountRef.current === accountId) {
            pendingOfflineEditsRef.current = false;
            setSyncStatus('synced');
          }
        } catch {
          if (activeAccountRef.current === accountId) setSyncStatus('offline');
        }
      })();
    }, 300);
    return () => clearTimeout(timer);
  }, [accountId, loaded, saveMutation.mutateAsync, state, syncRetryTick]);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      loaded,
      syncStatus,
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
    [state, loaded, syncStatus, todayKey, update],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
