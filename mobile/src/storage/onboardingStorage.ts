import { isValidTime } from '../utils/time';
import {
  isStorageError,
  readJson,
  runSerializedStorageOperation,
  saveJson,
  StorageError,
} from './storageUtils';
import type { StoredJsonResult } from './storageUtils';

export const FOCUS_IDS = ['goals', 'todo', 'habits'] as const;
export type FocusId = (typeof FOCUS_IDS)[number];

export const ONBOARDING_STEPS = [
  'welcome',
  'focus',
  'goals',
  'personalize',
] as const;
export type OnboardingProgressStep = (typeof ONBOARDING_STEPS)[number];

export const GOAL_IDS = [
  'study',
  'fitness',
  'career',
  'growth',
  'productivity',
  'other',
] as const;
export type GoalId = (typeof GOAL_IDS)[number];

export const AVATAR_IDS = ['default', 'happy', 'wink', 'sleepy'] as const;
export type AvatarId = (typeof AVATAR_IDS)[number];

export const DEADLINE_LEAD_OPTIONS = [5, 10, 15, 30, 60] as const;
export type DeadlineLeadMinutes = (typeof DEADLINE_LEAD_OPTIONS)[number];

export const DEFAULT_DEADLINE_LEAD_MINUTES: DeadlineLeadMinutes = 15;

export type ReminderSettings = {
  enabled: boolean;
  time: string;
  deadlineEnabled: boolean;
  deadlineLeadMinutes: DeadlineLeadMinutes;
};

export const DEFAULT_REMINDER: ReminderSettings = {
  enabled: false,
  time: '20:00',
  deadlineEnabled: false,
  deadlineLeadMinutes: DEFAULT_DEADLINE_LEAD_MINUTES,
};

const KEYS = {
  focus: '@loop/onboarding/focus',
  goals: '@loop/onboarding/goals',
  name: '@loop/profile/name',
  avatar: '@loop/profile/avatar',
  reminder: '@loop/profile/reminder',
  complete: '@loop/onboarding/complete',
  progress: '@loop/onboarding/progress',
} as const;

const FOCUS_ID_SET = new Set<string>(FOCUS_IDS);
const GOAL_ID_SET = new Set<string>(GOAL_IDS);
const AVATAR_ID_SET = new Set<string>(AVATAR_IDS);
const ONBOARDING_STEP_SET = new Set<string>(ONBOARDING_STEPS);
const DEADLINE_LEAD_SET = new Set<number>(DEADLINE_LEAD_OPTIONS);

function isDeadlineLeadMinutes(
  value: unknown
): value is DeadlineLeadMinutes {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    DEADLINE_LEAD_SET.has(value)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function invalidData(key: string, message: string): StorageError {
  return new StorageError('validation', key, message);
}

function parseFocusSelections(value: unknown): FocusId[] {
  if (!Array.isArray(value)) {
    throw invalidData(
      KEYS.focus,
      'Stored focus selections are not a list.'
    );
  }

  const selected: FocusId[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < value.length; index += 1) {
    const item = value[index];

    if (typeof item !== 'string' || !FOCUS_ID_SET.has(item)) {
      throw invalidData(
        KEYS.focus,
        `Stored focus selection ${index + 1} is not valid.`
      );
    }

    if (!seen.has(item)) {
      seen.add(item);
      selected.push(item as FocusId);
    }
  }

  return selected;
}

function parseGoalSelections(value: unknown): GoalId[] {
  if (!Array.isArray(value)) {
    throw invalidData(
      KEYS.goals,
      'Stored goal selections are not a list.'
    );
  }

  const selected: GoalId[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < value.length; index += 1) {
    const item = value[index];

    if (typeof item !== 'string' || !GOAL_ID_SET.has(item)) {
      throw invalidData(
        KEYS.goals,
        `Stored goal selection ${index + 1} is not valid.`
      );
    }

    if (!seen.has(item)) {
      seen.add(item);
      selected.push(item as GoalId);
    }
  }

  return selected;
}

export function saveFocusSelections(ids: FocusId[]): Promise<void> {
  return runSerializedStorageOperation(KEYS.focus, () =>
    saveJson(KEYS.focus, parseFocusSelections(ids))
  );
}

export async function loadFocusSelections(): Promise<FocusId[]> {
  const stored = await readJson(KEYS.focus);

  if (!stored.found) {
    return [];
  }

  return parseFocusSelections(stored.value);
}

export function saveGoalSelections(ids: GoalId[]): Promise<void> {
  return runSerializedStorageOperation(KEYS.goals, () =>
    saveJson(KEYS.goals, parseGoalSelections(ids))
  );
}

export async function loadGoalSelections(): Promise<GoalId[]> {
  const stored = await readJson(KEYS.goals);

  if (!stored.found) {
    return [];
  }

  return parseGoalSelections(stored.value);
}

export function saveProfileName(name: string): Promise<void> {
  return runSerializedStorageOperation(KEYS.name, () =>
    saveJson(KEYS.name, name.trim())
  );
}

export async function loadProfileName(): Promise<string> {
  const stored = await readJson(KEYS.name);

  if (!stored.found) {
    return '';
  }

  if (typeof stored.value !== 'string') {
    throw invalidData(KEYS.name, 'Stored profile name is not valid.');
  }

  return stored.value.trim();
}

export function saveAvatar(id: AvatarId): Promise<void> {
  return runSerializedStorageOperation(KEYS.avatar, () => {
    if (!AVATAR_ID_SET.has(id)) {
      throw invalidData(KEYS.avatar, 'Avatar selection is not valid.');
    }

    return saveJson(KEYS.avatar, id);
  });
}

export async function loadAvatar(): Promise<AvatarId> {
  const stored = await readJson(KEYS.avatar);

  if (!stored.found) {
    return 'default';
  }

  if (
    typeof stored.value !== 'string' ||
    !AVATAR_ID_SET.has(stored.value)
  ) {
    throw invalidData(KEYS.avatar, 'Stored avatar is not valid.');
  }

  return stored.value as AvatarId;
}

export function saveReminder(
  settings: ReminderSettings
): Promise<void> {
  const safe: ReminderSettings = {
    enabled: settings.enabled,
    time: settings.time,
    deadlineEnabled: settings.deadlineEnabled,
    deadlineLeadMinutes: settings.deadlineLeadMinutes,
  };

  return runSerializedStorageOperation(KEYS.reminder, () => {
    if (typeof safe.enabled !== 'boolean') {
      throw invalidData(
        KEYS.reminder,
        'Reminder settings are not valid.'
      );
    }

    if (!isValidTime(safe.time)) {
      throw invalidData(
        KEYS.reminder,
        'Reminder time is not valid.'
      );
    }

    if (typeof safe.deadlineEnabled !== 'boolean') {
      throw invalidData(
        KEYS.reminder,
        'Deadline reminder settings are not valid.'
      );
    }

    if (!isDeadlineLeadMinutes(safe.deadlineLeadMinutes)) {
      throw invalidData(
        KEYS.reminder,
        'Deadline reminder lead time is not valid.'
      );
    }

    return saveJson(KEYS.reminder, safe);
  });
}

export async function loadReminder(): Promise<ReminderSettings> {
  const stored = await readJson(KEYS.reminder);

  if (!stored.found) {
    return { ...DEFAULT_REMINDER };
  }

  if (!isRecord(stored.value)) {
    throw invalidData(KEYS.reminder, 'Stored reminder is not valid.');
  }

  const enabled = stored.value.enabled;
  const time = stored.value.time;
  const deadlineEnabled = stored.value.deadlineEnabled;
  const deadlineLeadMinutes = stored.value.deadlineLeadMinutes;

  if (
    enabled === undefined &&
    time === undefined &&
    deadlineEnabled === undefined &&
    deadlineLeadMinutes === undefined
  ) {
    throw invalidData(KEYS.reminder, 'Stored reminder is empty.');
  }

  if (
    (enabled !== undefined && typeof enabled !== 'boolean') ||
    (time !== undefined &&
      (typeof time !== 'string' || !isValidTime(time))) ||
    (deadlineEnabled !== undefined &&
      typeof deadlineEnabled !== 'boolean') ||
    (deadlineLeadMinutes !== undefined &&
      !isDeadlineLeadMinutes(deadlineLeadMinutes))
  ) {
    throw invalidData(KEYS.reminder, 'Stored reminder is not valid.');
  }

  return {
    enabled:
      typeof enabled === 'boolean' ? enabled : DEFAULT_REMINDER.enabled,
    time:
      typeof time === 'string' ? time : DEFAULT_REMINDER.time,
    deadlineEnabled:
      typeof deadlineEnabled === 'boolean'
        ? deadlineEnabled
        : DEFAULT_REMINDER.deadlineEnabled,
    deadlineLeadMinutes: isDeadlineLeadMinutes(deadlineLeadMinutes)
      ? deadlineLeadMinutes
      : DEFAULT_REMINDER.deadlineLeadMinutes,
  };
}

export function saveOnboardingProgress(
  step: OnboardingProgressStep
): Promise<void> {
  return runSerializedStorageOperation(KEYS.progress, () => {
    if (!ONBOARDING_STEP_SET.has(step)) {
      throw invalidData(
        KEYS.progress,
        'Onboarding progress value is not valid.'
      );
    }

    return saveJson(KEYS.progress, step);
  });
}

export async function loadOnboardingProgress(): Promise<
  OnboardingProgressStep | null
> {
  let stored: StoredJsonResult;

  try {
    stored = await readJson(KEYS.progress);
  } catch (error) {
    if (
      isStorageError(error) &&
      (error.kind === 'parse' || error.kind === 'validation')
    ) {
      return null;
    }

    throw error;
  }

  if (!stored.found) {
    return null;
  }

  if (
    typeof stored.value !== 'string' ||
    !ONBOARDING_STEP_SET.has(stored.value)
  ) {
    return null;
  }

  return stored.value as OnboardingProgressStep;
}

export async function loadOnboardingResumeStep(): Promise<OnboardingProgressStep> {
  const progress = await loadOnboardingProgress();

  if (progress) {
    return progress;
  }

  const [focus, goals] = await Promise.all([
    loadFocusSelections(),
    loadGoalSelections(),
  ]);

  if (goals.length > 0) {
    return 'personalize';
  }

  if (focus.length > 0) {
    return 'goals';
  }

  return 'welcome';
}

export function saveOnboardingComplete(
  complete: boolean
): Promise<void> {
  return runSerializedStorageOperation(KEYS.complete, () => {
    if (typeof complete !== 'boolean') {
      throw invalidData(
        KEYS.complete,
        'Onboarding completion value is not valid.'
      );
    }

    return saveJson(KEYS.complete, complete);
  });
}

export async function loadOnboardingComplete(): Promise<boolean> {
  const stored = await readJson(KEYS.complete);

  if (!stored.found) {
    return false;
  }

  if (typeof stored.value !== 'boolean') {
    throw invalidData(
      KEYS.complete,
      'Stored onboarding completion value is not valid.'
    );
  }

  return stored.value;
}
