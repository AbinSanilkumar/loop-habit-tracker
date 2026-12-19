import { useEffect } from 'react';
import { Alert, AppState } from 'react-native';

import { syncTaskReminders } from '../services/taskReminderService';
import { subscribeTaskStore } from '../storage/dashboardStorage';

const TASK_SYNC_DEBOUNCE_MS = 350;

export function useTaskReminderSync(): void {
  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    let alerted = false;

    const sync = () => {
      void syncTaskReminders().catch(() => {
        if (!active || alerted) {
          return;
        }

        alerted = true;
        Alert.alert(
          'Could not schedule reminders',
          'Your settings are saved. Check notification permissions in your device settings and try again.'
        );
      });
    };

    const scheduleSync = () => {
      if (timeout) {
        clearTimeout(timeout);
      }

      timeout = setTimeout(() => {
        timeout = null;
        sync();
      }, TASK_SYNC_DEBOUNCE_MS);
    };

    const unsubscribe = subscribeTaskStore(scheduleSync);

    const appStateSubscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          alerted = false;
          sync();
        }
      }
    );

    scheduleSync();

    return () => {
      active = false;

      if (timeout) {
        clearTimeout(timeout);
      }

      unsubscribe();
      appStateSubscription.remove();
    };
  }, []);
}
