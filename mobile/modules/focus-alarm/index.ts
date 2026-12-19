import { requireOptionalNativeModule } from 'expo';

import type { FocusAlarmNativeModule } from './src/FocusAlarm.types';

const FocusAlarm = requireOptionalNativeModule<FocusAlarmNativeModule>(
  'FocusAlarm'
);

export default FocusAlarm;
export * from './src/FocusAlarm.types';
