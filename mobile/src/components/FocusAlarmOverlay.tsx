import React from 'react';
import {
  Modal,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BellIcon } from './DashboardIcons';
import LoopMascot from './LoopMascot';
import PrimaryButton from './PrimaryButton';
import { Colors } from '../theme/colors';
import { createThemedStyles } from '../theme/themedStyles';
import type { FocusAlarmState } from '../utils/focusAlarm';
import { FOCUS_MODE_LABELS } from '../utils/focusTimer';

type Props = {
  visible: boolean;
  state: FocusAlarmState;
  onStop: () => void;
};

export default function FocusAlarmOverlay({
  visible,
  state,
  onStop,
}: Props) {
  const insets = useSafeAreaInsets();
  const minutes = Math.max(1, Math.round(state.durationSeconds / 60));
  const isFocus = state.mode === 'focus';
  const title = isFocus
    ? 'Focus session complete'
    : `${FOCUS_MODE_LABELS[state.mode]} complete`;
  const message = isFocus
    ? `Your ${minutes}-minute focus session is finished. Stop the alarm when you are ready.`
    : `Your ${minutes}-minute break is finished. Stop the alarm when you are ready.`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onStop}
      statusBarTranslucent
    >
      <View
        accessibilityViewIsModal
        style={[
          styles.root,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <BellIcon size={30} color={Colors.primaryDark} />
          </View>

          <View style={styles.mascot}>
            <LoopMascot
              size={82}
              expression="happy"
              sparkles={false}
              backpack={false}
            />
          </View>

          <Text
            accessibilityLiveRegion="assertive"
            accessibilityRole="header"
            style={styles.title}
          >
            {title}
          </Text>
          <Text style={styles.message}>{message}</Text>

          <PrimaryButton
            label="Stop alarm"
            onPress={onStop}
            height={52}
            fontSize={16}
            showArrow={false}
            accessibilityLabel="Stop focus alarm"
            style={styles.button}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(23, 46, 64, 0.58)',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 24,
    elevation: 16,
    shadowColor: Colors.navy,
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
  },
  iconWrap: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
    backgroundColor: Colors.dashboardProgress,
  },
  mascot: {
    marginTop: 4,
  },
  title: {
    marginTop: 4,
    color: Colors.ink,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  message: {
    marginTop: 7,
    color: Colors.textMuted,
    fontFamily: 'KalamBold',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    marginTop: 18,
  },
});
