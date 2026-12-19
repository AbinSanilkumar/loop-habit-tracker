import type { Task } from '../storage/dashboardStorage';
import type { ReminderSettings } from '../storage/onboardingStorage';
import { addLocalDays, fromDateKey, toDateKey } from './calendar';
import { formatTime12, isValidTime } from './time';

export const TASK_REMINDER_DAYS_AHEAD = 30;
export const MAX_DEADLINE_REMINDERS = 30;

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export type TaskReminderPlanItem = {
  dateKey: string;
  pendingCount: number;
  triggerAt: number;
};

export type TaskDeadlinePlanItem = {
  taskId: string;
  dateKey: string;
  dueTime: string;
  title: string;
  triggerAt: number;
};

export function getPendingTaskCountForDate(
  tasks: Task[],
  dateKey: string
): number {
  return tasks.filter(
    (task) => task.date === dateKey && !task.completed
  ).length;
}

export function getTaskReminderMessage(pendingCount: number): {
  title: string;
  body: string;
} {
  const safeCount = Math.max(0, Math.floor(pendingCount));

  if (safeCount === 1) {
    return {
      title: 'One task still waiting',
      body: 'You have 1 pending task for today. Complete it before the day ends.',
    };
  }

  return {
    title: 'Tasks still waiting',
    body: `You have ${safeCount} pending tasks for today. Complete them before the day ends.`,
  };
}

export function buildTaskReminderPlan(
  tasks: Task[],
  settings: ReminderSettings,
  nowMs: number = Date.now(),
  daysAhead: number = TASK_REMINDER_DAYS_AHEAD
): TaskReminderPlanItem[] {
  if (!settings.enabled || !isValidTime(settings.time)) {
    return [];
  }

  const [hourText, minuteText] = settings.time.split(':');
  const hour = Number(hourText);
  const minute = Number(minuteText);
  const now = new Date(nowMs);
  const plan: TaskReminderPlanItem[] = [];
  const safeDays = Math.max(1, Math.floor(daysAhead));

  for (let offset = 0; offset < safeDays; offset += 1) {
    const dateKey = toDateKey(addLocalDays(now, offset));
    const date = fromDateKey(dateKey);

    if (!date) {
      continue;
    }

    date.setHours(hour, minute, 0, 0);
    const triggerAt = date.getTime();

    if (triggerAt <= nowMs) {
      continue;
    }

    const pendingCount = getPendingTaskCountForDate(tasks, dateKey);

    if (pendingCount <= 0) {
      continue;
    }

    plan.push({
      dateKey,
      pendingCount,
      triggerAt,
    });
  }

  return plan;
}

export function getTaskDeadlineAt(task: Task): number | null {
  if (!task.dueTime || !isValidTime(task.dueTime)) {
    return null;
  }

  const date = fromDateKey(task.date);

  if (!date) {
    return null;
  }

  const [hourText, minuteText] = task.dueTime.split(':');
  date.setHours(Number(hourText), Number(minuteText), 0, 0);

  return date.getTime();
}

export function getTaskDeadlineMessage(
  title: string,
  dueTime: string
): {
  title: string;
  body: string;
} {
  return {
    title: 'Task due soon',
    body: `"${title}" is due at ${formatTime12(dueTime)}.`,
  };
}

export function buildTaskDeadlinePlan(
  tasks: Task[],
  settings: ReminderSettings,
  nowMs: number = Date.now(),
  limit: number = MAX_DEADLINE_REMINDERS
): TaskDeadlinePlanItem[] {
  if (!settings.deadlineEnabled) {
    return [];
  }

  const leadMs = settings.deadlineLeadMinutes * MINUTE_MS;
  const horizon = nowMs + TASK_REMINDER_DAYS_AHEAD * DAY_MS;
  const safeLimit = Math.max(0, Math.floor(limit));
  const plan: TaskDeadlinePlanItem[] = [];

  for (const task of tasks) {
    if (task.completed || !task.dueTime) {
      continue;
    }

    const deadlineAt = getTaskDeadlineAt(task);

    if (deadlineAt === null || deadlineAt > horizon) {
      continue;
    }

    const triggerAt = deadlineAt - leadMs;

    if (triggerAt <= nowMs) {
      continue;
    }

    plan.push({
      taskId: task.id,
      dateKey: task.date,
      dueTime: task.dueTime,
      title: task.title,
      triggerAt,
    });
  }

  plan.sort(
    (a, b) =>
      a.triggerAt - b.triggerAt || a.taskId.localeCompare(b.taskId)
  );

  return plan.slice(0, safeLimit);
}
