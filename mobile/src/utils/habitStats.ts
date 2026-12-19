import type { Habit } from '../storage/habitStorage';
import {
  addLocalDays,
  getMondayWeekStart,
  normalizeWeekdays,
  startOfLocalDay,
  toDateKey,
  WEEKDAY_LONG,
  WEEKDAY_SHORT,
} from './calendar';

export type HabitTodayProgress = {
  scheduled: number;
  completed: number;
  percent: number;
};

export type HabitWeekCompletion = {
  scheduled: number;
  completed: number;
  percent: number;
};

export type HabitWeekDay = {
  dateKey: string;
  date: Date;
  shortLabel: string;
  longLabel: string;
  isToday: boolean;
  isFuture: boolean;
  scheduledCount: number;
  completedCount: number;
  complete: boolean;
};

function getCreatedDay(habit: Habit): Date {
  return startOfLocalDay(new Date(habit.createdAt));
}

export function isHabitActiveOnDate(
  habit: Habit,
  date: Date
): boolean {
  const created = getCreatedDay(habit);
  const day = startOfLocalDay(date);

  return !Number.isNaN(created.getTime()) && day >= created;
}

export function isHabitScheduledOnDate(
  habit: Habit,
  date: Date
): boolean {
  if (!isHabitActiveOnDate(habit, date)) {
    return false;
  }

  if (habit.frequency === 'daily') {
    return true;
  }

  return habit.weekdays.includes(date.getDay());
}

export function isHabitCompletedOnDate(
  habit: Habit,
  date: Date
): boolean {
  return habit.completions.includes(toDateKey(date));
}

function findPreviousScheduledDay(
  habit: Habit,
  fromDate: Date,
  created: Date
): Date | null {
  let cursor = addLocalDays(fromDate, -1);
  let guard = 0;

  while (cursor >= created && guard < 36600) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      return cursor;
    }

    cursor = addLocalDays(cursor, -1);
    guard += 1;
  }

  return null;
}

export function getHabitCurrentStreak(
  habit: Habit,
  today: Date = new Date()
): number {
  const todayStart = startOfLocalDay(today);
  const created = getCreatedDay(habit);

  if (created > todayStart) {
    return 0;
  }

  let cursor: Date | null = todayStart;

  if (!isHabitScheduledOnDate(habit, todayStart)) {
    cursor = findPreviousScheduledDay(habit, todayStart, created);
  } else if (!isHabitCompletedOnDate(habit, todayStart)) {
    cursor = findPreviousScheduledDay(habit, todayStart, created);
  }

  let streak = 0;

  while (cursor && isHabitCompletedOnDate(habit, cursor)) {
    streak += 1;
    cursor = findPreviousScheduledDay(habit, cursor, created);
  }

  return streak;
}

export function getHabitDayStreak(
  habits: Habit[],
  today: Date = new Date()
): number {
  return habits.reduce(
    (longest, habit) =>
      Math.max(longest, getHabitCurrentStreak(habit, today)),
    0
  );
}

export function getHabitCompletionCounts(
  habits: Habit[]
): Map<string, number> {
  const counts = new Map<string, number>();
  const seen = new Set<string>();

  for (const habit of habits) {
    for (const dateKey of habit.completions) {
      const key = `${habit.id}:${dateKey}`;

      if (seen.has(key)) {
        continue;
      }

      seen.add(key);
      counts.set(dateKey, (counts.get(dateKey) ?? 0) + 1);
    }
  }

  return counts;
}

export function getHabitLongestStreak(
  habit: Habit,
  today: Date = new Date()
): number {
  const todayStart = startOfLocalDay(today);
  const created = getCreatedDay(habit);

  if (created > todayStart) {
    return 0;
  }

  let cursor = created;
  let current = 0;
  let longest = 0;
  let guard = 0;

  while (cursor <= todayStart && guard < 36600) {
    if (isHabitScheduledOnDate(habit, cursor)) {
      if (isHabitCompletedOnDate(habit, cursor)) {
        current += 1;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
    }

    cursor = addLocalDays(cursor, 1);
    guard += 1;
  }

  return longest;
}

export function getHabitWeekCompletion(
  habit: Habit,
  today: Date = new Date()
): HabitWeekCompletion {
  const weekStart = getMondayWeekStart(today);
  const todayStart = startOfLocalDay(today);
  const created = getCreatedDay(habit);
  let scheduled = 0;
  let completed = 0;

  for (let index = 0; index < 7; index += 1) {
    const date = addLocalDays(weekStart, index);

    if (date < created || date > todayStart) {
      continue;
    }

    if (!isHabitScheduledOnDate(habit, date)) {
      continue;
    }

    scheduled += 1;

    if (isHabitCompletedOnDate(habit, date)) {
      completed += 1;
    }
  }

  return {
    scheduled,
    completed,
    percent:
      scheduled === 0
        ? 0
        : Math.round((completed / scheduled) * 100),
  };
}

export function getTodayHabitProgress(
  habits: Habit[],
  today: Date = new Date()
): HabitTodayProgress {
  const todayStart = startOfLocalDay(today);
  const scheduledHabits = habits.filter((habit) =>
    isHabitScheduledOnDate(habit, todayStart)
  );
  const completed = scheduledHabits.filter((habit) =>
    isHabitCompletedOnDate(habit, todayStart)
  ).length;

  return {
    scheduled: scheduledHabits.length,
    completed,
    percent:
      scheduledHabits.length === 0
        ? 0
        : Math.round((completed / scheduledHabits.length) * 100),
  };
}

export function getHabitWeekDays(
  habits: Habit[],
  today: Date = new Date()
): HabitWeekDay[] {
  const weekStart = getMondayWeekStart(today);
  const todayStart = startOfLocalDay(today);
  const todayKey = toDateKey(todayStart);

  return Array.from({ length: 7 }, (_, index) => {
    const date = addLocalDays(weekStart, index);
    const dateKey = toDateKey(date);
    const scheduledHabits = habits.filter((habit) =>
      isHabitScheduledOnDate(habit, date)
    );
    const completedCount = scheduledHabits.filter((habit) =>
      isHabitCompletedOnDate(habit, date)
    ).length;
    const isFuture = date > todayStart;

    return {
      dateKey,
      date,
      shortLabel: WEEKDAY_SHORT[date.getDay()],
      longLabel: WEEKDAY_LONG[date.getDay()],
      isToday: dateKey === todayKey,
      isFuture,
      scheduledCount: scheduledHabits.length,
      completedCount,
      complete:
        !isFuture &&
        scheduledHabits.length > 0 &&
        completedCount === scheduledHabits.length,
    };
  });
}

export function getHabitScheduleLabel(habit: Habit): string {
  if (habit.frequency === 'daily') {
    return 'Every day';
  }

  const weekdays = normalizeWeekdays(habit.weekdays);

  if (weekdays.length === 0) {
    return 'No days selected';
  }

  if (weekdays.length === 7) {
    return 'Every day';
  }

  return weekdays.map((day) => WEEKDAY_SHORT[day]).join(', ');
}
