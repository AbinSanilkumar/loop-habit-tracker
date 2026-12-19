import type { NativeModule } from 'expo';

export type FocusAlarmMode = 'focus' | 'shortBreak' | 'longBreak';

export type FocusAlarmNativeState = {
  endAt: number | null;
  durationSeconds: number;
  mode: FocusAlarmMode;
  vibration: boolean;
  ringing: boolean;
  testRinging: boolean;
  acknowledgedEndAt: number | null;
};

export type FocusAlarmNativeModule = NativeModule & {
  scheduleAlarm(
    endAt: number,
    durationSeconds: number,
    mode: FocusAlarmMode,
    vibration: boolean
  ): Promise<void>;
  cancelAlarm(): Promise<void>;
  startAlarmNow(
    endAt: number,
    durationSeconds: number,
    mode: FocusAlarmMode,
    vibration: boolean
  ): Promise<void>;
  stopAlarm(): Promise<void>;
  startTestAlarm(vibration: boolean): Promise<void>;
  stopTestAlarm(): Promise<void>;
  getAlarmState(): Promise<FocusAlarmNativeState>;
  isExactAlarmAllowed(): Promise<boolean>;
};
