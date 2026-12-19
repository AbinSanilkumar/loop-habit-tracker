import * as Notifications from 'expo-notifications';

import { loadTasks } from '../storage/dashboardStorage';
import { loadReminder } from '../storage/onboardingStorage';
import {
  buildTaskDeadlinePlan,
  buildTaskReminderPlan,
  getTaskDeadlineMessage,
  getTaskReminderMessage,
} from '../utils/taskReminders';
import {
  TASK_REMINDER_CHANNEL_ID,
  configureTaskReminderChannel,
  getNotificationPermission,
} from './notifications';
import type { PermissionState } from './notifications';

const DAILY_LOOP_KIND = 'task-reminder';
const DEADLINE_LOOP_KIND = 'task-deadline-reminder';
const DAILY_IDENTIFIER_PREFIX = 'loop-task-reminder-';
const DEADLINE_IDENTIFIER_PREFIX = 'loop-task-deadline-';

export type TaskReminderSyncResult = {
  scheduled: number;
  cancelled: number;
  permission: PermissionState['status'];
};

let syncQueue: Promise<TaskReminderSyncResult> = Promise.resolve({
  scheduled: 0,
  cancelled: 0,
  permission: 'undetermined',
});

function isOwnedReminder(
  request: Notifications.NotificationRequest
): boolean {
  const kind = request.content.data?.loopKind;

  return kind === DAILY_LOOP_KIND || kind === DEADLINE_LOOP_KIND;
}

async function cancelOwnedReminders(): Promise<number> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const owned = scheduled.filter(isOwnedReminder);

  await Promise.all(
    owned.map((request) =>
      Notifications.cancelScheduledNotificationAsync(request.identifier)
    )
  );

  return owned.length;
}

async function runSync(): Promise<TaskReminderSyncResult> {
  const [reminder, tasks] = await Promise.all([
    loadReminder(),
    loadTasks(),
  ]);
  const cancelled = await cancelOwnedReminders();

  if (!reminder.enabled && !reminder.deadlineEnabled) {
    return {
      scheduled: 0,
      cancelled,
      permission: 'granted',
    };
  }

  const permission = await getNotificationPermission();

  if (permission.status !== 'granted') {
    return {
      scheduled: 0,
      cancelled,
      permission: permission.status,
    };
  }

  await configureTaskReminderChannel();

  const dailyPlan = reminder.enabled
    ? buildTaskReminderPlan(tasks, reminder)
    : [];
  const deadlinePlan = reminder.deadlineEnabled
    ? buildTaskDeadlinePlan(tasks, reminder)
    : [];
  let scheduled = 0;

  for (const item of dailyPlan) {
    const message = getTaskReminderMessage(item.pendingCount);

    await Notifications.scheduleNotificationAsync({
      identifier: `${DAILY_IDENTIFIER_PREFIX}${item.dateKey}`,
      content: {
        title: message.title,
        body: message.body,
        sound: true,
        data: {
          loopKind: DAILY_LOOP_KIND,
          dateKey: item.dateKey,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(item.triggerAt),
        channelId: TASK_REMINDER_CHANNEL_ID,
      },
    });

    scheduled += 1;
  }

  for (const item of deadlinePlan) {
    const message = getTaskDeadlineMessage(item.title, item.dueTime);

    await Notifications.scheduleNotificationAsync({
      identifier: `${DEADLINE_IDENTIFIER_PREFIX}${item.taskId}`,
      content: {
        title: message.title,
        body: message.body,
        sound: true,
        data: {
          loopKind: DEADLINE_LOOP_KIND,
          taskId: item.taskId,
          dateKey: item.dateKey,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(item.triggerAt),
        channelId: TASK_REMINDER_CHANNEL_ID,
      },
    });

    scheduled += 1;
  }

  return {
    scheduled,
    cancelled,
    permission: 'granted',
  };
}

export function syncTaskReminders(): Promise<TaskReminderSyncResult> {
  const next = syncQueue.catch(() => undefined).then(runSync);
  syncQueue = next;

  return next;
}
