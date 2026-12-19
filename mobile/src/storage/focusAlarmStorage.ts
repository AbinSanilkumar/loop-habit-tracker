import {
  DEFAULT_FOCUS_ALARM_SETTINGS,
  acknowledgeFocusAlarmState,
  createIdleFocusAlarmState,
  parseFocusAlarmSettings,
  parseFocusAlarmState,
} from '../utils/focusAlarm';
import type {
  FocusAlarmSettings,
  FocusAlarmState,
} from '../utils/focusAlarm';
import {
  readJson,
  runSerializedStorageOperation,
  saveJson,
  StorageError,
} from './storageUtils';

export type FocusAlarmStore = {
  version: 1;
  settings: FocusAlarmSettings;
  state: FocusAlarmState;
};

const FOCUS_ALARM_KEY = '@loop/focus-alarm';

type FocusAlarmStoreListener = (store: FocusAlarmStore) => void;

const focusAlarmStoreListeners = new Set<FocusAlarmStoreListener>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function invalidData(message: string): StorageError {
  return new StorageError('validation', FOCUS_ALARM_KEY, message);
}

function parseFocusAlarmStore(value: unknown): FocusAlarmStore {
  if (!isRecord(value)) {
    throw invalidData('Stored focus alarm data is not valid.');
  }

  if (value.version !== undefined && value.version !== 1) {
    throw invalidData('Stored focus alarm data has an unsupported version.');
  }

  try {
    return {
      version: 1,
      settings: parseFocusAlarmSettings(value.settings),
      state: parseFocusAlarmState(value.state),
    };
  } catch {
    throw invalidData('Stored focus alarm data is not valid.');
  }
}

function cloneDefaultSettings(): FocusAlarmSettings {
  return { ...DEFAULT_FOCUS_ALARM_SETTINGS };
}

function createDefaultStore(): FocusAlarmStore {
  return {
    version: 1,
    settings: cloneDefaultSettings(),
    state: createIdleFocusAlarmState(),
  };
}

export async function loadFocusAlarmStore(): Promise<FocusAlarmStore> {
  const stored = await readJson(FOCUS_ALARM_KEY);

  if (!stored.found) {
    return createDefaultStore();
  }

  return parseFocusAlarmStore(stored.value);
}

export function subscribeFocusAlarmStore(
  listener: FocusAlarmStoreListener
): () => void {
  focusAlarmStoreListeners.add(listener);

  return () => {
    focusAlarmStoreListeners.delete(listener);
  };
}

function notifyFocusAlarmStoreChanged(store: FocusAlarmStore): void {
  for (const listener of focusAlarmStoreListeners) {
    try {
      listener(store);
    } catch {
      continue;
    }
  }
}

export function updateFocusAlarmStore(
  update: (current: FocusAlarmStore) => FocusAlarmStore
): Promise<FocusAlarmStore> {
  return runSerializedStorageOperation(FOCUS_ALARM_KEY, async () => {
    const current = await loadFocusAlarmStore();
    const updated = update(current);

    if (updated === current) {
      return current;
    }

    const next = parseFocusAlarmStore(updated);

    await saveJson(FOCUS_ALARM_KEY, next);
    notifyFocusAlarmStoreChanged(next);

    return next;
  });
}

export function saveFocusAlarmSettings(
  settings: FocusAlarmSettings
): Promise<FocusAlarmStore> {
  const nextSettings: FocusAlarmSettings = {
    enabled: Boolean(settings.enabled),
    vibration: Boolean(settings.vibration),
  };

  return updateFocusAlarmStore((current) => {
    if (
      current.settings.enabled === nextSettings.enabled &&
      current.settings.vibration === nextSettings.vibration
    ) {
      return current;
    }

    return {
      ...current,
      settings: nextSettings,
    };
  });
}

export function saveFocusAlarmState(
  state: FocusAlarmState
): Promise<FocusAlarmStore> {
  return updateFocusAlarmStore((current) =>
    current.state === state
      ? current
      : {
          ...current,
          state,
        }
  );
}

export function acknowledgeFocusAlarm(
  nowMs: number = Date.now()
): Promise<FocusAlarmStore> {
  return updateFocusAlarmStore((current) => ({
    ...current,
    state: acknowledgeFocusAlarmState(current.state, nowMs),
  }));
}
