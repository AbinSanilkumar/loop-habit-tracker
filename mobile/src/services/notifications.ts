import { Linking, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import type { PermissionResponse } from 'expo';

export const TASK_REMINDER_CHANNEL_ID = 'loop-task-reminders';

export type PermissionState = {
  status: 'granted' | 'denied' | 'undetermined';
  canAskAgain: boolean;
};

let handlerConfigured = false;
let taskReminderChannelPromise: Promise<void> | null = null;

function mapPermission(
  permission: PermissionResponse
): PermissionState {
  return {
    status: permission.granted
      ? 'granted'
      : permission.status === 'undetermined'
        ? 'undetermined'
        : 'denied',
    canAskAgain: permission.canAskAgain,
  };
}

export function configureNotificationHandler(): void {
  if (handlerConfigured) {
    return;
  }

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  handlerConfigured = true;
}

export function configureTaskReminderChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return Promise.resolve();
  }

  if (!taskReminderChannelPromise) {
    taskReminderChannelPromise = Notifications.setNotificationChannelAsync(
      TASK_REMINDER_CHANNEL_ID,
      {
        name: 'Task reminders',
        description: 'Gentle reminders for tasks and upcoming deadlines.',
        importance: AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#527B9A',
        enableVibrate: true,
        enableLights: true,
        showBadge: true,
      }
    )
      .then(() => undefined)
      .catch((error: unknown) => {
        taskReminderChannelPromise = null;
        throw error;
      });
  }

  return taskReminderChannelPromise;
}

export async function getNotificationPermission(): Promise<PermissionState> {
  try {
    return mapPermission(await Notifications.getPermissionsAsync());
  } catch {
    return { status: 'undetermined', canAskAgain: false };
  }
}

export async function requestNotificationPermission(): Promise<PermissionState> {
  try {
    const current = await Notifications.getPermissionsAsync();

    if (current.granted) {
      return mapPermission(current);
    }

    if (!current.canAskAgain) {
      return mapPermission(current);
    }

    return mapPermission(
      await Notifications.requestPermissionsAsync({
        ios: {
          allowAlert: true,
          allowBadge: false,
          allowSound: true,
        },
      })
    );
  } catch {
    return { status: 'denied', canAskAgain: false };
  }
}

export async function getExactAlarmPermission(): Promise<PermissionState> {
  if (Platform.OS !== 'android') {
    return { status: 'granted', canAskAgain: true };
  }

  try {
    return mapPermission(
      await Notifications.getExactAlarmPermissionsAsync()
    );
  } catch {
    return { status: 'denied', canAskAgain: false };
  }
}

export async function requestExactAlarmPermission(): Promise<PermissionState> {
  if (Platform.OS !== 'android') {
    return { status: 'granted', canAskAgain: true };
  }

  try {
    return mapPermission(
      await Notifications.requestExactAlarmPermissionsAsync()
    );
  } catch {
    return getExactAlarmPermission();
  }
}

export function openSystemSettings(): Promise<void> {
  return Linking.openSettings();
}

export async function sendTestTaskReminder(): Promise<void> {
  await configureTaskReminderChannel();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Task reminder test',
      body: 'This is how Loop will nudge you about tasks still due today.',
      sound: true,
      data: { loopKind: 'task-reminder-test' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
      channelId: TASK_REMINDER_CHANNEL_ID,
    },
  });
}
