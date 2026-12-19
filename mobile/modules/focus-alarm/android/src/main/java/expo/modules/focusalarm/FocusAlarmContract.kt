package expo.modules.focusalarm

object FocusAlarmContract {
  const val PREFS_NAME = "loop_focus_alarm_native"
  const val KEY_END_AT = "endAt"
  const val KEY_SCHEDULED_END_AT = "scheduledEndAt"
  const val KEY_DURATION_SECONDS = "durationSeconds"
  const val KEY_MODE = "mode"
  const val KEY_VIBRATION = "vibration"
  const val KEY_RINGING = "ringing"
  const val KEY_TEST_RINGING = "testRinging"
  const val KEY_ACKNOWLEDGED_END_AT = "acknowledgedEndAt"
  const val KEY_START_RETRIES = "startRetries"

  const val ACTION_ALARM = "expo.modules.focusalarm.ALARM"
  const val ACTION_STOP_ALARM = "expo.modules.focusalarm.STOP_ALARM"
  const val ACTION_STOP_TEST = "expo.modules.focusalarm.STOP_TEST"

  const val EXTRA_END_AT = "endAt"
  const val EXTRA_TEST = "test"
  const val EXTRA_VIBRATION = "vibration"

  const val NOTIFICATION_CHANNEL_ID = "loop_focus_alarm"
  const val NOTIFICATION_ID = 7101
  const val ALARM_REQUEST_CODE = 7102
  const val STOP_ALARM_REQUEST_CODE = 7103
  const val STOP_TEST_REQUEST_CODE = 7104
  const val MAX_START_RETRIES = 3

  const val MODE_FOCUS = "focus"
  const val MODE_SHORT_BREAK = "shortBreak"
  const val MODE_LONG_BREAK = "longBreak"

  val VALID_MODES = setOf(MODE_FOCUS, MODE_SHORT_BREAK, MODE_LONG_BREAK)
}
