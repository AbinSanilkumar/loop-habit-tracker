package expo.modules.focusalarm

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class FocusAlarmReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != FocusAlarmContract.ACTION_ALARM) {
      return
    }

    FocusAlarmController.onAlarmFired(
      context,
      intent.getLongExtra(FocusAlarmContract.EXTRA_END_AT, 0L)
    )
  }
}
