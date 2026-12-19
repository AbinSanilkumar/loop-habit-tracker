package expo.modules.focusalarm

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.app.ServiceCompat

class FocusAlarmService : Service() {
  private var mediaPlayer: MediaPlayer? = null
  private var vibrator: Vibrator? = null
  private var wakeLock: PowerManager.WakeLock? = null

  override fun onCreate() {
    super.onCreate()
    createNotificationChannel()
  }

  override fun onStartCommand(
    intent: Intent?,
    flags: Int,
    startId: Int
  ): Int {
    if (intent?.action == FocusAlarmContract.ACTION_STOP_ALARM) {
      val state = FocusAlarmStore.read(this)

      if (state.ringing) {
        FocusAlarmController.acknowledge(this)
      }

      stopAlarmAndSelf()
      return START_NOT_STICKY
    }

    if (intent?.action == FocusAlarmContract.ACTION_STOP_TEST) {
      val state = FocusAlarmStore.read(this)

      FocusAlarmStore.stopTest(this)

      if (!state.ringing) {
        stopAlarmAndSelf()
      }

      return START_NOT_STICKY
    }

    val state = FocusAlarmStore.read(this)
    val test = intent?.getBooleanExtra(
      FocusAlarmContract.EXTRA_TEST,
      false
    ) ?: state.testRinging

    if (!test && !state.ringing) {
      stopSelf()
      return START_NOT_STICKY
    }

    val notification = buildNotification(test)

    try {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        ServiceCompat.startForeground(
          this,
          FocusAlarmContract.NOTIFICATION_ID,
          notification,
          ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
        )
      } else {
        startForeground(
          FocusAlarmContract.NOTIFICATION_ID,
          notification
        )
      }
    } catch (error: Exception) {
      if (test) {
        FocusAlarmStore.stopTest(this)
      } else {
        FocusAlarmController.retryAfterStartFailure(this)
      }

      stopSelf()
      return START_NOT_STICKY
    }

    FocusAlarmStore.resetStartRetries(this)

    val vibration = if (
      intent != null &&
      intent.hasExtra(FocusAlarmContract.EXTRA_VIBRATION)
    ) {
      intent.getBooleanExtra(
        FocusAlarmContract.EXTRA_VIBRATION,
        state.vibration
      )
    } else {
      state.vibration
    }

    acquireWakeLock()
    startSound(vibration)
    return START_STICKY
  }

  override fun onDestroy() {
    stopSound()
    releaseWakeLock()
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private fun stopAlarmAndSelf() {
    stopSound()
    releaseWakeLock()
    NotificationManagerCompat.from(this)
      .cancel(FocusAlarmContract.NOTIFICATION_ID)
    ServiceCompat.stopForeground(
      this,
      ServiceCompat.STOP_FOREGROUND_REMOVE
    )
    stopSelf()
  }

  private fun startSound(vibrationEnabled: Boolean) {
    stopSound()

    try {
      val descriptor = resources.openRawResourceFd(R.raw.focus_alarm)

      try {
        mediaPlayer = MediaPlayer().apply {
          setAudioAttributes(
            AudioAttributes.Builder()
              .setUsage(AudioAttributes.USAGE_ALARM)
              .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
              .build()
          )
          setDataSource(
            descriptor.fileDescriptor,
            descriptor.startOffset,
            descriptor.length
          )
          setWakeMode(
            this@FocusAlarmService,
            PowerManager.PARTIAL_WAKE_LOCK
          )
          isLooping = true
          setVolume(1f, 1f)
          prepare()
          start()
        }
      } finally {
        descriptor.close()
      }
    } catch (error: Exception) {
      mediaPlayer?.release()
      mediaPlayer = null
    }

    if (!vibrationEnabled) {
      return
    }

    val systemVibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      val manager = getSystemService(
        Context.VIBRATOR_MANAGER_SERVICE
      ) as? VibratorManager
      manager?.defaultVibrator
    } else {
      @Suppress("DEPRECATION")
      getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    vibrator = systemVibrator

    if (systemVibrator == null || !systemVibrator.hasVibrator()) {
      return
    }

    val pattern = longArrayOf(0L, 800L, 500L)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      systemVibrator.vibrate(
        VibrationEffect.createWaveform(pattern, 0)
      )
    } else {
      @Suppress("DEPRECATION")
      systemVibrator.vibrate(pattern, 0)
    }
  }

  private fun stopSound() {
    val player = mediaPlayer
    mediaPlayer = null

    runCatching { player?.stop() }
    runCatching { player?.release() }

    val activeVibrator = vibrator
    vibrator = null

    runCatching { activeVibrator?.cancel() }
  }

  private fun acquireWakeLock() {
    if (wakeLock != null) {
      return
    }

    val powerManager = getSystemService(
      Context.POWER_SERVICE
    ) as? PowerManager ?: return

    wakeLock = powerManager.newWakeLock(
      PowerManager.PARTIAL_WAKE_LOCK,
      "Loop:FocusAlarm"
    ).apply {
      setReferenceCounted(false)
      acquire()
    }
  }

  private fun releaseWakeLock() {
    runCatching { wakeLock?.release() }
    wakeLock = null
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
      return
    }

    val manager = getSystemService(
      Context.NOTIFICATION_SERVICE
    ) as? NotificationManager ?: return

    if (
      manager.getNotificationChannel(
        FocusAlarmContract.NOTIFICATION_CHANNEL_ID
      ) != null
    ) {
      return
    }

    val channel = NotificationChannel(
      FocusAlarmContract.NOTIFICATION_CHANNEL_ID,
      "Focus alarm",
      NotificationManager.IMPORTANCE_HIGH
    ).apply {
      description = "Alerts when a Loop focus timer ends."
      setSound(null, null)
      enableVibration(false)
      enableLights(false)
      setShowBadge(false)
      lockscreenVisibility = Notification.VISIBILITY_PUBLIC
    }

    manager.createNotificationChannel(channel)
  }

  private fun buildNotification(test: Boolean): Notification {
    val state = FocusAlarmStore.read(this)
    val modeLabel = when (state.mode) {
      FocusAlarmContract.MODE_SHORT_BREAK -> "Break complete"
      FocusAlarmContract.MODE_LONG_BREAK -> "Long break complete"
      else -> "Focus session complete"
    }
    val title = if (test) "Focus alarm test" else modeLabel
    val text = if (test) {
      "This is how Loop alarms will sound."
    } else {
      val minutes = (state.durationSeconds / 60).coerceAtLeast(1)
      "$minutes-minute session finished. Stop the alarm when ready."
    }
    val action = if (test) {
      FocusAlarmContract.ACTION_STOP_TEST
    } else {
      FocusAlarmContract.ACTION_STOP_ALARM
    }
    val stopIntent = Intent(
      this,
      FocusAlarmService::class.java
    ).apply {
      this.action = action
    }
    val stopPendingIntent = PendingIntent.getService(
      this,
      if (test) {
        FocusAlarmContract.STOP_TEST_REQUEST_CODE
      } else {
        FocusAlarmContract.STOP_ALARM_REQUEST_CODE
      },
      stopIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    val contentIntent = packageManager.getLaunchIntentForPackage(
      packageName
    )?.let { launchIntent ->
      launchIntent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
      PendingIntent.getActivity(
        this,
        0,
        launchIntent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
      )
    }

    return NotificationCompat.Builder(
      this,
      FocusAlarmContract.NOTIFICATION_CHANNEL_ID
    )
      .setSmallIcon(R.drawable.ic_focus_alarm)
      .setContentTitle(title)
      .setContentText(text)
      .setCategory(NotificationCompat.CATEGORY_ALARM)
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
      .setOngoing(true)
      .setAutoCancel(false)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setForegroundServiceBehavior(
        NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE
      )
      .setContentIntent(contentIntent)
      .addAction(
        R.drawable.ic_focus_alarm,
        "Stop",
        stopPendingIntent
      )
      .build()
  }
}
