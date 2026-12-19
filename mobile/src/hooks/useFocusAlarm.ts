import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';

import {
  cancelFocusAlarm,
  getFocusAlarmSnapshot,
  isNativeFocusAlarmAvailable,
  scheduleFocusAlarm,
  startFocusAlarmNow,
  stopFocusAlarm,
} from '../services/focusAlarmService';
import {
  loadFocusStore,
  subscribeFocusStore,
} from '../storage/focusStorage';
import type { FocusStore } from '../storage/focusStorage';
import {
  acknowledgeFocusAlarm,
  loadFocusAlarmStore,
  saveFocusAlarmState,
  subscribeFocusAlarmStore,
} from '../storage/focusAlarmStorage';
import type { FocusAlarmStore } from '../storage/focusAlarmStorage';
import {
  DEFAULT_FOCUS_ALARM_SETTINGS,
  createIdleFocusAlarmState,
  reconcileFocusAlarm,
} from '../utils/focusAlarm';
import type {
  FocusAlarmSettings,
  FocusAlarmState,
} from '../utils/focusAlarm';
import { showStorageErrorAlert } from '../utils/storageErrors';

const EXPIRY_BUFFER_MS = 250;

export type FocusAlarmController = {
  hydrated: boolean;
  settings: FocusAlarmSettings;
  state: FocusAlarmState;
  showOverlay: boolean;
  stopAlarm: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useFocusAlarm(): FocusAlarmController {
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [settings, setSettings] = useState<FocusAlarmSettings>(
    DEFAULT_FOCUS_ALARM_SETTINGS
  );
  const [state, setState] = useState<FocusAlarmState>(() =>
    createIdleFocusAlarmState()
  );
  const [showOverlay, setShowOverlay] = useState(false);

  const focusRef = useRef<FocusStore | null>(null);
  const alarmRef = useRef<FocusAlarmStore | null>(null);
  const mountedRef = useRef(true);
  const alertRef = useRef(false);
  const appActiveRef = useRef(AppState.currentState === 'active');
  const syncQueueRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const syncAlarm = useCallback((): Promise<void> => {
    const run = syncQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        const focus = focusRef.current;
        const alarm = alarmRef.current;

        if (!focus || !alarm) {
          return;
        }

        const snapshot = await getFocusAlarmSnapshot();
        const plan = reconcileFocusAlarm(
          focus.timer,
          alarm.settings,
          alarm.state,
          snapshot,
          Date.now()
        );

        if (
          plan.action === 'start' &&
          !appActiveRef.current &&
          isNativeFocusAlarmAvailable()
        ) {
          return;
        }

        if (plan.action === 'schedule' && plan.schedule) {
          await scheduleFocusAlarm(plan.schedule);
        } else if (plan.action === 'cancel') {
          await cancelFocusAlarm();
        } else if (plan.action === 'start' && plan.schedule) {
          await startFocusAlarmNow(plan.schedule);
        } else if (plan.action === 'stop') {
          await stopFocusAlarm();
        }

        if (plan.state !== alarm.state) {
          const saved = await saveFocusAlarmState(plan.state);

          if (mountedRef.current) {
            alarmRef.current = saved;
            setSettings(saved.settings);
            setState(saved.state);
          }
        }

        if (mountedRef.current) {
          setShowOverlay(plan.showOverlay);
          alertRef.current = false;
        }
      })
      .catch(() => {
        if (!mountedRef.current || alertRef.current) {
          return;
        }

        alertRef.current = true;
        Alert.alert(
          'Could not update focus alarm',
          'Your timer is still saved. Check notification permission and try again.'
        );
      });

    syncQueueRef.current = run;

    return run;
  }, []);

  useEffect(() => {
    let active = true;

    const unsubscribeFocus = subscribeFocusStore((store) => {
      if (!active) {
        return;
      }

      focusRef.current = store;
      void syncAlarm();
    });

    const unsubscribeAlarm = subscribeFocusAlarmStore((store) => {
      if (!active) {
        return;
      }

      alarmRef.current = store;
      setSettings(store.settings);
      setState(store.state);
      void syncAlarm();
    });

    Promise.all([loadFocusStore(), loadFocusAlarmStore()])
      .then(([focusStore, alarmStore]) => {
        if (!active) {
          return;
        }

        focusRef.current = focusStore;
        alarmRef.current = alarmStore;
        setSettings(alarmStore.settings);
        setState(alarmStore.state);
        setHydrated(true);
        void syncAlarm();
      })
      .catch((error) => {
        if (!active) {
          return;
        }

        showStorageErrorAlert('Could not load focus alarm', error, {
          onRetry: () => {
            if (mountedRef.current) {
              setLoadAttempt((current) => current + 1);
            }
          },
        });
      });

    return () => {
      active = false;
      unsubscribeFocus();
      unsubscribeAlarm();
    };
  }, [loadAttempt, syncAlarm]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (appState) => {
        appActiveRef.current = appState === 'active';

        if (appState === 'active') {
          void syncAlarm();
        }
      }
    );

    return () => subscription.remove();
  }, [syncAlarm]);

  useEffect(() => {
    if (!hydrated || !alarmRef.current || !settings.enabled) {
      return;
    }

    const endAt =
      alarmRef.current.state.endAt ??
      focusRef.current?.timer.endAt ??
      null;

    if (
      endAt === null ||
      endAt <= Date.now() ||
      alarmRef.current.state.status === 'acknowledged'
    ) {
      return;
    }

    const delay = Math.max(
      EXPIRY_BUFFER_MS,
      Math.min(endAt - Date.now() + EXPIRY_BUFFER_MS, 2_147_000_000)
    );
    const timeout = setTimeout(() => {
      void syncAlarm();
    }, delay);

    return () => clearTimeout(timeout);
  }, [
    hydrated,
    settings.enabled,
    state.endAt,
    state.status,
    syncAlarm,
  ]);

  const stopAlarm = useCallback(async () => {
    try {
      await stopFocusAlarm();
    } catch {
      if (mountedRef.current) {
        Alert.alert(
          'Could not stop focus alarm',
          'Try the Stop action on the notification or close Loop and reopen it.'
        );
      }

      return;
    }

    try {
      const saved = await acknowledgeFocusAlarm();

      if (mountedRef.current) {
        alarmRef.current = saved;
        setSettings(saved.settings);
        setState(saved.state);
        setShowOverlay(false);
      }
    } catch (error) {
      if (mountedRef.current) {
        setShowOverlay(false);
        showStorageErrorAlert('Could not save focus alarm', error);
      }
    }
  }, []);

  return {
    hydrated,
    settings,
    state,
    showOverlay:
      hydrated &&
      showOverlay &&
      state.status !== 'acknowledged',
    stopAlarm,
    refresh: syncAlarm,
  };
}
