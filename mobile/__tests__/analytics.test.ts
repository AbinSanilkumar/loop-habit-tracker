import type { Goal, Task } from '../src/storage/dashboardStorage';
import type { Habit } from '../src/storage/habitStorage';
import { buildAnalyticsSummary } from '../src/utils/analytics';
import { toDateKey } from '../src/utils/calendar';

const NOW = new Date(2026, 0, 7, 15);

function dayKey(day: number): string {
  return toDateKey(new Date(2026, 0, day));
}

function completedTask(id: string, day: number): Task {
  const date = dayKey(day);

  return {
    id,
    title: `Task ${id}`,
    date,
    completed: true,
    dueTime: null,
    createdAt: date,
    completedAt: new Date(2026, 0, day, 10).toISOString(),
  };
}

function makeGoal(id: string): Goal {
  return {
    id,
    title: `Goal ${id}`,
    category: 'study',
    description: '',
    progress: 0,
    progressMethod: 'manual',
    milestones: [],
    status: 'active',
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

function makeHabit(completions: string[]): Habit {
  return {
    id: 'habit-1',
    title: 'Read',
    description: '',
    frequency: 'daily',
    weekdays: [],
    reminderTime: null,
    category: null,
    icon: 'reading',
    completions,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('analytics summary', () => {
  it('combines task and habit activity for the current week', () => {
    const summary = buildAnalyticsSummary({
      tasks: [
        completedTask('monday', 5),
        completedTask('tuesday', 6),
        completedTask('previous-week', 4),
      ],
      goals: [makeGoal('one'), makeGoal('two')],
      habits: [makeHabit([dayKey(6), dayKey(7)])],
      period: 'week',
      now: NOW,
    });

    expect(summary.activity).toHaveLength(7);
    expect(summary.activity[0]).toMatchObject({
      dateKey: '2026-01-05',
      count: 1,
      taskCount: 1,
      habitCount: 0,
    });
    expect(summary.activity[1]).toMatchObject({
      dateKey: '2026-01-06',
      count: 2,
      taskCount: 1,
      habitCount: 1,
    });
    expect(summary.activity[2]).toMatchObject({
      dateKey: '2026-01-07',
      count: 1,
      taskCount: 0,
      habitCount: 1,
    });
    expect(summary.activity[3].isFuture).toBe(true);
    expect(summary).toMatchObject({
      maxActivity: 2,
      tasksDone: 2,
      goalCount: 2,
      dayStreak: 2,
      productiveDays: 3,
      totalDays: 3,
      productiveDaysPercent: 100,
      hasActivity: true,
    });
  });

  it('reports no activity when the elapsed period is empty', () => {
    const summary = buildAnalyticsSummary({
      tasks: [],
      goals: [],
      habits: [],
      period: 'day',
      now: NOW,
    });

    expect(summary.activity).toHaveLength(1);
    expect(summary.activity[0].isFuture).toBe(false);
    expect(summary).toMatchObject({
      maxActivity: 1,
      tasksDone: 0,
      productiveDays: 0,
      totalDays: 1,
      productiveDaysPercent: 0,
      hasActivity: false,
    });
  });

  it('uses task dates when a legacy task has no completion timestamp', () => {
    const task: Task = {
      ...completedTask('legacy', 7),
      completedAt: null,
    };
    const summary = buildAnalyticsSummary({
      tasks: [task],
      goals: [],
      habits: [],
      period: 'day',
      now: NOW,
    });

    expect(summary.tasksDone).toBe(1);
    expect(summary.activity[0].taskCount).toBe(1);
  });
});
