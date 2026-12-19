import type { Habit } from '../storage/habitStorage';
import type { Goal, Task } from '../storage/dashboardStorage';
import {
  addLocalDays,
  fromDateKey,
  getMondayWeekStart,
  startOfLocalDay,
  toDateKey,
  WEEKDAY_LONG,
  WEEKDAY_SHORT,
} from './calendar';
import {
  getHabitCompletionCounts,
  getHabitDayStreak,
} from './habitStats';

export type AnalyticsPeriod = 'day' | 'week' | 'month';

export type ActivityPoint = {
  dateKey: string;
  label: string;
  accessibilityLabel: string;
  count: number;
  taskCount: number;
  habitCount: number;
  isFuture: boolean;
};

export type AnalyticsSummary = {
  period: AnalyticsPeriod;
  activity: ActivityPoint[];
  maxActivity: number;
  tasksDone: number;
  goalCount: number;
  dayStreak: number;
  productiveDays: number;
  totalDays: number;
  productiveDaysPercent: number;
  hasActivity: boolean;
};

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function getPeriodBounds(
  period: AnalyticsPeriod,
  now: Date
): { start: Date; end: Date } {
  if (period === 'day') {
    const start = startOfLocalDay(now);

    return { start, end: addLocalDays(start, 1) };
  }

  if (period === 'week') {
    const start = getMondayWeekStart(now);

    return { start, end: addLocalDays(start, 7) };
  }

  const start = new Date(now.getFullYear(), now.getMonth(), 1);

  return {
    start,
    end: new Date(now.getFullYear(), now.getMonth() + 1, 1),
  };
}

function getTaskCompletionDate(task: Task): Date | null {
  if (!task.completed) {
    return null;
  }

  if (task.completedAt) {
    const completedAt = new Date(task.completedAt);

    if (!Number.isNaN(completedAt.getTime())) {
      return startOfLocalDay(completedAt);
    }
  }

  return fromDateKey(task.date);
}

function getActivityLabel(
  period: AnalyticsPeriod,
  date: Date
): string {
  if (period === 'month') {
    return String(date.getDate());
  }

  return WEEKDAY_SHORT[date.getDay()];
}

function getActivityAccessibilityLabel(
  date: Date,
  taskCount: number,
  habitCount: number
): string {
  const dateLabel = `${WEEKDAY_LONG[date.getDay()]}, ${
    MONTHS_SHORT[date.getMonth()]
  } ${date.getDate()}`;
  const parts: string[] = [];

  if (taskCount > 0) {
    parts.push(
      `${taskCount} ${taskCount === 1 ? 'task' : 'tasks'} completed`
    );
  }

  if (habitCount > 0) {
    parts.push(
      `${habitCount} ${
        habitCount === 1 ? 'habit check-in' : 'habit check-ins'
      }`
    );
  }

  return `${dateLabel}: ${
    parts.length > 0 ? parts.join(', ') : 'no activity'
  }`;
}

export function buildAnalyticsSummary({
  tasks,
  goals,
  habits,
  period,
  now = new Date(),
}: {
  tasks: Task[];
  goals: Goal[];
  habits: Habit[];
  period: AnalyticsPeriod;
  now?: Date;
}): AnalyticsSummary {
  const { start, end } = getPeriodBounds(period, now);
  const today = startOfLocalDay(now);
  const taskCounts = new Map<string, number>();
  const habitCounts = getHabitCompletionCounts(habits);

  for (const task of tasks) {
    const completedDate = getTaskCompletionDate(task);

    if (!completedDate || completedDate < start || completedDate >= end) {
      continue;
    }

    const key = toDateKey(completedDate);
    taskCounts.set(key, (taskCounts.get(key) ?? 0) + 1);
  }

  const activity: ActivityPoint[] = [];
  let cursor = start;

  while (cursor < end) {
    const dateKey = toDateKey(cursor);
    const taskCount = taskCounts.get(dateKey) ?? 0;
    const habitCount = habitCounts.get(dateKey) ?? 0;
    const count = taskCount + habitCount;

    activity.push({
      dateKey,
      label: getActivityLabel(period, cursor),
      accessibilityLabel: getActivityAccessibilityLabel(
        cursor,
        taskCount,
        habitCount
      ),
      count,
      taskCount,
      habitCount,
      isFuture: cursor > today,
    });

    cursor = addLocalDays(cursor, 1);
  }

  const tasksDone = activity.reduce(
    (sum, point) => sum + point.taskCount,
    0
  );
  const elapsedDays = activity.filter((point) => !point.isFuture);
  const productiveDays = elapsedDays.filter(
    (point) => point.count > 0
  ).length;
  const totalDays = elapsedDays.length;

  return {
    period,
    activity,
    maxActivity: Math.max(1, ...activity.map((point) => point.count)),
    tasksDone,
    goalCount: goals.length,
    dayStreak: getHabitDayStreak(habits, now),
    productiveDays,
    totalDays,
    productiveDaysPercent:
      totalDays === 0
        ? 0
        : Math.round((productiveDays / totalDays) * 100),
    hasActivity: activity.some((point) => point.count > 0),
  };
}
