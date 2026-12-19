import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  loadOnboardingProgress,
  loadOnboardingResumeStep,
  loadReminder,
  saveFocusSelections,
  saveGoalSelections,
  saveOnboardingProgress,
  saveReminder,
} from '../src/storage/onboardingStorage';

const PROGRESS_KEY = '@loop/onboarding/progress';
const REMINDER_KEY = '@loop/profile/reminder';

describe('onboarding progress storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('starts at welcome when no onboarding data exists', async () => {
    expect(await loadOnboardingProgress()).toBeNull();
    expect(await loadOnboardingResumeStep()).toBe('welcome');
  });

  it('round-trips a saved step', async () => {
    await saveOnboardingProgress('personalize');

    expect(await loadOnboardingProgress()).toBe('personalize');
    expect(await loadOnboardingResumeStep()).toBe('personalize');
  });

  it('ignores an unknown stored step', async () => {
    await AsyncStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify('not-a-step')
    );

    expect(await loadOnboardingProgress()).toBeNull();
    expect(await loadOnboardingResumeStep()).toBe('welcome');
  });

  it('ignores malformed stored progress', async () => {
    await AsyncStorage.setItem(PROGRESS_KEY, '{');

    expect(await loadOnboardingProgress()).toBeNull();
    expect(await loadOnboardingResumeStep()).toBe('welcome');
  });

  it('infers the resume step from earlier onboarding answers', async () => {
    await saveFocusSelections(['habits']);

    expect(await loadOnboardingResumeStep()).toBe('goals');

    await saveGoalSelections(['study']);

    expect(await loadOnboardingResumeStep()).toBe('personalize');
  });

  it('prefers explicit progress over inferred answers', async () => {
    await saveFocusSelections(['habits']);
    await saveGoalSelections(['study']);
    await saveOnboardingProgress('goals');

    expect(await loadOnboardingResumeStep()).toBe('goals');
  });
});

describe('reminder storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('loads old reminder data with deadline defaults', async () => {
    await AsyncStorage.setItem(
      REMINDER_KEY,
      JSON.stringify({ enabled: true, time: '18:30' })
    );

    expect(await loadReminder()).toEqual({
      enabled: true,
      time: '18:30',
      deadlineEnabled: false,
      deadlineLeadMinutes: 15,
    });
  });

  it('round-trips deadline reminder settings', async () => {
    const settings = {
      enabled: false,
      time: '20:00',
      deadlineEnabled: true,
      deadlineLeadMinutes: 30 as const,
    };

    await saveReminder(settings);

    expect(await loadReminder()).toEqual(settings);
  });

  it('rejects an unsupported lead time', async () => {
    await AsyncStorage.setItem(
      REMINDER_KEY,
      JSON.stringify({
        enabled: true,
        time: '20:00',
        deadlineEnabled: true,
        deadlineLeadMinutes: 7,
      })
    );

    await expect(loadReminder()).rejects.toMatchObject({
      kind: 'validation',
    });
  });
});
