package expo.modules.focusalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class FocusAlarmActionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    when (intent.action) {
      FocusAlarmContract.ACTION_STOP_ALARM ->
        FocusAlarmController.acknowledge(context)
      FocusAlarmContract.ACTION_STOP_TEST ->
        FocusAlarmController.stopTest(context)
    }
  }
}
