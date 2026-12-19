import type { Task } from '../storage/dashboardStorage';
import {
  fromDateKey,
  getMondayWeekStart,
  startOfLocalDay,
} from './calendar';

export type WeekTaskProgress = {
  total: number;
  completed: number;
  percent: number;
};

export function getCurrentWeekTaskProgress(
  tasks: Task[],
  now: Date = new Date()
): WeekTaskProgress {
  const weekStart = getMondayWeekStart(now);
  const today = startOfLocalDay(now);
  const weekTasks = tasks.filter((task) => {
    const date = fromDateKey(task.date);

    return date !== null && date >= weekStart && date <= today;
  });
  const total = weekTasks.length;
  const completed = weekTasks.filter((task) => task.completed).length;

  return {
    total,
    completed,
    percent:
      total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
