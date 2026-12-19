package expo.modules.focusalarm

import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.content.ContextCompat

object FocusAlarmController {
  @SuppressLint("ScheduleExactAlarm")
  fun schedule(
    context: Context,
    endAt: Long,
    durationSeconds: Int,
    mode: String,
    vibration: Boolean
  ) {
    cancelPending(context)

    val previous = FocusAlarmStore.read(context)
    val wasRinging = previous.ringing
    val wasTesting = previous.testRinging
    val safeMode = if (mode in FocusAlarmContract.VALID_MODES) {
      mode
    } else {
      FocusAlarmContract.MODE_FOCUS
    }
    val safeDuration = durationSeconds.coerceAtLeast(0)

    FocusAlarmStore.saveSchedule(
      context,
      endAt,
      safeDuration,
      safeMode,
      vibration
    )

    if (endAt <= System.currentTimeMillis()) {
      startRinging(context, test = false)
      return
    }

    if (wasRinging || wasTesting) {
      stopService(context)
    }

    schedulePending(context, endAt, endAt)
  }

  @SuppressLint("ScheduleExactAlarm")
  fun startNow(
    context: Context,
    endAt: Long,
    durationSeconds: Int,
    mode: String,
    vibration: Boolean
  ) {
    cancelPending(context)

    val safeMode = if (mode in FocusAlarmContract.VALID_MODES) {
      mode
    } else {
      FocusAlarmContract.MODE_FOCUS
    }

    FocusAlarmStore.saveImmediate(
      context,
      endAt,
      durationSeconds.coerceAtLeast(0),
      safeMode,
      vibration
    )
    startRinging(context, test = false)
  }

  fun cancel(context: Context) {
    cancelPending(context)

    val current = FocusAlarmStore.read(context)

    FocusAlarmStore.cancel(context)

    if (current.ringing) {
      stopService(context)
    }
  }

  fun acknowledge(context: Context) {
    cancelPending(context)
    FocusAlarmStore.acknowledge(context)
    stopService(context)
  }

  fun stopTest(context: Context) {
    val current = FocusAlarmStore.read(context)

    FocusAlarmStore.stopTest(context)

    if (!current.ringing) {
      stopService(context)
    }
  }

  fun onAlarmFired(context: Context, endAt: Long) {
    val current = FocusAlarmStore.read(context)

    if (endAt <= 0L || current.endAt != endAt) {
      return
    }

    startRinging(
      context,
      test = false,
      force = current.ringing
    )
  }

  fun startRinging(
    context: Context,
    test: Boolean,
    force: Boolean = false,
    vibrationOverride: Boolean? = null
  ) {
    val current = FocusAlarmStore.read(context)

    if (!force) {
      if (test) {
        if (current.ringing || current.testRinging) {
          return
        }
      } else if (current.ringing) {
        return
      }
    }

    FocusAlarmStore.beginRinging(context, test)

    val intent = Intent(context, FocusAlarmService::class.java).apply {
      putExtra(FocusAlarmContract.EXTRA_TEST, test)

      if (vibrationOverride != null) {
        putExtra(
          FocusAlarmContract.EXTRA_VIBRATION,
          vibrationOverride
        )
      }
    }

    try {
      ContextCompat.startForegroundService(context, intent)
    } catch (error: Exception) {
      if (test) {
        FocusAlarmStore.stopTest(context)
        stopService(context)
      } else {
        retryAfterStartFailure(context)
      }
    }
  }

  fun retryAfterStartFailure(context: Context) {
    val current = FocusAlarmStore.read(context)

    FocusAlarmStore.clearRinging(context)

    if (current.endAt <= 0L) {
      return
    }

    val retries = FocusAlarmStore.incrementStartRetries(context)

    if (retries > FocusAlarmContract.MAX_START_RETRIES) {
      FocusAlarmStore.acknowledge(context)
      stopService(context)
      return
    }

    schedulePending(
      context,
      System.currentTimeMillis() + 1_000L,
      current.endAt
    )
  }

  fun rescheduleAfterBoot(context: Context) {
    val current = FocusAlarmStore.read(context)

    if (current.testRinging) {
      FocusAlarmStore.stopTest(context)
    }

    FocusAlarmStore.resetStartRetries(context)

    val now = System.currentTimeMillis()

    if (current.ringing) {
      if (current.endAt > 0L) {
        schedulePending(
          context,
          now + 1_000L,
          current.endAt
        )
      }

      return
    }

    if (current.scheduledEndAt <= 0L) {
      return
    }

    if (current.scheduledEndAt <= now) {
      schedulePending(
        context,
        now + 1_000L,
        current.endAt
      )
      return
    }

    schedulePending(
      context,
      current.scheduledEndAt,
      current.endAt
    )
  }

  fun isExactAlarmAllowed(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
      return true
    }

    val alarmManager = context.getSystemService(
      Context.ALARM_SERVICE
    ) as? AlarmManager ?: return false

    return alarmManager.canScheduleExactAlarms()
  }

  @SuppressLint("ScheduleExactAlarm")
  private fun schedulePending(
    context: Context,
    triggerAt: Long,
    endAt: Long
  ) {
    val alarmManager = context.getSystemService(
      Context.ALARM_SERVICE
    ) as? AlarmManager ?: return
    val pendingIntent = alarmPendingIntent(context, endAt)

    try {
      if (isExactAlarmAllowed(context)) {
        alarmManager.setAlarmClock(
          AlarmManager.AlarmClockInfo(triggerAt, null),
          pendingIntent
        )
      } else {
        alarmManager.setAndAllowWhileIdle(
          AlarmManager.RTC_WAKEUP,
          triggerAt,
          pendingIntent
        )
      }
    } catch (error: SecurityException) {
      alarmManager.setAndAllowWhileIdle(
        AlarmManager.RTC_WAKEUP,
        triggerAt,
        pendingIntent
      )
    }
  }

  private fun cancelPending(context: Context) {
    val alarmManager = context.getSystemService(
      Context.ALARM_SERVICE
    ) as? AlarmManager ?: return
    val pendingIntent = PendingIntent.getBroadcast(
      context,
      FocusAlarmContract.ALARM_REQUEST_CODE,
      Intent(context, FocusAlarmReceiver::class.java).apply {
        action = FocusAlarmContract.ACTION_ALARM
      },
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    alarmManager.cancel(pendingIntent)
    pendingIntent.cancel()
  }

  private fun alarmPendingIntent(
    context: Context,
    endAt: Long
  ): PendingIntent {
    val intent = Intent(context, FocusAlarmReceiver::class.java).apply {
      action = FocusAlarmContract.ACTION_ALARM
      putExtra(FocusAlarmContract.EXTRA_END_AT, endAt)
    }

    return PendingIntent.getBroadcast(
      context,
      FocusAlarmContract.ALARM_REQUEST_CODE,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
  }

  private fun stopService(context: Context) {
    context.stopService(Intent(context, FocusAlarmService::class.java))
  }
}
