import type { Goal } from '../storage/dashboardStorage';

export function getActiveGoals(goals: Goal[]): Goal[] {
  return goals.filter((goal) => goal.status !== 'completed');
}

export function getActiveGoalPreview(
  goals: Goal[],
  limit = 3
): Goal[] {
  return [...getActiveGoals(goals)]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
