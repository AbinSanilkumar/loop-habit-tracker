import {
  DATE_KEY_PATTERN,
  normalizeWeekdays,
} from '../utils/calendar';
import { isValidTime } from '../utils/time';
import {
  readJson,
  runSerializedStorageOperation,
  saveJson,
  StorageError,
} from './storageUtils';

export type HabitIconKey = 'fitness' | 'water' | 'reading' | 'sleep';

export type HabitFrequency = 'daily' | 'weekly';

export type Habit = {
  id: string;
  title: string;
  description: string;
  frequency: HabitFrequency;
  weekdays: number[];
  reminderTime: string | null;
  category: string | null;
  icon: HabitIconKey;
  completions: string[];
  createdAt: string;
};

export type HabitDraft = Pick<
  Habit,
  | 'title'
  | 'description'
  | 'frequency'
  | 'weekdays'
  | 'reminderTime'
  | 'category'
  | 'icon'
>;

const HABITS_KEY = '@loop/habits';
const ICON_KEYS = new Set<HabitIconKey>([
  'fitness',
  'water',
  'reading',
  'sleep',
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function invalidData(message: string): StorageError {
  return new StorageError('validation', HABITS_KEY, message);
}

function parseCompletions(value: unknown): string[] {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw invalidData('Stored habit completions are not a list.');
  }

  const dates = new Set<string>();

  for (let index = 0; index < value.length; index += 1) {
    const item = value[index];

    if (typeof item !== 'string' || !DATE_KEY_PATTERN.test(item)) {
      throw invalidData(
        `Stored habit completion ${index + 1} is not valid.`
      );
    }

    dates.add(item);
  }

  return [...dates].sort();
}

function parseWeekdays(value: unknown): number[] {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw invalidData('Stored habit weekdays are not a list.');
  }

  const selected: number[] = [];

  for (let index = 0; index < value.length; index += 1) {
    const day = value[index];

    if (
      typeof day !== 'number' ||
      !Number.isInteger(day) ||
      day < 0 ||
      day > 6
    ) {
      throw invalidData(
        `Stored habit weekday ${index + 1} is not valid.`
      );
    }

    selected.push(day);
  }

  return normalizeWeekdays(selected);
}

function parseHabit(value: unknown): Habit | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value.id;
  const title = value.title;
  const description = value.description;
  const frequency = value.frequency;
  const weekdays = parseWeekdays(value.weekdays);
  const reminderTime = value.reminderTime;
  const category = value.category;
  const icon = value.icon;
  const createdAt = value.createdAt;

  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    typeof title !== 'string' ||
    title.trim().length === 0 ||
    (description !== undefined && typeof description !== 'string') ||
    (frequency !== 'daily' && frequency !== 'weekly') ||
    (reminderTime !== undefined &&
      reminderTime !== null &&
      (typeof reminderTime !== 'string' ||
        !isValidTime(reminderTime))) ||
    (category !== undefined &&
      category !== null &&
      typeof category !== 'string') ||
    (icon !== undefined &&
      (typeof icon !== 'string' ||
        !ICON_KEYS.has(icon as HabitIconKey))) ||
    typeof createdAt !== 'string' ||
    Number.isNaN(new Date(createdAt).getTime()) ||
    (frequency === 'weekly' && weekdays.length === 0)
  ) {
    return null;
  }

  return {
    id,
    title: title.trim(),
    description:
      typeof description === 'string' ? description.trim() : '',
    frequency,
    weekdays: frequency === 'weekly' ? weekdays : [],
    reminderTime:
      typeof reminderTime === 'string' ? reminderTime : null,
    category:
      typeof category === 'string' && category.trim().length > 0
        ? category.trim()
        : null,
    icon:
      typeof icon === 'string' ? (icon as HabitIconKey) : 'fitness',
    completions: parseCompletions(value.completions),
    createdAt,
  };
}

function parseHabitList(value: unknown): Habit[] {
  if (!Array.isArray(value)) {
    throw invalidData('Stored habits are not a list.');
  }

  const habits: Habit[] = [];

  for (let index = 0; index < value.length; index += 1) {
    const habit = parseHabit(value[index]);

    if (!habit) {
      throw invalidData(
        `Stored habit ${index + 1} is not valid.`
      );
    }

    habits.push(habit);
  }

  return habits;
}

export async function loadHabits(): Promise<Habit[]> {
  const stored = await readJson(HABITS_KEY);

  if (!stored.found) {
    return [];
  }

  return parseHabitList(stored.value);
}

export function updateHabits(
  update: (current: Habit[]) => Habit[]
): Promise<Habit[]> {
  return runSerializedStorageOperation(HABITS_KEY, async () => {
    const current = await loadHabits();
    const next = parseHabitList(update(current));

    await saveJson(HABITS_KEY, next);

    return next;
  });
}
