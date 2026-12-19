import { Alert } from 'react-native';
import type { AlertButton } from 'react-native';

import { isStorageError } from '../storage/storageUtils';

type StorageAlertOptions = {
  message?: string;
  onRetry?: () => void;
  onGoBack?: () => void;
  retryLabel?: string;
  goBackLabel?: string;
};

export function getStorageErrorMessage(error: unknown): string {
  if (isStorageError(error)) {
    switch (error.kind) {
      case 'read':
        return "We couldn't read your saved data. Your data has not been changed.";
      case 'parse':
        return "Some saved data couldn't be read safely. Your data has not been changed.";
      case 'validation':
        return "Some data isn't in the expected format. Nothing was changed.";
      case 'write':
        return "We couldn't save your changes. Your previous data is still on this device.";
    }
  }

  return 'Something went wrong while accessing saved data. Please try again.';
}

export function showStorageErrorAlert(
  title: string,
  error: unknown,
  options: StorageAlertOptions = {}
): void {
  const buttons: AlertButton[] = [];

  if (options.onRetry) {
    buttons.push({
      text: options.retryLabel ?? 'Retry',
      onPress: options.onRetry,
    });
  }

  if (options.onGoBack) {
    buttons.push({
      text: options.goBackLabel ?? 'Go back',
      style: 'cancel',
      onPress: options.onGoBack,
    });
  }

  if (buttons.length === 0) {
    buttons.push({ text: 'OK' });
  }

  Alert.alert(
    title,
    options.message ?? getStorageErrorMessage(error),
    buttons
  );
}
