import { Vibration } from 'react-native';
import {
  createAudioPlayer,
  setAudioModeAsync,
} from 'expo-audio';
import type { AudioPlayer } from 'expo-audio';

import FocusAlarm from '../../modules/focus-alarm';
import type {
  FocusAlarmMode,
  FocusAlarmNativeState,
} from '../../modules/focus-alarm';
import type {
  FocusAlarmSchedule,
  FocusAlarmSnapshot,
} from '../utils/focusAlarm';

const FOCUS_ALARM_SOUND = require('../../assets/sounds/focus-alarm.wav') as number;
const FALLBACK_VIBRATION_PATTERN = [0, 800, 500];

let fallbackEndAt: number | null = null;
let fallbackDurationSeconds = 0;
let fallbackMode: FocusAlarmMode = 'focus';
let fallbackVibration = true;
let fallbackRinging = false;
let fallbackTestRinging = false;
let fallbackAcknowledgedEndAt: number | null = null;
let fallbackPlayer: AudioPlayer | null = null;

export function isNativeFocusAlarmAvailable(): boolean {
  return FocusAlarm !== null;
}

function mapNativeState(
  state: FocusAlarmNativeState
): FocusAlarmSnapshot {
  return {
    endAt: state.endAt,
    durationSeconds: state.durationSeconds,
    mode: state.mode,
    vibration: state.vibration,
    ringing: state.ringing,
    acknowledgedEndAt: state.acknowledgedEndAt,
  };
}

function fallbackSnapshot(): FocusAlarmSnapshot {
  return {
    endAt: fallbackEndAt,
    durationSeconds: fallbackDurationSeconds,
    mode: fallbackMode,
    vibration: fallbackVibration,
    ringing: fallbackRinging,
    acknowledgedEndAt: fallbackAcknowledgedEndAt,
  };
}

function stopFallbackPlayback(): void {
  Vibration.cancel();

  if (fallbackPlayer) {
    try {
      fallbackPlayer.pause();
      fallbackPlayer.remove();
    } catch {
      fallbackPlayer = null;
    }
    fallbackPlayer = null;
  }

  fallbackRinging = false;
  fallbackTestRinging = false;
}

async function stopFallbackTestPlayback(): Promise<void> {
  if (!fallbackTestRinging) {
    return;
  }

  fallbackTestRinging = false;

  if (!fallbackRinging) {
    Vibration.cancel();

    if (fallbackPlayer) {
      try {
        fallbackPlayer.pause();
        fallbackPlayer.remove();
      } catch {
        fallbackPlayer = null;
      }

      fallbackPlayer = null;
    }
  }
}

async function startFallbackPlayback(
  vibration: boolean,
  test: boolean
): Promise<void> {
  if (test) {
    if (fallbackRinging || fallbackTestRinging) {
      return;
    }
  } else if (fallbackRinging) {
    return;
  }

  stopFallbackPlayback();

  if (test) {
    fallbackTestRinging = true;
  } else {
    fallbackRinging = true;
  }

  fallbackVibration = vibration;

  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'doNotMix',
      shouldPlayInBackground: false,
    });
    fallbackPlayer = createAudioPlayer(FOCUS_ALARM_SOUND);
    fallbackPlayer.loop = true;
    fallbackPlayer.play();
  } catch {
    fallbackPlayer = null;
  }

  if (vibration) {
    Vibration.vibrate(FALLBACK_VIBRATION_PATTERN, true);
  }
}

export async function getFocusAlarmSnapshot(): Promise<FocusAlarmSnapshot | null> {
  if (!FocusAlarm) {
    return fallbackSnapshot();
  }

  try {
    return mapNativeState(await FocusAlarm.getAlarmState());
  } catch {
    return null;
  }
}

export async function scheduleFocusAlarm(
  schedule: FocusAlarmSchedule
): Promise<void> {
  if (FocusAlarm) {
    await FocusAlarm.scheduleAlarm(
      schedule.endAt,
      schedule.durationSeconds,
      schedule.mode,
      schedule.vibration
    );
    return;
  }

  fallbackEndAt = schedule.endAt;
  fallbackDurationSeconds = schedule.durationSeconds;
  fallbackMode = schedule.mode;
  fallbackVibration = schedule.vibration;
  fallbackAcknowledgedEndAt = null;
}

export async function cancelFocusAlarm(): Promise<void> {
  if (FocusAlarm) {
    await FocusAlarm.cancelAlarm();
    return;
  }

  if (!fallbackRinging) {
    fallbackEndAt = null;
    fallbackDurationSeconds = 0;
    fallbackAcknowledgedEndAt = null;
    stopFallbackPlayback();
  }
}

export async function startFocusAlarmNow(
  schedule: FocusAlarmSchedule
): Promise<void> {
  if (FocusAlarm) {
    await FocusAlarm.startAlarmNow(
      schedule.endAt,
      schedule.durationSeconds,
      schedule.mode,
      schedule.vibration
    );
    return;
  }

  fallbackEndAt = schedule.endAt;
  fallbackDurationSeconds = schedule.durationSeconds;
  fallbackMode = schedule.mode;
  fallbackVibration = schedule.vibration;
  fallbackAcknowledgedEndAt = null;
  await startFallbackPlayback(schedule.vibration, false);
}

export async function stopFocusAlarm(): Promise<void> {
  if (FocusAlarm) {
    await FocusAlarm.stopAlarm();
    return;
  }

  fallbackAcknowledgedEndAt = fallbackEndAt;
  fallbackEndAt = null;
  fallbackDurationSeconds = 0;
  stopFallbackPlayback();
}

export async function startFocusAlarmTest(
  vibration: boolean
): Promise<void> {
  if (FocusAlarm) {
    await FocusAlarm.startTestAlarm(vibration);
    return;
  }

  await startFallbackPlayback(vibration, true);
}

export async function stopFocusAlarmTest(): Promise<void> {
  if (FocusAlarm) {
    await FocusAlarm.stopTestAlarm();
    return;
  }

  await stopFallbackTestPlayback();
}


