import {
  calculateMilestoneProgress,
  clampProgress,
  getGoalStatus,
} from '../utils/goalProgress';
import type {
  GoalMilestone,
  GoalProgressMethod,
  GoalStatus,
} from '../utils/goalProgress';
import { GoalId, GOAL_IDS } from './onboardingStorage';
import {
  readJson,
  runSerializedStorageOperation,
  saveJson,
  StorageError,
} from './storageUtils';

export type Task = {
  id: string;
  title: string;
  date: string;
  completed: boolean;
  dueTime: string | null;
  createdAt: string;
  completedAt: string | null;
};

export type {
  GoalMilestone,
  GoalProgressMethod,
  GoalStatus,
} from '../utils/goalProgress';

export type Goal = {
  id: string;
  title: string;
  category: GoalId;
  description: string;
  progress: number;
  progressMethod: GoalProgressMethod;
  milestones: GoalMilestone[];
  status: GoalStatus;
  createdAt: string;
};

export type GoalDraft = Pick<
  Goal,
  | 'title'
  | 'category'
  | 'description'
  | 'progress'
  | 'progressMethod'
  | 'milestones'
>;

const TASKS_KEY = '@loop/dashboard/tasks';
const GOALS_KEY = '@loop/dashboard/goals';

type TaskStoreListener = (tasks: Task[]) => void;

const taskStoreListeners = new Set<TaskStoreListener>();

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const GOAL_ID_SET = new Set<string>(GOAL_IDS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function invalidData(key: string, message: string): StorageError {
  return new StorageError('validation', key, message);
}

function parseTask(value: unknown): Task | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id;
  const title = value.title;
  const date = value.date;
  const completed = value.completed;
  const dueTime = value.dueTime;
  const createdAt = value.createdAt;
  const completedAt = value.completedAt;

  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    typeof title !== 'string' ||
    title.trim().length === 0 ||
    typeof date !== 'string' ||
    !DATE_PATTERN.test(date) ||
    typeof completed !== 'boolean' ||
    typeof createdAt !== 'string' ||
    (dueTime !== undefined &&
      dueTime !== null &&
      (typeof dueTime !== 'string' || !TIME_PATTERN.test(dueTime))) ||
    (completedAt !== undefined &&
      completedAt !== null &&
      typeof completedAt !== 'string')
  ) {
    return null;
  }

  return {
    id,
    title: title.trim(),
    date,
    completed,
    dueTime: typeof dueTime === 'string' ? dueTime : null,
    createdAt,
    completedAt: typeof completedAt === 'string' ? completedAt : null,
  };
}

function parseTaskList(value: unknown): Task[] {
  if (!Array.isArray(value)) {
    throw invalidData(TASKS_KEY, 'Stored tasks are not a list.');
  }

  const tasks: Task[] = [];

  for (let index = 0; index < value.length; index += 1) {
    const task = parseTask(value[index]);

    if (!task) {
      throw invalidData(
        TASKS_KEY,
        `Stored task ${index + 1} is not valid.`
      );
    }

    tasks.push(task);
  }

  return tasks;
}

function parseMilestone(value: unknown): GoalMilestone | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id;
  const title = value.title;
  const completed = value.completed;

  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    typeof title !== 'string' ||
    title.trim().length === 0 ||
    typeof completed !== 'boolean'
  ) {
    return null;
  }

  return {
    id,
    title: title.trim(),
    completed,
  };
}

function parseMilestones(value: unknown): GoalMilestone[] {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw invalidData(GOALS_KEY, 'Stored goal milestones are not a list.');
  }

  const milestones: GoalMilestone[] = [];

  for (let index = 0; index < value.length; index += 1) {
    const milestone = parseMilestone(value[index]);

    if (!milestone) {
      throw invalidData(
        GOALS_KEY,
        `Stored goal milestone ${index + 1} is not valid.`
      );
    }

    milestones.push(milestone);
  }

  return milestones;
}

function parseGoal(value: unknown): Goal | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id;
  const title = value.title;
  const category = value.category;
  const description = value.description;
  const progress = value.progress;
  const rawProgressMethod = value.progressMethod;
  const milestones = parseMilestones(value.milestones);
  const createdAt = value.createdAt;

  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    typeof title !== 'string' ||
    title.trim().length === 0 ||
    typeof category !== 'string' ||
    !GOAL_ID_SET.has(category) ||
    typeof progress !== 'number' ||
    !Number.isFinite(progress) ||
    (description !== undefined && typeof description !== 'string') ||
    (rawProgressMethod !== undefined &&
      rawProgressMethod !== 'manual' &&
      rawProgressMethod !== 'milestones') ||
    typeof createdAt !== 'string'
  ) {
    return null;
  }

  const progressMethod: GoalProgressMethod =
    rawProgressMethod === 'milestones' ? 'milestones' : 'manual';

  const normalizedMilestones =
    progressMethod === 'milestones' ? milestones : [];
  const normalizedProgress =
    progressMethod === 'milestones'
      ? calculateMilestoneProgress(normalizedMilestones)
      : clampProgress(progress);

  return {
    id,
    title: title.trim(),
    category: category as GoalId,
    description:
      typeof description === 'string' ? description.trim() : '',
    progress: normalizedProgress,
    progressMethod,
    milestones: normalizedMilestones,
    status: getGoalStatus(normalizedProgress),
    createdAt,
  };
}

function parseGoalList(value: unknown): Goal[] {
  if (!Array.isArray(value)) {
    throw invalidData(GOALS_KEY, 'Stored goals are not a list.');
  }

  const goals: Goal[] = [];

  for (let index = 0; index < value.length; index += 1) {
    const goal = parseGoal(value[index]);

    if (!goal) {
      throw invalidData(
        GOALS_KEY,
        `Stored goal ${index + 1} is not valid.`
      );
    }

    goals.push(goal);
  }

  return goals;
}

export async function loadTasks(): Promise<Task[]> {
  const stored = await readJson(TASKS_KEY);

  if (!stored.found) {
    return [];
  }

  return parseTaskList(stored.value);
}

export function subscribeTaskStore(
  listener: TaskStoreListener
): () => void {
  taskStoreListeners.add(listener);

  return () => {
    taskStoreListeners.delete(listener);
  };
}

function notifyTaskStoreChanged(tasks: Task[]): void {
  for (const listener of taskStoreListeners) {
    try {
      listener(tasks);
    } catch {
      continue;
    }
  }
}

export function updateTasks(
  update: (current: Task[]) => Task[]
): Promise<Task[]> {
  return runSerializedStorageOperation(TASKS_KEY, async () => {
    const current = await loadTasks();
    const next = parseTaskList(update(current));

    await saveJson(TASKS_KEY, next);
    notifyTaskStoreChanged(next);

    return next;
  });
}

export async function loadGoals(): Promise<Goal[]> {
  const stored = await readJson(GOALS_KEY);

  if (!stored.found) {
    return [];
  }

  return parseGoalList(stored.value);
}

export function updateGoals(
  update: (current: Goal[]) => Goal[]
): Promise<Goal[]> {
  return runSerializedStorageOperation(GOALS_KEY, async () => {
    const current = await loadGoals();
    const next = parseGoalList(update(current));

    await saveJson(GOALS_KEY, next);

    return next;
  });
}
