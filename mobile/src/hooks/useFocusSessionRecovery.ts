import { useEffect } from 'react';
import { AppState } from 'react-native';

import {
  recoverExpiredFocusSession,
  subscribeFocusStore,
} from '../storage/focusStorage';
import type { FocusStore } from '../storage/focusStorage';
import { showStorageErrorAlert } from '../utils/storageErrors';

const EXPIRY_BUFFER_MS = 250;

export function useFocusSessionRecovery(): void {
  useEffect(() => {
    let active = true;
    let expiryTimeout: ReturnType<typeof setTimeout> | null = null;
    let recoveryInFlight = false;
    let queuedRecovery = false;
    let storeVersion = 0;
    let appIsActive =
      AppState.currentState !== 'background' &&
      AppState.currentState !== 'inactive';

    const clearExpiryTimeout = () => {
      if (expiryTimeout) {
        clearTimeout(expiryTimeout);
        expiryTimeout = null;
      }
    };

    const scheduleExpiry = (store: FocusStore) => {
      if (!active || !appIsActive) {
        return;
      }

      clearExpiryTimeout();

      const { timer } = store;

      if (timer.status !== 'running' || timer.endAt === null) {
        return;
      }

      const delay = Math.max(
        EXPIRY_BUFFER_MS,
        timer.endAt - Date.now() + EXPIRY_BUFFER_MS
      );

      expiryTimeout = setTimeout(() => {
        expiryTimeout = null;
        void recover();
      }, delay);
    };

    const recover = async () => {
      if (!active || !appIsActive) {
        return;
      }

      if (recoveryInFlight) {
        queuedRecovery = true;
        return;
      }

      recoveryInFlight = true;
      const startVersion = storeVersion;

      try {
        const store = await recoverExpiredFocusSession();

        if (!active) {
          return;
        }

        if (storeVersion === startVersion) {
          scheduleExpiry(store);
        }
      } catch (error) {
        queuedRecovery = false;

        if (!active) {
          return;
        }

        showStorageErrorAlert(
          'Could not update focus session',
          error,
          {
            onRetry: () => {
              void recover();
            },
          }
        );
      } finally {
        recoveryInFlight = false;

        if (queuedRecovery && active && appIsActive) {
          queuedRecovery = false;
          void recover();
        }
      }
    };

    const unsubscribe = subscribeFocusStore((store) => {
      if (!active) {
        return;
      }

      storeVersion += 1;
      scheduleExpiry(store);
    });

    const appStateSubscription = AppState.addEventListener(
      'change',
      (state) => {
        if (state === 'active') {
          appIsActive = true;
          void recover();
          return;
        }

        appIsActive = false;
        clearExpiryTimeout();
      }
    );

    void recover();

    return () => {
      active = false;
      appIsActive = false;
      clearExpiryTimeout();
      unsubscribe();
      appStateSubscription.remove();
    };
  }, []);
}
