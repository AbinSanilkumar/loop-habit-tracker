import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';

import {
  completeFocusSession,
  recoverExpiredFocusSession,
  updateFocusStore,
} from '../storage/focusStorage';
import {
  FocusMode,
  FocusSession,
  FocusSettings,
  FocusTimer,
  clampDurationMinutes,
  createIdleTimer,
  durationSecondsForMode,
  getFocusStats,
  getRemainingSeconds,
  recoverFocusTimer,
} from '../utils/focusTimer';
import { showStorageErrorAlert } from '../utils/storageErrors';

export type FocusTimerController = {
  hydrated: boolean;
  settings: FocusSettings;
  timer: FocusTimer;
  history: FocusSession[];
  completedSessions: number;
  totalFocusSeconds: number;
  hasProgress: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  reset: () => void;
  switchMode: (mode: FocusMode) => void;
  updateSettings: (settings: FocusSettings) => Promise<void>;
};

export function useFocusTimer(): FocusTimerController {
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [settings, setSettings] = useState<FocusSettings>(() => ({
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  }));
  const [timer, setTimer] = useState<FocusTimer>(() =>
    createIdleTimer('focus', {
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
    })
  );
  const [history, setHistory] = useState<FocusSession[]>([]);
  const [appActive, setAppActive] = useState(
    AppState.currentState !== 'background'
  );

  const settingsRef = useRef(settings);
  const timerRef = useRef(timer);
  const historyRef = useRef(history);
  const timerSequenceRef = useRef(0);
  const settingsSaveRef = useRef<Promise<void> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const applyTimer = useCallback((next: FocusTimer) => {
    timerRef.current = next;
    setTimer(next);
  }, []);

  const persistTimer = useCallback(
    (nextTimer: FocusTimer) => {
      if (!mountedRef.current) {
        return;
      }

      const previousTimer = timerRef.current;
      const sequence = timerSequenceRef.current + 1;
      timerSequenceRef.current = sequence;

      applyTimer(nextTimer);

      void (async () => {
        try {
          const next = await updateFocusStore((current) => ({
            ...current,
            timer: nextTimer,
          }));

          if (!mountedRef.current) {
            return;
          }

          settingsRef.current = next.settings;
          historyRef.current = next.history;
          setSettings(next.settings);
          setHistory(next.history);

          if (sequence === timerSequenceRef.current) {
            timerRef.current = next.timer;
            setTimer(next.timer);
          }
        } catch (error) {
          if (!mountedRef.current) {
            return;
          }

          if (sequence === timerSequenceRef.current) {
            timerRef.current = previousTimer;
            setTimer(previousTimer);
          }

          showStorageErrorAlert('Could not save focus timer', error);
        }
      })();
    },
    [applyTimer]
  );

  const persistCompletion = useCallback(
    (
      expectedEndAt: number,
      endedAtMs: number,
      sequence: number
    ) => {
      void (async () => {
        try {
          const next = await completeFocusSession(
            expectedEndAt,
            endedAtMs
          );

          if (!mountedRef.current) {
            return;
          }

          settingsRef.current = next.settings;
          historyRef.current = next.history;
          setSettings(next.settings);
          setHistory(next.history);

          if (sequence === timerSequenceRef.current) {
            timerRef.current = next.timer;
            setTimer(next.timer);
          }
        } catch (error) {
          if (!mountedRef.current) {
            return;
          }

          showStorageErrorAlert(
            'Could not save focus session',
            error
          );
        }
      })();
    },
    []
  );

  const finishTimer = useCallback(
    (current: FocusTimer) => {
      if (!mountedRef.current) {
        return;
      }

      if (current.status !== 'running' || current.endAt === null) {
        return;
      }

      const endedAt = current.endAt;
      const sequence = timerSequenceRef.current + 1;
      timerSequenceRef.current = sequence;

      const recovered = recoverFocusTimer(
        current,
        historyRef.current,
        endedAt
      );

      if (!recovered.completed) {
        return;
      }

      if (recovered.history !== historyRef.current) {
        historyRef.current = recovered.history;
        setHistory(recovered.history);
      }

      applyTimer(recovered.timer);
      persistCompletion(endedAt, endedAt, sequence);

      AccessibilityInfo.announceForAccessibility?.(
        current.mode === 'focus'
          ? 'Focus session complete.'
          : 'Break complete.'
      );
    },
    [applyTimer, persistCompletion]
  );

  const syncTimer = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }

    const current = timerRef.current;

    if (current.status !== 'running' || current.endAt === null) {
      return;
    }

    const remainingSeconds = getRemainingSeconds(current.endAt);

    if (remainingSeconds <= 0) {
      finishTimer(current);
      return;
    }

    if (remainingSeconds !== current.remainingSeconds) {
      applyTimer({
        ...current,
        remainingSeconds,
      });
    }
  }, [applyTimer, finishTimer]);

  useEffect(() => {
    let active = true;

    recoverExpiredFocusSession()
      .then((store) => {
        if (!active) {
          return;
        }

        const nextSettings = store.settings;
        const nextHistory = store.history;
        let nextTimer = store.timer;

        if (nextTimer.status === 'idle') {
          nextTimer = createIdleTimer(nextTimer.mode, nextSettings);
        } else if (
          nextTimer.status === 'running' &&
          nextTimer.endAt !== null
        ) {
          nextTimer = {
            ...nextTimer,
            remainingSeconds: getRemainingSeconds(nextTimer.endAt),
          };
        }

        settingsRef.current = nextSettings;
        timerRef.current = nextTimer;
        historyRef.current = nextHistory;

        setSettings(nextSettings);
        setTimer(nextTimer);
        setHistory(nextHistory);
        setHydrated(true);
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load focus timer', error, {
          onRetry: () => {
            if (mountedRef.current) {
              setLoadAttempt((current) => current + 1);
            }
          },
        });
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  useEffect(() => {
    if (!appActive || timer.status !== 'running') {
      return;
    }

    syncTimer();
    const interval = setInterval(syncTimer, 250);

    return () => clearInterval(interval);
  }, [appActive, syncTimer, timer.endAt, timer.status]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (state) => {
        const active = state === 'active';

        setAppActive(active);

        if (active) {
          syncTimer();
        }
      }
    );

    return () => subscription.remove();
  }, [syncTimer]);

  const start = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }

    const current = timerRef.current;

    if (current.status === 'running') {
      if (
        current.endAt !== null &&
        getRemainingSeconds(current.endAt) <= 0
      ) {
        finishTimer(current);
      }

      return;
    }

    const now = Date.now();
    const freshDuration = durationSecondsForMode(
      settingsRef.current,
      current.mode
    );
    const hasExistingProgress =
      current.status === 'paused' && current.remainingSeconds > 0;
    const durationSeconds = hasExistingProgress
      ? current.durationSeconds
      : freshDuration;
    const remainingSeconds = hasExistingProgress
      ? current.remainingSeconds
      : freshDuration;

    persistTimer({
      ...current,
      durationSeconds,
      remainingSeconds,
      status: 'running',
      endAt: now + remainingSeconds * 1000,
    });
  }, [finishTimer, persistTimer]);

  const pause = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }

    const current = timerRef.current;

    if (current.status !== 'running' || current.endAt === null) {
      return;
    }

    const remainingSeconds = getRemainingSeconds(current.endAt);

    if (remainingSeconds <= 0) {
      finishTimer(current);
      return;
    }

    persistTimer({
      ...current,
      remainingSeconds,
      status: 'paused',
      endAt: null,
    });
  }, [finishTimer, persistTimer]);

  const resume = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }

    const current = timerRef.current;

    if (current.status !== 'paused' || current.remainingSeconds <= 0) {
      return;
    }

    persistTimer({
      ...current,
      status: 'running',
      endAt: Date.now() + current.remainingSeconds * 1000,
    });
  }, [persistTimer]);

  const toggle = useCallback(() => {
    const status = timerRef.current.status;

    if (status === 'running') {
      pause();
      return;
    }

    if (status === 'paused') {
      resume();
      return;
    }

    start();
  }, [pause, resume, start]);

  const reset = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }

    const current = timerRef.current;

    if (
      current.status === 'running' &&
      current.endAt !== null &&
      getRemainingSeconds(current.endAt) <= 0
    ) {
      finishTimer(current);
      return;
    }

    persistTimer(
      createIdleTimer(current.mode, settingsRef.current)
    );
  }, [finishTimer, persistTimer]);

  const switchMode = useCallback(
    (mode: FocusMode) => {
      if (!mountedRef.current) {
        return;
      }

      const current = timerRef.current;

      if (
        current.status === 'running' &&
        current.endAt !== null &&
        getRemainingSeconds(current.endAt) <= 0
      ) {
        finishTimer(current);
        return;
      }

      if (mode === current.mode) {
        return;
      }

      persistTimer(createIdleTimer(mode, settingsRef.current));
    },
    [finishTimer, persistTimer]
  );

  const updateSettings = useCallback(
    (nextValue: FocusSettings) => {
      if (!mountedRef.current) {
        return Promise.resolve();
      }

      if (settingsSaveRef.current) {
        return settingsSaveRef.current;
      }

      const timerSequence = timerSequenceRef.current;
      const nextSettings: FocusSettings = {
        focusMinutes: clampDurationMinutes(
          'focus',
          nextValue.focusMinutes
        ),
        shortBreakMinutes: clampDurationMinutes(
          'shortBreak',
          nextValue.shortBreakMinutes
        ),
        longBreakMinutes: clampDurationMinutes(
          'longBreak',
          nextValue.longBreakMinutes
        ),
      };

      const save = (async () => {
        try {
          const next = await updateFocusStore((current) => {
            const timer =
              current.timer.status === 'idle' ||
              current.timer.status === 'completed'
                ? createIdleTimer(
                    current.timer.mode,
                    nextSettings
                  )
                : current.timer;

            return {
              ...current,
              settings: nextSettings,
              timer,
            };
          });

          if (!mountedRef.current) {
            return;
          }

          settingsRef.current = next.settings;
          historyRef.current = next.history;
          setSettings(next.settings);
          setHistory(next.history);

          if (
            timerSequence === timerSequenceRef.current &&
            (next.timer.status === 'idle' ||
              next.timer.status === 'completed')
          ) {
            timerRef.current = next.timer;
            setTimer(next.timer);
          }
        } catch (error) {
          if (mountedRef.current) {
            showStorageErrorAlert(
              'Could not save timer settings',
              error
            );
          }

          throw error;
        }
      })();

      settingsSaveRef.current = save;

      const clear = () => {
        if (settingsSaveRef.current === save) {
          settingsSaveRef.current = null;
        }
      };

      void save.then(clear, clear);

      return save;
    },
    []
  );

  const focusStats = useMemo(() => getFocusStats(history), [history]);

  return {
    hydrated,
    settings,
    timer,
    history,
    completedSessions: focusStats.completedSessions,
    totalFocusSeconds: focusStats.totalFocusSeconds,
    hasProgress:
      timer.status === 'running' || timer.status === 'paused',
    start,
    pause,
    resume,
    toggle,
    reset,
    switchMode,
    updateSettings,
  };
}
