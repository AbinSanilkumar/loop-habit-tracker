package expo.modules.focusalarm

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FocusAlarmModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("FocusAlarm")

    AsyncFunction("scheduleAlarm") {
      endAt: Double,
      durationSeconds: Int,
      mode: String,
      vibration: Boolean ->
      FocusAlarmController.schedule(
        context,
        endAt.toLong(),
        durationSeconds,
        mode,
        vibration
      )
    }

    AsyncFunction("cancelAlarm") {
      FocusAlarmController.cancel(context)
    }

    AsyncFunction("startAlarmNow") {
      endAt: Double,
      durationSeconds: Int,
      mode: String,
      vibration: Boolean ->
      FocusAlarmController.startNow(
        context,
        endAt.toLong(),
        durationSeconds,
        mode,
        vibration
      )
    }

    AsyncFunction("stopAlarm") {
      FocusAlarmController.acknowledge(context)
    }

    AsyncFunction("startTestAlarm") { vibration: Boolean ->
      FocusAlarmController.startRinging(
        context,
        test = true,
        vibrationOverride = vibration
      )
    }

    AsyncFunction("stopTestAlarm") {
      FocusAlarmController.stopTest(context)
    }

    AsyncFunction<Map<String, Any?>>("getAlarmState") {
      val state = FocusAlarmStore.read(context)

      mapOf(
        "endAt" to if (state.endAt > 0L) {
          state.endAt.toDouble()
        } else {
          null
        },
        "durationSeconds" to state.durationSeconds,
        "mode" to state.mode,
        "vibration" to state.vibration,
        "ringing" to state.ringing,
        "testRinging" to state.testRinging,
        "acknowledgedEndAt" to if (state.acknowledgedEndAt > 0L) {
          state.acknowledgedEndAt.toDouble()
        } else {
          null
        }
      )
    }

    AsyncFunction<Boolean>("isExactAlarmAllowed") {
      FocusAlarmController.isExactAlarmAllowed(context)
    }
  }
}
