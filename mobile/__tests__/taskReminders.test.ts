import type { Task } from '../src/storage/dashboardStorage';
import type { ReminderSettings } from '../src/storage/onboardingStorage';
import {
  MAX_DEADLINE_REMINDERS,
  buildTaskDeadlinePlan,
  buildTaskReminderPlan,
  getPendingTaskCountForDate,
  getTaskDeadlineAt,
  getTaskDeadlineMessage,
  getTaskReminderMessage,
} from '../src/utils/taskReminders';
import { addLocalDays, toDateKey } from '../src/utils/calendar';

const NOW = new Date(2026, 11, 11, 18, 0, 0);
const TODAY = toDateKey(NOW);
const TOMORROW = toDateKey(addLocalDays(NOW, 1));

function task(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Read',
    date: TODAY,
    completed: false,
    dueTime: null,
    createdAt: new Date(NOW).toISOString(),
    completedAt: null,
    ...overrides,
  };
}

function reminder(
  overrides: Partial<ReminderSettings> = {}
): ReminderSettings {
  return {
    enabled: true,
    time: '20:00',
    deadlineEnabled: true,
    deadlineLeadMinutes: 15,
    ...overrides,
  };
}

describe('task reminder planning', () => {
  it('counts only incomplete tasks for the requested date', () => {
    expect(
      getPendingTaskCountForDate(
        [
          task(),
          task({ id: 'task-2' }),
          task({ id: 'task-3', completed: true }),
          task({ id: 'task-4', date: TOMORROW }),
        ],
        TODAY
      )
    ).toBe(2);
  });

  it('plans one reminder per upcoming day with pending tasks', () => {
    const plan = buildTaskReminderPlan(
      [
        task(),
        task({ id: 'task-2' }),
        task({ id: 'task-3', date: TOMORROW }),
        task({ id: 'task-4', date: TOMORROW, completed: true }),
      ],
      reminder(),
      NOW.getTime(),
      2
    );

    expect(plan).toHaveLength(2);
    expect(plan[0]).toMatchObject({
      dateKey: TODAY,
      pendingCount: 2,
    });
    expect(new Date(plan[0].triggerAt).getHours()).toBe(20);
    expect(plan[1]).toMatchObject({
      dateKey: TOMORROW,
      pendingCount: 1,
    });
  });

  it('does not plan reminders when disabled, invalid, or already past', () => {
    expect(
      buildTaskReminderPlan(
        [task()],
        reminder({ enabled: false }),
        NOW.getTime(),
        2
      )
    ).toEqual([]);
    expect(
      buildTaskReminderPlan(
        [task()],
        reminder({ time: 'invalid' }),
        NOW.getTime(),
        2
      )
    ).toEqual([]);
    expect(
      buildTaskReminderPlan(
        [task()],
        reminder({ time: '17:00' }),
        NOW.getTime(),
        1
      )
    ).toEqual([]);
  });

  it('uses singular copy for one pending task', () => {
    expect(getTaskReminderMessage(1)).toEqual({
      title: 'One task still waiting',
      body: 'You have 1 pending task for today. Complete it before the day ends.',
    });
  });

  it('uses plural copy for multiple pending tasks', () => {
    expect(getTaskReminderMessage(3).body).toContain(
      'You have 3 pending tasks for today.'
    );
  });
});

describe('deadline reminder planning', () => {
  it('plans a reminder before the task due time', () => {
    const plan = buildTaskDeadlinePlan(
      [task({ dueTime: '19:00' })],
      reminder({ deadlineLeadMinutes: 15 }),
      NOW.getTime()
    );

    expect(plan).toHaveLength(1);
    expect(plan[0]).toMatchObject({
      taskId: 'task-1',
      dateKey: TODAY,
      dueTime: '19:00',
      title: 'Read',
    });
    expect(new Date(plan[0].triggerAt).getMinutes()).toBe(45);
    expect(new Date(plan[0].triggerAt).getHours()).toBe(18);
  });

  it('excludes tasks without a valid future deadline', () => {
    const plan = buildTaskDeadlinePlan(
      [
        task(),
        task({ id: 'task-2', completed: true, dueTime: '19:00' }),
        task({ id: 'task-3', dueTime: null }),
        task({ id: 'task-4', dueTime: '18:10' }),
        task({ id: 'task-5', dueTime: 'not-a-time' }),
      ],
      reminder(),
      NOW.getTime()
    );

    expect(plan).toEqual([]);
  });

  it('does not plan deadline reminders when disabled', () => {
    expect(
      buildTaskDeadlinePlan(
        [task({ dueTime: '19:00' })],
        reminder({ deadlineEnabled: false }),
        NOW.getTime()
      )
    ).toEqual([]);
  });

  it('sorts by trigger time and caps the number of scheduled tasks', () => {
    const tasks = Array.from({ length: 35 }, (_, index) =>
      task({
        id: `task-${index}`,
        dueTime: `${String(19 + (index % 2)).padStart(2, '0')}:00`,
      })
    );
    const plan = buildTaskDeadlinePlan(tasks, reminder(), NOW.getTime());

    expect(plan).toHaveLength(MAX_DEADLINE_REMINDERS);
    expect(plan[0].triggerAt).toBeLessThanOrEqual(
      plan[plan.length - 1].triggerAt
    );
  });

  it('returns the local timestamp for a task deadline', () => {
    const deadlineAt = getTaskDeadlineAt(task({ dueTime: '19:30' }));
    const deadline = new Date(deadlineAt ?? 0);

    expect(deadline.getHours()).toBe(19);
    expect(deadline.getMinutes()).toBe(30);
  });

  it('describes the task and its due time', () => {
    expect(getTaskDeadlineMessage('Read', '19:00')).toEqual({
      title: 'Task due soon',
      body: '"Read" is due at 7:00 PM.',
    });
  });
});
