import type { Task } from '../src/storage/dashboardStorage';
import { getCurrentWeekTaskProgress } from '../src/utils/taskStats';

const NOW = new Date(2026, 0, 10, 14);

function makeTask(
  id: string,
  date: string,
  completed: boolean
): Task {
  return {
    id,
    title: `Task ${id}`,
    date,
    completed,
    dueTime: null,
    createdAt: `${date}T08:00:00.000Z`,
    completedAt: completed ? `${date}T10:00:00.000Z` : null,
  };
}

describe('current week task progress', () => {
  it('counts Monday through today and excludes adjacent weeks', () => {
    const tasks = [
      makeTask('previous', '2026-01-04', true),
      makeTask('monday', '2026-01-05', false),
      makeTask('tuesday', '2026-01-06', true),
      makeTask('saturday', '2026-01-10', true),
      makeTask('future', '2026-01-12', true),
    ];

    expect(getCurrentWeekTaskProgress(tasks, NOW)).toEqual({
      total: 3,
      completed: 2,
      percent: 67,
    });
  });

  it('returns zero progress for an empty week', () => {
    expect(getCurrentWeekTaskProgress([], NOW)).toEqual({
      total: 0,
      completed: 0,
      percent: 0,
    });
  });

  it('ignores tasks with invalid dates', () => {
    const tasks = [
      makeTask('valid', '2026-01-07', true),
      makeTask('invalid', '2026-13-40', true),
    ];

    expect(getCurrentWeekTaskProgress(tasks, NOW)).toEqual({
      total: 1,
      completed: 1,
      percent: 100,
    });
  });

  it('uses the Monday week start on Sundays', () => {
    const tasks = [
      makeTask('monday', '2026-01-05', true),
      makeTask('sunday', '2026-01-11', false),
    ];

    expect(
      getCurrentWeekTaskProgress(tasks, new Date(2026, 0, 11, 8))
    ).toEqual({
      total: 2,
      completed: 1,
      percent: 50,
    });
  });
});
