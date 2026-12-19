import {
  DEFAULT_FOCUS_ALARM_SETTINGS,
  acknowledgeFocusAlarmState,
  createIdleFocusAlarmState,
  createScheduledFocusAlarmState,
  parseFocusAlarmSettings,
  parseFocusAlarmState,
  reconcileFocusAlarm,
} from '../src/utils/focusAlarm';
import type { FocusAlarmSnapshot } from '../src/utils/focusAlarm';
import type { FocusTimer } from '../src/utils/focusTimer';

const NOW = Date.UTC(2026, 11, 11, 12, 0, 0);

function timer(overrides: Partial<FocusTimer> = {}): FocusTimer {
  return {
    mode: 'focus',
    durationSeconds: 1500,
    remainingSeconds: 1500,
    status: 'running',
    endAt: NOW + 60_000,
    ...overrides,
  };
}

function snapshot(
  overrides: Partial<FocusAlarmSnapshot> = {}
): FocusAlarmSnapshot {
  return {
    endAt: null,
    durationSeconds: 0,
    mode: 'focus',
    vibration: true,
    ringing: false,
    acknowledgedEndAt: null,
    ...overrides,
  };
}

describe('focus alarm reconciliation', () => {
  it('schedules a running timer before it expires', () => {
    const result = reconcileFocusAlarm(
      timer(),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      createIdleFocusAlarmState(NOW),
      null,
      NOW
    );

    expect(result.action).toBe('schedule');
    expect(result.showOverlay).toBe(false);
    expect(result.state).toMatchObject({
      status: 'scheduled',
      endAt: NOW + 60_000,
      durationSeconds: 1500,
      mode: 'focus',
    });
    expect(result.schedule).toMatchObject({
      endAt: NOW + 60_000,
      vibration: true,
    });
  });

  it('starts and shows the alarm when a running timer expired', () => {
    const endAt = NOW - 1_000;
    const result = reconcileFocusAlarm(
      timer({ endAt, remainingSeconds: 0 }),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      createScheduledFocusAlarmState(endAt, 1500, 'focus', NOW),
      null,
      NOW
    );

    expect(result.action).toBe('start');
    expect(result.showOverlay).toBe(true);
    expect(result.state.status).toBe('ringing');
  });

  it('keeps an acknowledged alarm silent', () => {
    const endAt = NOW - 1_000;
    const acknowledged = acknowledgeFocusAlarmState(
      createScheduledFocusAlarmState(endAt, 1500, 'focus', NOW),
      NOW
    );
    const result = reconcileFocusAlarm(
      timer({ status: 'completed', endAt: null, remainingSeconds: 0 }),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      acknowledged,
      snapshot({
        endAt,
        durationSeconds: 1500,
        acknowledgedEndAt: endAt,
      }),
      NOW
    );

    expect(result.action).toBe('stop');
    expect(result.showOverlay).toBe(false);
    expect(result.state.status).toBe('acknowledged');
  });

  it('adopts a ringing native alarm after app restore', () => {
    const endAt = NOW - 500;
    const result = reconcileFocusAlarm(
      timer({ status: 'completed', endAt: null, remainingSeconds: 0 }),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      createIdleFocusAlarmState(NOW),
      snapshot({
        endAt,
        durationSeconds: 1500,
        ringing: true,
      }),
      NOW
    );

    expect(result.action).toBe('none');
    expect(result.showOverlay).toBe(true);
    expect(result.state).toMatchObject({
      status: 'ringing',
      endAt,
    });
  });

  it('does not restart a stopped alarm while the timer store is stale', () => {
    const endAt = NOW - 1_000;
    const result = reconcileFocusAlarm(
      timer({ status: 'running', endAt, remainingSeconds: 0 }),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      acknowledgeFocusAlarmState(
        createScheduledFocusAlarmState(endAt, 1500, 'focus', NOW - 2_000),
        NOW - 500
      ),
      snapshot(),
      NOW
    );

    expect(result.action).toBe('none');
    expect(result.showOverlay).toBe(false);
    expect(result.state.status).toBe('acknowledged');
  });

  it('does not reschedule a stopped alarm while the timer end is in the future', () => {
    const endAt = NOW + 30_000;
    const result = reconcileFocusAlarm(
      timer({ status: 'running', endAt, remainingSeconds: 30 }),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      createScheduledFocusAlarmState(endAt, 1500, 'focus', NOW - 2_000),
      snapshot({
        endAt,
        durationSeconds: 1500,
        acknowledgedEndAt: endAt,
      }),
      NOW
    );

    expect(result.action).toBe('none');
    expect(result.schedule).toBeNull();
    expect(result.showOverlay).toBe(false);
    expect(result.state.status).toBe('acknowledged');
  });

  it('adopts a native acknowledgement after background stop', () => {
    const endAt = NOW - 1_000;
    const result = reconcileFocusAlarm(
      timer({ status: 'completed', endAt: null, remainingSeconds: 0 }),
      DEFAULT_FOCUS_ALARM_SETTINGS,
      createScheduledFocusAlarmState(endAt, 1500, 'focus', NOW),
      snapshot({
        acknowledgedEndAt: endAt,
      }),
      NOW
    );

    expect(result.action).toBe('stop');
    expect(result.showOverlay).toBe(false);
    expect(result.state.status).toBe('acknowledged');
  });

  it('cancels a scheduled alarm when the setting is disabled', () => {
    const endAt = NOW + 60_000;
    const result = reconcileFocusAlarm(
      timer({ endAt }),
      { enabled: false, vibration: true },
      createScheduledFocusAlarmState(endAt, 1500, 'focus', NOW),
      null,
      NOW
    );

    expect(result.action).toBe('cancel');
    expect(result.showOverlay).toBe(false);
    expect(result.state.status).toBe('idle');
  });
});

describe('focus alarm parsing', () => {
  it('provides defaults when settings are missing', () => {
    expect(parseFocusAlarmSettings(undefined)).toEqual(
      DEFAULT_FOCUS_ALARM_SETTINGS
    );
  });

  it('rejects malformed settings and state', () => {
    expect(() =>
      parseFocusAlarmSettings({ enabled: true })
    ).toThrow();
    expect(() =>
      parseFocusAlarmState({
        endAt: null,
        durationSeconds: 0,
        mode: 'focus',
        status: 'ringing',
        acknowledgedAt: null,
        updatedAt: new Date(NOW).toISOString(),
      })
    ).toThrow();
  });
});
