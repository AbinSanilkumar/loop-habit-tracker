import {
  makeFocusSession,
  MAX_FOCUS_HISTORY,
  recoverFocusTimer,
} from '../src/utils/focusTimer';
import type { FocusSession, FocusTimer } from '../src/utils/focusTimer';

const END_AT = Date.UTC(2026, 0, 1, 12, 0, 0);

function runningTimer(overrides: Partial<FocusTimer> = {}): FocusTimer {
  return {
    mode: 'focus',
    durationSeconds: 1500,
    remainingSeconds: 1500,
    status: 'running',
    endAt: END_AT,
    ...overrides,
  };
}

describe('focus timer recovery', () => {
  it('updates remaining time without completing a running timer', () => {
    const recovered = recoverFocusTimer(
      runningTimer(),
      [],
      END_AT - 61_000
    );

    expect(recovered.completed).toBe(false);
    expect(recovered.endedAtMs).toBeNull();
    expect(recovered.timer).toMatchObject({
      status: 'running',
      remainingSeconds: 61,
      endAt: END_AT,
    });
    expect(recovered.history).toEqual([]);
  });

  it('completes an expired focus timer exactly once', () => {
    const recovered = recoverFocusTimer(runningTimer(), [], END_AT + 1);

    expect(recovered.completed).toBe(true);
    expect(recovered.endedAtMs).toBe(END_AT);
    expect(recovered.timer).toMatchObject({
      status: 'completed',
      remainingSeconds: 0,
      endAt: null,
    });
    expect(recovered.history).toHaveLength(1);
    expect(recovered.history[0].id).toBe(`focus_${END_AT}`);

    const recoveredAgain = recoverFocusTimer(
      recovered.timer,
      recovered.history,
      END_AT + 2
    );

    expect(recoveredAgain.completed).toBe(false);
    expect(recoveredAgain.history).toHaveLength(1);
  });

  it('does not duplicate an existing session id', () => {
    const existing = makeFocusSession(1500, END_AT);
    const recovered = recoverFocusTimer(
      runningTimer(),
      [existing],
      END_AT + 1
    );

    expect(recovered.completed).toBe(true);
    expect(recovered.history).toEqual([existing]);
  });

  it('completes expired break timers without adding focus history', () => {
    const recovered = recoverFocusTimer(
      runningTimer({
        mode: 'shortBreak',
        durationSeconds: 300,
        remainingSeconds: 300,
      }),
      [],
      END_AT + 1
    );

    expect(recovered.completed).toBe(true);
    expect(recovered.history).toEqual([]);
  });

  it('caps focus history at the maximum size', () => {
    const history: FocusSession[] = Array.from(
      { length: MAX_FOCUS_HISTORY },
      (_, index) => makeFocusSession(60, END_AT - index - 1)
    );

    const recovered = recoverFocusTimer(
      runningTimer(),
      history,
      END_AT + 1
    );

    expect(recovered.history).toHaveLength(MAX_FOCUS_HISTORY);
    expect(recovered.history[0].id).toBe(`focus_${END_AT}`);
  });

  it('leaves paused and idle timers untouched', () => {
    const paused = runningTimer({ status: 'paused', endAt: null });
    const recovered = recoverFocusTimer(paused, [], END_AT + 1);

    expect(recovered.completed).toBe(false);
    expect(recovered.timer).toBe(paused);
  });
});
