import {
  clampDurationMinutes,
  createIdleTimer,
  DEFAULT_FOCUS_SETTINGS,
  durationSecondsForMode,
  FOCUS_DURATION_CONFIG,
  FOCUS_MODES,
  MAX_FOCUS_HISTORY,
  recoverFocusTimer,
} from '../utils/focusTimer';
import type {
  FocusMode,
  FocusSession,
  FocusSettings,
  FocusTimer,
  FocusTimerStatus,
} from '../utils/focusTimer';
import {
  readJson,
  runSerializedStorageOperation,
  saveJson,
  StorageError,
} from './storageUtils';

export type {
  FocusMode,
  FocusSession,
  FocusSettings,
  FocusTimer,
  FocusTimerStatus,
} from '../utils/focusTimer';

export type FocusStore = {
  version: 1;
  settings: FocusSettings;
  timer: FocusTimer;
  history: FocusSession[];
};

const FOCUS_KEY = '@loop/focus-timer';
const MODE_SET = new Set<string>(FOCUS_MODES);
const STATUS_SET = new Set<string>([
  'idle',
  'running',
  'paused',
  'completed',
]);

type FocusStoreListener = (store: FocusStore) => void;

const focusStoreListeners = new Set<FocusStoreListener>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function invalidData(message: string): StorageError {
  return new StorageError('validation', FOCUS_KEY, message);
}

function cloneDefaultSettings(): FocusSettings {
  return { ...DEFAULT_FOCUS_SETTINGS };
}

function normalizeSettings(settings: FocusSettings): FocusSettings {
  return {
    focusMinutes: clampDurationMinutes('focus', settings.focusMinutes),
    shortBreakMinutes: clampDurationMinutes(
      'shortBreak',
      settings.shortBreakMinutes
    ),
    longBreakMinutes: clampDurationMinutes(
      'longBreak',
      settings.longBreakMinutes
    ),
  };
}

function parseSettings(value: unknown): FocusSettings {
  if (value === undefined) {
    return cloneDefaultSettings();
  }

  if (!isRecord(value)) {
    throw invalidData('Stored focus settings are not valid.');
  }

  const focusMinutes = value.focusMinutes;
  const shortBreakMinutes = value.shortBreakMinutes;
  const longBreakMinutes = value.longBreakMinutes;

  if (
    focusMinutes === undefined &&
    shortBreakMinutes === undefined &&
    longBreakMinutes === undefined
  ) {
    throw invalidData('Stored focus settings are empty.');
  }

  if (
    (focusMinutes !== undefined &&
      (typeof focusMinutes !== 'number' ||
        !Number.isFinite(focusMinutes))) ||
    (shortBreakMinutes !== undefined &&
      (typeof shortBreakMinutes !== 'number' ||
        !Number.isFinite(shortBreakMinutes))) ||
    (longBreakMinutes !== undefined &&
      (typeof longBreakMinutes !== 'number' ||
        !Number.isFinite(longBreakMinutes)))
  ) {
    throw invalidData('Stored focus settings contain invalid values.');
  }

  return {
    focusMinutes: clampDurationMinutes(
      'focus',
      typeof focusMinutes === 'number'
        ? focusMinutes
        : DEFAULT_FOCUS_SETTINGS.focusMinutes
    ),
    shortBreakMinutes: clampDurationMinutes(
      'shortBreak',
      typeof shortBreakMinutes === 'number'
        ? shortBreakMinutes
        : DEFAULT_FOCUS_SETTINGS.shortBreakMinutes
    ),
    longBreakMinutes: clampDurationMinutes(
      'longBreak',
      typeof longBreakMinutes === 'number'
        ? longBreakMinutes
        : DEFAULT_FOCUS_SETTINGS.longBreakMinutes
    ),
  };
}

function parseTimer(
  value: unknown,
  settings: FocusSettings
): FocusTimer {
  if (value === undefined) {
    return createIdleTimer('focus', settings);
  }

  if (!isRecord(value)) {
    throw invalidData('Stored focus timer is not valid.');
  }

  const mode = value.mode;
  const status = value.status;
  const durationSeconds = value.durationSeconds;
  const remainingSeconds = value.remainingSeconds;
  const endAt = value.endAt;

  if (
    typeof mode !== 'string' ||
    !MODE_SET.has(mode) ||
    typeof status !== 'string' ||
    !STATUS_SET.has(status) ||
    (durationSeconds !== undefined &&
      (typeof durationSeconds !== 'number' ||
        !Number.isFinite(durationSeconds) ||
        durationSeconds <= 0)) ||
    (remainingSeconds !== undefined &&
      (typeof remainingSeconds !== 'number' ||
        !Number.isFinite(remainingSeconds) ||
        remainingSeconds < 0)) ||
    (endAt !== undefined &&
      endAt !== null &&
      (typeof endAt !== 'number' || !Number.isFinite(endAt) || endAt <= 0))
  ) {
    throw invalidData('Stored focus timer is not valid.');
  }

  const focusMode = mode as FocusMode;
  const timerStatus = status as FocusTimerStatus;
  const maxAllowedSeconds =
    FOCUS_DURATION_CONFIG[focusMode].max * 60;
  const duration =
    typeof durationSeconds === 'number'
      ? Math.round(durationSeconds)
      : durationSecondsForMode(settings, focusMode);

  if (duration > maxAllowedSeconds) {
    throw invalidData('Stored focus timer duration is out of range.');
  }

  if (timerStatus === 'running' && typeof endAt !== 'number') {
    throw invalidData('Stored running focus timer has no end time.');
  }

  if (timerStatus === 'idle') {
    return createIdleTimer(focusMode, settings);
  }

  if (timerStatus === 'completed') {
    return {
      mode: focusMode,
      durationSeconds: duration,
      remainingSeconds: 0,
      status: 'completed',
      endAt: null,
    };
  }

  const remaining =
    typeof remainingSeconds === 'number'
      ? Math.min(duration, Math.floor(remainingSeconds))
      : duration;

  if (remaining <= 0) {
    return createIdleTimer(focusMode, settings);
  }

  return {
    mode: focusMode,
    durationSeconds: duration,
    remainingSeconds: remaining,
    status: timerStatus,
    endAt: timerStatus === 'running' ? (endAt as number) : null,
  };
}

function parseHistory(value: unknown): FocusSession[] {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw invalidData('Stored focus history is not a list.');
  }

  const sessions: FocusSession[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < value.length; index += 1) {
    const item = value[index];

    if (!isRecord(item)) {
      throw invalidData(
        `Stored focus session ${index + 1} is not valid.`
      );
    }

    const id = item.id;
    const durationSeconds = item.durationSeconds;
    const completedAt = item.completedAt;

    if (
      typeof id !== 'string' ||
      id.length === 0 ||
      typeof durationSeconds !== 'number' ||
      !Number.isFinite(durationSeconds) ||
      durationSeconds <= 0 ||
      typeof completedAt !== 'string' ||
      Number.isNaN(new Date(completedAt).getTime())
    ) {
      throw invalidData(
        `Stored focus session ${index + 1} is not valid.`
      );
    }

    if (seen.has(id)) {
      continue;
    }

    seen.add(id);
    sessions.push({
      id,
      durationSeconds: Math.max(1, Math.round(durationSeconds)),
      completedAt,
    });
  }

  return sessions.slice(0, MAX_FOCUS_HISTORY);
}

function parseFocusStore(value: unknown): FocusStore {
  if (!isRecord(value)) {
    throw invalidData('Stored focus data is not valid.');
  }

  const hasVersion = value.version !== undefined;
  const hasSettings = value.settings !== undefined;
  const hasTimer = value.timer !== undefined;
  const hasHistory = value.history !== undefined;

  if (hasVersion && value.version !== 1) {
    throw invalidData('Stored focus data has an unsupported version.');
  }

  if (!hasVersion && !hasSettings && !hasTimer && !hasHistory) {
    throw invalidData('Stored focus data is empty.');
  }

  if (hasVersion && (!hasSettings || !hasTimer)) {
    throw invalidData('Stored focus data is incomplete.');
  }

  const settings = parseSettings(value.settings);

  return {
    version: 1,
    settings,
    timer: parseTimer(value.timer, settings),
    history: parseHistory(value.history),
  };
}

function createDefaultStore(): FocusStore {
  const settings = cloneDefaultSettings();

  return {
    version: 1,
    settings,
    timer: createIdleTimer('focus', settings),
    history: [],
  };
}

export async function loadFocusStore(): Promise<FocusStore> {
  const stored = await readJson(FOCUS_KEY);

  if (!stored.found) {
    return createDefaultStore();
  }

  return parseFocusStore(stored.value);
}

export function subscribeFocusStore(
  listener: FocusStoreListener
): () => void {
  focusStoreListeners.add(listener);

  return () => {
    focusStoreListeners.delete(listener);
  };
}

function notifyFocusStoreChanged(store: FocusStore): void {
  for (const listener of focusStoreListeners) {
    try {
      listener(store);
    } catch {
      continue;
    }
  }
}

export function updateFocusStore(
  update: (current: FocusStore) => FocusStore
): Promise<FocusStore> {
  return runSerializedStorageOperation(FOCUS_KEY, async () => {
    const current = await loadFocusStore();
    const updated = update(current);

    if (updated === current) {
      return current;
    }

    const next = parseFocusStore(updated);

    await saveJson(FOCUS_KEY, next);
    notifyFocusStoreChanged(next);

    return next;
  });
}

export async function recoverExpiredFocusSession(
  nowMs: number = Date.now()
): Promise<FocusStore> {
  const current = await loadFocusStore();
  const recovered = recoverFocusTimer(
    current.timer,
    current.history,
    nowMs
  );

  if (!recovered.completed) {
    return current;
  }

  return updateFocusStore((latest) => {
    const next = recoverFocusTimer(
      latest.timer,
      latest.history,
      nowMs
    );

    if (!next.completed) {
      return latest;
    }

    return {
      ...latest,
      timer: next.timer,
      history: next.history,
    };
  });
}

export function completeFocusSession(
  expectedEndAt: number,
  endedAtMs: number
): Promise<FocusStore> {
  return updateFocusStore((current) => {
    if (
      current.timer.status !== 'running' ||
      current.timer.endAt !== expectedEndAt
    ) {
      return current;
    }

    const recovered = recoverFocusTimer(
      current.timer,
      current.history,
      endedAtMs
    );

    if (!recovered.completed) {
      return current;
    }

    return {
      ...current,
      timer: recovered.timer,
      history: recovered.history,
    };
  });
}

export function updateFocusSettings(
  settings: FocusSettings
): Promise<FocusStore> {
  return updateFocusStore((current) => {
    const normalized = normalizeSettings(settings);
    const timer =
      current.timer.status === 'idle' ||
      current.timer.status === 'completed'
        ? createIdleTimer(current.timer.mode, normalized)
        : current.timer;

    return {
      ...current,
      settings: normalized,
      timer,
    };
  });
}
