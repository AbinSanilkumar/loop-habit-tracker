export const FOCUS_MODES = ['focus', 'shortBreak', 'longBreak'] as const;

export const MAX_FOCUS_HISTORY = 1000;

export type FocusMode = (typeof FOCUS_MODES)[number];

export type FocusTimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export type FocusSettings = {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
};

export type FocusTimer = {
  mode: FocusMode;
  durationSeconds: number;
  remainingSeconds: number;
  status: FocusTimerStatus;
  endAt: number | null;
};

export type FocusSession = {
  id: string;
  durationSeconds: number;
  completedAt: string;
};

export const FOCUS_MODE_LABELS: Record<FocusMode, string> = {
  focus: 'Focus',
  shortBreak: 'Break',
  longBreak: 'Long Break',
};

export const FOCUS_MODE_A11Y_LABELS: Record<FocusMode, string> = {
  focus: 'Focus timer',
  shortBreak: 'Short break timer',
  longBreak: 'Long break timer',
};

export const DEFAULT_FOCUS_SETTINGS: FocusSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
};

type DurationConfig = {
  settingKey: keyof FocusSettings;
  min: number;
  max: number;
  step: number;
};

export const FOCUS_DURATION_CONFIG: Record<FocusMode, DurationConfig> = {
  focus: {
    settingKey: 'focusMinutes',
    min: 5,
    max: 120,
    step: 5,
  },
  shortBreak: {
    settingKey: 'shortBreakMinutes',
    min: 1,
    max: 30,
    step: 1,
  },
  longBreak: {
    settingKey: 'longBreakMinutes',
    min: 5,
    max: 60,
    step: 5,
  },
};

export function clampDurationMinutes(
  mode: FocusMode,
  value: number
): number {
  const config = FOCUS_DURATION_CONFIG[mode];

  if (!Number.isFinite(value)) {
    return config.min;
  }

  return Math.min(
    config.max,
    Math.max(config.min, Math.round(value))
  );
}

export function getDurationMinutes(
  settings: FocusSettings,
  mode: FocusMode
): number {
  return settings[FOCUS_DURATION_CONFIG[mode].settingKey];
}

export function setDurationMinutes(
  settings: FocusSettings,
  mode: FocusMode,
  value: number
): FocusSettings {
  const { settingKey } = FOCUS_DURATION_CONFIG[mode];

  return {
    ...settings,
    [settingKey]: clampDurationMinutes(mode, value),
  };
}

export function durationSecondsForMode(
  settings: FocusSettings,
  mode: FocusMode
): number {
  return getDurationMinutes(settings, mode) * 60;
}

export function createIdleTimer(
  mode: FocusMode,
  settings: FocusSettings
): FocusTimer {
  const durationSeconds = durationSecondsForMode(settings, mode);

  return {
    mode,
    durationSeconds,
    remainingSeconds: durationSeconds,
    status: 'idle',
    endAt: null,
  };
}

export function getRemainingSeconds(
  endAt: number,
  nowMs: number = Date.now()
): number {
  return Math.max(0, Math.ceil((endAt - nowMs) / 1000));
}

export function formatCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(
    2,
    '0'
  )}`;
}

export function formatFocusTotal(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const totalMinutes = Math.floor(safeSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${totalMinutes} min`;
}

export function getFocusStats(history: FocusSession[]): {
  completedSessions: number;
  totalFocusSeconds: number;
} {
  return history.reduce(
    (stats, session) => ({
      completedSessions: stats.completedSessions + 1,
      totalFocusSeconds: stats.totalFocusSeconds + session.durationSeconds,
    }),
    { completedSessions: 0, totalFocusSeconds: 0 }
  );
}

export function makeFocusSession(
  durationSeconds: number,
  completedAtMs: number
): FocusSession {
  return {
    id: `focus_${completedAtMs}`,
    durationSeconds: Math.max(1, Math.round(durationSeconds)),
    completedAt: new Date(completedAtMs).toISOString(),
  };
}

export type FocusTimerRecovery = {
  timer: FocusTimer;
  history: FocusSession[];
  completed: boolean;
  endedAtMs: number | null;
};

export function recoverFocusTimer(
  timer: FocusTimer,
  history: FocusSession[],
  nowMs: number = Date.now()
): FocusTimerRecovery {
  if (timer.status !== 'running' || timer.endAt === null) {
    return {
      timer,
      history,
      completed: false,
      endedAtMs: null,
    };
  }

  const remainingSeconds = getRemainingSeconds(timer.endAt, nowMs);

  if (remainingSeconds > 0) {
    return {
      timer:
        remainingSeconds === timer.remainingSeconds
          ? timer
          : { ...timer, remainingSeconds },
      history,
      completed: false,
      endedAtMs: null,
    };
  }

  const endedAtMs = timer.endAt;
  let nextHistory = history;

  if (timer.mode === 'focus') {
    const session = makeFocusSession(timer.durationSeconds, endedAtMs);

    if (!nextHistory.some((item) => item.id === session.id)) {
      nextHistory = [session, ...nextHistory];
    }
  }

  return {
    timer: {
      ...timer,
      remainingSeconds: 0,
      status: 'completed',
      endAt: null,
    },
    history: nextHistory.slice(0, MAX_FOCUS_HISTORY),
    completed: true,
    endedAtMs,
  };
}

export function getTimerButtonLabel(
  timer: FocusTimer
): string {
  if (timer.status === 'running') {
    return `Pause ${FOCUS_MODE_A11Y_LABELS[timer.mode]}`;
  }

  if (timer.status === 'paused') {
    return `Resume ${FOCUS_MODE_A11Y_LABELS[timer.mode]}`;
  }

  if (timer.status === 'completed') {
    return `Start another ${FOCUS_MODE_A11Y_LABELS[timer.mode]}`;
  }

  return `Start ${FOCUS_MODE_A11Y_LABELS[timer.mode]}`;
}
