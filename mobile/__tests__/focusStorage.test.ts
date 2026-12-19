import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  completeFocusSession,
  loadFocusStore,
  recoverExpiredFocusSession,
} from '../src/storage/focusStorage';
import type { FocusStore } from '../src/storage/focusStorage';
import { DEFAULT_FOCUS_SETTINGS } from '../src/utils/focusTimer';

const FOCUS_KEY = '@loop/focus-timer';
const END_AT = Date.UTC(2026, 0, 1, 12, 0, 0);

function runningStore(): FocusStore {
  return {
    version: 1,
    settings: { ...DEFAULT_FOCUS_SETTINGS },
    timer: {
      mode: 'focus',
      durationSeconds: 1500,
      remainingSeconds: 1500,
      status: 'running',
      endAt: END_AT,
    },
    history: [],
  };
}

async function seedStore(store: FocusStore): Promise<void> {
  await AsyncStorage.setItem(FOCUS_KEY, JSON.stringify(store));
}

describe('focus storage completion', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('persists a completed focus session only once', async () => {
    await seedStore(runningStore());

    const first = await completeFocusSession(END_AT, END_AT + 1);

    expect(first.timer.status).toBe('completed');
    expect(first.history).toHaveLength(1);
    expect(first.history[0].id).toBe(`focus_${END_AT}`);

    const second = await completeFocusSession(END_AT, END_AT + 2);
    const stored = await loadFocusStore();

    expect(second.history).toHaveLength(1);
    expect(stored.history).toHaveLength(1);
  });

  it('recovers an expired timer idempotently', async () => {
    await seedStore(runningStore());

    const first = await recoverExpiredFocusSession(END_AT + 1);
    const second = await recoverExpiredFocusSession(END_AT + 2);

    expect(first.history).toHaveLength(1);
    expect(second.history).toHaveLength(1);
    expect(second.timer.status).toBe('completed');
  });

  it('ignores completion attempts for a stale timer', async () => {
    await seedStore(runningStore());

    const store = await completeFocusSession(END_AT - 1, END_AT + 1);

    expect(store.timer.status).toBe('running');
    expect(store.history).toHaveLength(0);
  });
});
