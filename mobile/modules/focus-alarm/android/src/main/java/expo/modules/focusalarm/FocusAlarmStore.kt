package expo.modules.focusalarm

import android.content.Context

data class NativeAlarmState(
  val endAt: Long,
  val scheduledEndAt: Long,
  val durationSeconds: Int,
  val mode: String,
  val vibration: Boolean,
  val ringing: Boolean,
  val testRinging: Boolean,
  val acknowledgedEndAt: Long
)

object FocusAlarmStore {
  private fun prefs(context: Context) = context.applicationContext
    .getSharedPreferences(FocusAlarmContract.PREFS_NAME, Context.MODE_PRIVATE)

  @Synchronized
  fun read(context: Context): NativeAlarmState {
    val prefs = prefs(context)

    return NativeAlarmState(
      endAt = prefs.getLong(FocusAlarmContract.KEY_END_AT, 0L),
      scheduledEndAt = prefs.getLong(
        FocusAlarmContract.KEY_SCHEDULED_END_AT,
        0L
      ),
      durationSeconds = prefs.getInt(
        FocusAlarmContract.KEY_DURATION_SECONDS,
        0
      ),
      mode = prefs.getString(
        FocusAlarmContract.KEY_MODE,
        FocusAlarmContract.MODE_FOCUS
      ) ?: FocusAlarmContract.MODE_FOCUS,
      vibration = prefs.getBoolean(
        FocusAlarmContract.KEY_VIBRATION,
        true
      ),
      ringing = prefs.getBoolean(
        FocusAlarmContract.KEY_RINGING,
        false
      ),
      testRinging = prefs.getBoolean(
        FocusAlarmContract.KEY_TEST_RINGING,
        false
      ),
      acknowledgedEndAt = prefs.getLong(
        FocusAlarmContract.KEY_ACKNOWLEDGED_END_AT,
        0L
      )
    )
  }

  @Synchronized
  fun saveSchedule(
    context: Context,
    endAt: Long,
    durationSeconds: Int,
    mode: String,
    vibration: Boolean
  ) {
    prefs(context).edit()
      .putLong(FocusAlarmContract.KEY_END_AT, endAt)
      .putLong(FocusAlarmContract.KEY_SCHEDULED_END_AT, endAt)
      .putInt(
        FocusAlarmContract.KEY_DURATION_SECONDS,
        durationSeconds
      )
      .putString(FocusAlarmContract.KEY_MODE, mode)
      .putBoolean(FocusAlarmContract.KEY_VIBRATION, vibration)
      .putBoolean(FocusAlarmContract.KEY_RINGING, false)
      .putBoolean(FocusAlarmContract.KEY_TEST_RINGING, false)
      .putInt(FocusAlarmContract.KEY_START_RETRIES, 0)
      .putLong(FocusAlarmContract.KEY_ACKNOWLEDGED_END_AT, 0L)
      .apply()
  }

  @Synchronized
  fun saveImmediate(
    context: Context,
    endAt: Long,
    durationSeconds: Int,
    mode: String,
    vibration: Boolean
  ) {
    prefs(context).edit()
      .putLong(FocusAlarmContract.KEY_END_AT, endAt)
      .putLong(FocusAlarmContract.KEY_SCHEDULED_END_AT, 0L)
      .putInt(
        FocusAlarmContract.KEY_DURATION_SECONDS,
        durationSeconds
      )
      .putString(FocusAlarmContract.KEY_MODE, mode)
      .putBoolean(FocusAlarmContract.KEY_VIBRATION, vibration)
      .putBoolean(FocusAlarmContract.KEY_RINGING, false)
      .putBoolean(FocusAlarmContract.KEY_TEST_RINGING, false)
      .putInt(FocusAlarmContract.KEY_START_RETRIES, 0)
      .putLong(FocusAlarmContract.KEY_ACKNOWLEDGED_END_AT, 0L)
      .apply()
  }

  @Synchronized
  fun beginRinging(context: Context, test: Boolean) {
    prefs(context).edit().apply {
      if (test) {
        putBoolean(FocusAlarmContract.KEY_TEST_RINGING, true)
      } else {
        putBoolean(FocusAlarmContract.KEY_RINGING, true)
        putBoolean(FocusAlarmContract.KEY_TEST_RINGING, false)
      }
    }.apply()
  }

  @Synchronized
  fun acknowledge(context: Context) {
    val current = read(context)

    prefs(context).edit()
      .putLong(
        FocusAlarmContract.KEY_ACKNOWLEDGED_END_AT,
        if (current.endAt > 0L) {
          current.endAt
        } else {
          current.acknowledgedEndAt
        }
      )
      .putLong(FocusAlarmContract.KEY_END_AT, 0L)
      .putLong(FocusAlarmContract.KEY_SCHEDULED_END_AT, 0L)
      .putInt(FocusAlarmContract.KEY_DURATION_SECONDS, 0)
      .putBoolean(FocusAlarmContract.KEY_RINGING, false)
      .putBoolean(FocusAlarmContract.KEY_TEST_RINGING, false)
      .putInt(FocusAlarmContract.KEY_START_RETRIES, 0)
      .apply()
  }

  @Synchronized
  fun cancel(context: Context) {
    prefs(context).edit()
      .putLong(FocusAlarmContract.KEY_END_AT, 0L)
      .putLong(FocusAlarmContract.KEY_SCHEDULED_END_AT, 0L)
      .putInt(FocusAlarmContract.KEY_DURATION_SECONDS, 0)
      .putBoolean(FocusAlarmContract.KEY_RINGING, false)
      .putBoolean(FocusAlarmContract.KEY_TEST_RINGING, false)
      .putInt(FocusAlarmContract.KEY_START_RETRIES, 0)
      .putLong(FocusAlarmContract.KEY_ACKNOWLEDGED_END_AT, 0L)
      .apply()
  }

  @Synchronized
  fun clearScheduled(context: Context) {
    prefs(context).edit()
      .putLong(FocusAlarmContract.KEY_SCHEDULED_END_AT, 0L)
      .apply()
  }

  @Synchronized
  fun stopTest(context: Context) {
    prefs(context).edit()
      .putBoolean(FocusAlarmContract.KEY_TEST_RINGING, false)
      .apply()
  }

  @Synchronized
  fun clearRinging(context: Context) {
    prefs(context).edit()
      .putBoolean(FocusAlarmContract.KEY_RINGING, false)
      .apply()
  }

  @Synchronized
  fun incrementStartRetries(context: Context): Int {
    val prefs = prefs(context)
    val next = prefs.getInt(FocusAlarmContract.KEY_START_RETRIES, 0) + 1

    prefs.edit()
      .putInt(FocusAlarmContract.KEY_START_RETRIES, next)
      .apply()

    return next
  }

  @Synchronized
  fun resetStartRetries(context: Context) {
    prefs(context).edit()
      .putInt(FocusAlarmContract.KEY_START_RETRIES, 0)
      .apply()
  }
}
