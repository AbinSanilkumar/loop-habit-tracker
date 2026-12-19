import type { FocusMode, FocusTimer } from './focusTimer';

export const FOCUS_ALARM_STATUSES = [
  'idle',
  'scheduled',
  'ringing',
  'acknowledged',
] as const;

export type FocusAlarmStatus = (typeof FOCUS_ALARM_STATUSES)[number];

export type FocusAlarmSettings = {
  enabled: boolean;
  vibration: boolean;
};

export type FocusAlarmState = {
  endAt: number | null;
  durationSeconds: number;
  mode: FocusMode;
  status: FocusAlarmStatus;
  acknowledgedAt: string | null;
  updatedAt: string;
};

export type FocusAlarmSnapshot = {
  endAt: number | null;
  durationSeconds: number;
  mode: FocusMode;
  vibration: boolean;
  ringing: boolean;
  acknowledgedEndAt: number | null;
};

export type FocusAlarmNativeAction =
  | 'none'
  | 'schedule'
  | 'cancel'
  | 'start'
  | 'stop';

export type FocusAlarmSchedule = {
  endAt: number;
  durationSeconds: number;
  mode: FocusMode;
  vibration: boolean;
};

export type FocusAlarmReconciliation = {
  state: FocusAlarmState;
  action: FocusAlarmNativeAction;
  schedule: FocusAlarmSchedule | null;
  showOverlay: boolean;
};

export const DEFAULT_FOCUS_ALARM_SETTINGS: FocusAlarmSettings = {
  enabled: true,
  vibration: true,
};

const MODE_SET = new Set<string>(['focus', 'shortBreak', 'longBreak']);
const STATUS_SET = new Set<string>(FOCUS_ALARM_STATUSES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isValidMode(value: unknown): value is FocusMode {
  return typeof value === 'string' && MODE_SET.has(value);
}

function isValidStatus(value: unknown): value is FocusAlarmStatus {
  return typeof value === 'string' && STATUS_SET.has(value);
}

function equalStateContent(
  first: FocusAlarmState,
  second: FocusAlarmState
): boolean {
  return (
    first.endAt === second.endAt &&
    first.durationSeconds === second.durationSeconds &&
    first.mode === second.mode &&
    first.status === second.status &&
    first.acknowledgedAt === second.acknowledgedAt
  );
}

function updateState(
  current: FocusAlarmState,
  values: Partial<FocusAlarmState>,
  nowMs: number
): FocusAlarmState {
  const candidate: FocusAlarmState = {
    ...current,
    ...values,
    updatedAt: new Date(nowMs).toISOString(),
  };

  return equalStateContent(current, candidate) ? current : candidate;
}

export function createIdleFocusAlarmState(
  nowMs: number = Date.now(),
  mode: FocusMode = 'focus'
): FocusAlarmState {
  return {
    endAt: null,
    durationSeconds: 0,
    mode,
    status: 'idle',
    acknowledgedAt: null,
    updatedAt: new Date(nowMs).toISOString(),
  };
}

export function createScheduledFocusAlarmState(
  endAt: number,
  durationSeconds: number,
  mode: FocusMode,
  nowMs: number = Date.now()
): FocusAlarmState {
  return {
    endAt,
    durationSeconds,
    mode,
    status: 'scheduled',
    acknowledgedAt: null,
    updatedAt: new Date(nowMs).toISOString(),
  };
}

export function acknowledgeFocusAlarmState(
  state: FocusAlarmState,
  nowMs: number = Date.now()
): FocusAlarmState {
  if (state.endAt === null) {
    return createIdleFocusAlarmState(nowMs, state.mode);
  }

  return updateState(
    state,
    {
      status: 'acknowledged',
      acknowledgedAt: new Date(nowMs).toISOString(),
    },
    nowMs
  );
}

export function shouldShowFocusAlarmOverlay(
  settings: FocusAlarmSettings,
  state: FocusAlarmState,
  nowMs: number = Date.now()
): boolean {
  return (
    settings.enabled &&
    state.endAt !== null &&
    state.status !== 'idle' &&
    state.status !== 'acknowledged' &&
    nowMs >= state.endAt
  );
}

export function parseFocusAlarmSettings(value: unknown): FocusAlarmSettings {
  if (value === undefined) {
    return { ...DEFAULT_FOCUS_ALARM_SETTINGS };
  }

  if (!isRecord(value)) {
    throw new Error('Stored focus alarm settings are not valid.');
  }

  if (
    typeof value.enabled !== 'boolean' ||
    typeof value.vibration !== 'boolean'
  ) {
    throw new Error('Stored focus alarm settings are not valid.');
  }

  return {
    enabled: value.enabled,
    vibration: value.vibration,
  };
}

export function parseFocusAlarmState(value: unknown): FocusAlarmState {
  if (value === undefined) {
    return createIdleFocusAlarmState();
  }

  if (!isRecord(value)) {
    throw new Error('Stored focus alarm state is not valid.');
  }

  const endAt = value.endAt;
  const durationSeconds = value.durationSeconds;
  const mode = value.mode;
  const status = value.status;
  const acknowledgedAt = value.acknowledgedAt;
  const updatedAt = value.updatedAt;

  if (
    (endAt !== null &&
      (typeof endAt !== 'number' ||
        !Number.isFinite(endAt) ||
        endAt <= 0)) ||
    typeof durationSeconds !== 'number' ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds < 0 ||
    !isValidMode(mode) ||
    !isValidStatus(status) ||
    (acknowledgedAt !== null && typeof acknowledgedAt !== 'string') ||
    typeof updatedAt !== 'string'
  ) {
    throw new Error('Stored focus alarm state is not valid.');
  }

  if (status !== 'idle' && endAt === null) {
    throw new Error('Stored focus alarm state has no end time.');
  }

  return {
    endAt,
    durationSeconds: Math.round(durationSeconds),
    mode,
    status,
    acknowledgedAt,
    updatedAt,
  };
}

export function reconcileFocusAlarm(
  timer: FocusTimer,
  settings: FocusAlarmSettings,
  storedState: FocusAlarmState,
  snapshot: FocusAlarmSnapshot | null,
  nowMs: number = Date.now()
): FocusAlarmReconciliation {
  let state = storedState;
  const nativeEndAt =
    snapshot && snapshot.endAt !== null && snapshot.endAt > 0
      ? snapshot.endAt
      : null;
  const nativeAcknowledgedEndAt =
    snapshot && snapshot.acknowledgedEndAt !== null
      ? snapshot.acknowledgedEndAt
      : null;
  const nativeRinging = snapshot?.ringing ?? false;

  if (
    state.status === 'idle' &&
    nativeEndAt !== null &&
    snapshot !== null
  ) {
    state = updateState(
      state,
      {
        endAt: nativeEndAt,
        durationSeconds: snapshot.durationSeconds,
        mode: snapshot.mode,
        status: nativeRinging ? 'ringing' : 'scheduled',
      },
      nowMs
    );
  }

  if (
    nativeAcknowledgedEndAt !== null &&
    state.endAt === nativeAcknowledgedEndAt &&
    state.status !== 'acknowledged'
  ) {
    state = acknowledgeFocusAlarmState(state, nowMs);
  }

  const makeSchedule = (
    endAt: number,
    durationSeconds: number,
    mode: FocusMode
  ): FocusAlarmSchedule => ({
    endAt,
    durationSeconds,
    mode,
    vibration: settings.vibration,
  });

  if (!settings.enabled) {
    const action: FocusAlarmNativeAction =
      nativeRinging || state.status === 'ringing'
        ? 'stop'
        : state.status === 'scheduled'
          ? 'cancel'
          : state.status === 'acknowledged'
            ? 'stop'
            : 'none';

    return {
      state:
        state.status === 'idle'
          ? state
          : createIdleFocusAlarmState(nowMs, state.mode),
      action,
      schedule: null,
      showOverlay: false,
    };
  }

  if (timer.status === 'running' && timer.endAt !== null) {
    if (state.status === 'acknowledged' && state.endAt === timer.endAt) {
      return {
        state,
        action: nativeRinging ? 'stop' : 'none',
        schedule: null,
        showOverlay: false,
      };
    }

    if (timer.endAt > nowMs) {
      const nextState = updateState(
        state,
        {
          endAt: timer.endAt,
          durationSeconds: timer.durationSeconds,
          mode: timer.mode,
          status: 'scheduled',
          acknowledgedAt: null,
        },
        nowMs
      );

      return {
        state: nextState,
        action: 'schedule',
        schedule: makeSchedule(
          timer.endAt,
          timer.durationSeconds,
          timer.mode
        ),
        showOverlay: false,
      };
    }

    const nextState = updateState(
      state,
      {
        endAt: timer.endAt,
        durationSeconds: timer.durationSeconds,
        mode: timer.mode,
        status: 'ringing',
        acknowledgedAt: null,
      },
      nowMs
    );

    return {
      state: nextState,
      action: nativeRinging ? 'none' : 'start',
      schedule: makeSchedule(
        timer.endAt,
        timer.durationSeconds,
        timer.mode
      ),
      showOverlay: shouldShowFocusAlarmOverlay(
        settings,
        nextState,
        nowMs
      ),
    };
  }

  if (timer.status === 'completed') {
    const activeEndAt = state.endAt ?? nativeEndAt;

    if (activeEndAt === null) {
      return {
        state:
          state.status === 'idle'
            ? state
            : createIdleFocusAlarmState(nowMs, state.mode),
        action: state.status === 'acknowledged' ? 'stop' : 'none',
        schedule: null,
        showOverlay: false,
      };
    }

    if (state.status === 'acknowledged') {
      return {
        state,
        action: 'stop',
        schedule: null,
        showOverlay: false,
      };
    }

    if (activeEndAt > nowMs) {
      const nextState = updateState(
        state,
        {
          endAt: activeEndAt,
          status: 'scheduled',
          acknowledgedAt: null,
        },
        nowMs
      );

      return {
        state: nextState,
        action: 'schedule',
        schedule: makeSchedule(
          activeEndAt,
          nextState.durationSeconds,
          nextState.mode
        ),
        showOverlay: false,
      };
    }

    const nextState = updateState(
      state,
      {
        endAt: activeEndAt,
        status: 'ringing',
        acknowledgedAt: null,
      },
      nowMs
    );

    return {
      state: nextState,
      action: nativeRinging ? 'none' : 'start',
      schedule: makeSchedule(
        activeEndAt,
        nextState.durationSeconds,
        nextState.mode
      ),
      showOverlay: shouldShowFocusAlarmOverlay(
        settings,
        nextState,
        nowMs
      ),
    };
  }

  if (state.status === 'ringing' || nativeRinging) {
    return {
      state,
      action: nativeRinging ? 'none' : 'start',
      schedule:
        state.endAt !== null
          ? makeSchedule(
              state.endAt,
              state.durationSeconds,
              state.mode
            )
          : null,
      showOverlay: shouldShowFocusAlarmOverlay(
        settings,
        state,
        nowMs
      ),
    };
  }

  if (state.status === 'scheduled' && state.endAt !== null) {
    if (nowMs >= state.endAt) {
      const nextState = updateState(
        state,
        { status: 'ringing' },
        nowMs
      );

      return {
        state: nextState,
        action: nativeRinging ? 'none' : 'start',
        schedule: makeSchedule(
          state.endAt,
          state.durationSeconds,
          state.mode
        ),
        showOverlay: true,
      };
    }

    return {
      state: createIdleFocusAlarmState(nowMs, state.mode),
      action: 'cancel',
      schedule: null,
      showOverlay: false,
    };
  }

  return {
    state:
      state.status === 'acknowledged'
        ? state
        : createIdleFocusAlarmState(nowMs, state.mode),
    action: state.status === 'acknowledged' ? 'stop' : 'none',
    schedule: null,
    showOverlay: false,
  };
}
